import { fireEvent, render, screen } from "@testing-library/react-native";
import { ThemeProvider, colors } from "@/theme";
import { TextField } from "@/components";

describe("TextField", () => {
  it("shows the focus border only while focused, and still calls the form's handlers", async () => {
    const onBlur = jest.fn();
    const onFocus = jest.fn();
    await render(
      <ThemeProvider>
        <TextField label="Email" onBlur={onBlur} onFocus={onFocus} />
      </ThemeProvider>,
    );
    const input = screen.getByLabelText("Email");
    const border = () => (input.props.style as object[]).reduce((a: Record<string, unknown>, s) => ({ ...a, ...(s as object) }), {}) as { borderWidth: number; borderColor: string };
    expect(border().borderWidth).toBe(1);
    await fireEvent(input, "focus");
    expect(border()).toMatchObject({ borderWidth: 2, borderColor: colors.light.focus });
    await fireEvent(input, "blur");
    expect(border().borderWidth).toBe(1);
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });
});
