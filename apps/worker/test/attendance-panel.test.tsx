import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { ThemeProvider } from "@/theme";

const mockApi = {
  clockIn: jest.fn(),
  clockOut: jest.fn(),
  requestNoteException: jest.fn(),
};
const mockRequirements = { data: null as unknown, refetch: jest.fn() };
const mockLocation = jest.fn();
let mockUuid = 0;

jest.mock("@/lib/supabase", () => ({ supabase: {} }));
jest.mock("@/features/shifts/api", () => ({
  clockIn: (...a: unknown[]) => mockApi.clockIn(...a),
  clockOut: (...a: unknown[]) => mockApi.clockOut(...a),
  requestNoteException: (...a: unknown[]) => mockApi.requestNoteException(...a),
}));
jest.mock("@/features/shifts/hooks", () => ({
  useRefreshShifts: () => jest.fn(async () => undefined),
  useClockOutRequirements: () => mockRequirements,
}));
jest.mock("@/features/shifts/location", () => ({ getLocationOnce: () => mockLocation() }));
jest.mock("expo-crypto", () => ({ randomUUID: () => `uuid-${++mockUuid}` }));

// eslint-disable-next-line import/first
import { AttendancePanel } from "@/features/shifts/components/AttendancePanel";

const START = "2026-12-16T00:00:00Z";
const END = "2026-12-16T04:00:00Z";
const at = (mins: number) => new Date(new Date(START).getTime() + mins * 60_000);
const clockedIn = { clock_in_at: START, clock_out_at: null, worked_minutes: null, shift_completed: null, incomplete_tasks: null };

function renderPanel(over: Partial<React.ComponentProps<typeof AttendancePanel>> = {}) {
  return render(
    <ThemeProvider>
      <AttendancePanel
        assignmentId="a1"
        startsAt={START}
        endsAt={END}
        timeZone="Australia/Melbourne"
        attendance={null}
        now={at(0)}
        locationEnabled={false}
        noteBeforeClockOut={false}
        participantNames={{ p1: "Bob Lee" }}
        {...over}
      />
    </ThemeProvider>,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  mockRequirements.data = null;
  mockUuid = 0;
});

describe("AttendancePanel", () => {
  it("clocks in with one request id, and re-sends the same id after a network failure", async () => {
    mockApi.clockIn.mockRejectedValueOnce(new Error("You're offline")).mockResolvedValueOnce({ ok: true });
    await renderPanel();
    await fireEvent.press(screen.getByRole("button", { name: "Clock in" }));
    await screen.findByText("You're offline");
    await fireEvent.press(screen.getByRole("button", { name: "Clock in" }));
    await waitFor(() => expect(mockApi.clockIn).toHaveBeenCalledTimes(2));
    expect(mockApi.clockIn.mock.calls[0][1].requestId).toBe("uuid-1");
    expect(mockApi.clockIn.mock.calls[1][1].requestId).toBe("uuid-1");
    expect(mockApi.clockIn.mock.calls[0][1].location).toBeNull();
  });

  it("needs a reason when more than 10 minutes late", async () => {
    mockApi.clockIn.mockResolvedValue({ ok: true });
    await renderPanel({ now: at(25) });
    const btn = screen.getByRole("button", { name: "Clock in" });
    expect(btn.props.accessibilityState.disabled).toBe(true);
    await fireEvent.changeText(screen.getByLabelText("Reason for arriving late"), "Train cancelled");
    await fireEvent.press(screen.getByRole("button", { name: "Clock in" }));
    await waitFor(() => expect(mockApi.clockIn).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ lateReason: "Train cancelled" })));
  });

  it("asks for location only when the organisation allows it and the worker ticks the box", async () => {
    mockApi.clockIn.mockResolvedValue({ ok: true });
    mockLocation.mockResolvedValue({ lat: -38, lng: 145, accuracy_m: 10 });
    await renderPanel({ locationEnabled: true });
    await fireEvent.press(screen.getByRole("button", { name: "Clock in" }));
    await waitFor(() => expect(mockApi.clockIn).toHaveBeenCalledTimes(1));
    expect(mockLocation).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole("checkbox"));
    await fireEvent.press(screen.getByRole("button", { name: "Clock in" }));
    await waitFor(() => expect(mockApi.clockIn).toHaveBeenCalledTimes(2));
    expect(mockLocation).toHaveBeenCalledTimes(1);
    expect(mockApi.clockIn.mock.calls[1][1].location).toEqual({ lat: -38, lng: 145, accuracy_m: 10 });
  });

  it("won't clock out until the worker says whether the shift was completed", async () => {
    await renderPanel({ attendance: clockedIn, now: at(240) });
    await fireEvent.press(screen.getByRole("button", { name: "Clock out" }));
    await screen.findByText("Say whether you completed the shift.");
    expect(mockApi.clockOut).not.toHaveBeenCalled();
  });

  it("shows the note requirement and lets the worker ask for an exception", async () => {
    mockApi.clockOut.mockResolvedValue({ ok: false, refusal: { kind: "note_required", participantIds: ["p1"] } });
    mockApi.requestNoteException.mockResolvedValue(undefined);
    await renderPanel({ attendance: clockedIn, now: at(240), noteBeforeClockOut: true });
    await fireEvent.press(screen.getByRole("button", { name: "Yes" }));
    await fireEvent.press(screen.getByRole("button", { name: "Clock out" }));
    await screen.findByText(/still missing: Bob Lee/);
    await fireEvent.changeText(screen.getByLabelText("Can't write it now? Tell your coordinator why"), "Ambulance handover");
    await fireEvent.press(screen.getByRole("button", { name: "Ask coordinator to approve" }));
    await screen.findByText(/Request sent/);
    expect(mockApi.requestNoteException).toHaveBeenCalledWith(expect.anything(), "a1", "Ambulance handover");
  });

  it("shows the requirement up front when the server says notes are missing", async () => {
    mockRequirements.data = { note_required: true, missing_participant_ids: ["p1"], exception: "none", can_clock_out: false };
    await renderPanel({ attendance: clockedIn, now: at(240), noteBeforeClockOut: true });
    expect(screen.getByText("Progress note needed first")).toBeTruthy();
  });

  it("says when the shift was missed", async () => {
    await renderPanel({ now: at(241) });
    expect(screen.getByText(/ended without a clock-in/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Clock in" })).toBeNull();
  });
});
