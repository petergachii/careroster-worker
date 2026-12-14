import { useState } from "react";
import { Linking, Pressable, ScrollView, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { FileText, Phone, ShieldAlert, Target } from "lucide-react-native";
import { AppText, Badge, Card, EmptyState, Screen } from "@/components";
import { iconStroke, MIN_TOUCH, useTheme } from "@/theme";
import { useParticipantProfile } from "@/features/shifts/hooks";
import { participantName } from "@/features/shifts/model";
import type { ParticipantProfile } from "@/features/shifts/api";

type Tab = "detail" | "documents" | "goals" | "contact" | "risks";
const TABS: { value: Tab; label: string }[] = [
  { value: "detail", label: "Detail" },
  { value: "documents", label: "Documents" },
  { value: "goals", label: "Goals" },
  { value: "contact", label: "Contact" },
  { value: "risks", label: "Risks & Health" },
];
const COMMS: Record<string, string> = { phone: "Phone call", sms: "Text message", email: "Email", in_person: "In person", via_nominee: "Through their nominee", other: "Other (see below)" };

/**
 * A participant's profile, read-only. Row Level Security decides what comes
 * back: the basic profile while the worker has a shift with them in the
 * allowed window, support and risk details only once they're assigned or
 * accepted. Withheld sections show as "not available", never as an error.
 */
export default function ParticipantScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useParticipantProfile(id);
  const [tab, setTab] = useState<Tab>("detail");

  if (q.isLoading) {
    return (
      <Screen edges={[]}>
        <AppText tone="muted">Loading…</AppText>
      </Screen>
    );
  }
  if (q.error || !q.data) {
    return (
      <Screen edges={[]}>
        <EmptyState
          title="Profile not available"
          message={(q.error as Error | null)?.message ?? "You can see a participant's profile around the time of a shift you have with them."}
        />
      </Screen>
    );
  }
  const d = q.data;
  const name = participantName(d.participant);
  const critical = d.alerts.some((a) => a.severity === "critical");

  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: name }} />
      <View style={{ gap: t.spacing.xs }}>
        <AppText variant="title">{name}</AppText>
        {d.participant.preferred_name && d.participant.preferred_name !== d.participant.first_name ? (
          <AppText tone="muted">
            Legal name {d.participant.first_name} {d.participant.last_name}
          </AppText>
        ) : null}
        {d.alerts.length ? <Badge label={`${d.alerts.length} active alert${d.alerts.length > 1 ? "s" : ""}`} tone={critical ? "danger" : "warning"} /> : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" contentContainerStyle={{ gap: t.spacing.xs }}>
        {TABS.map((x) => {
          const selected = x.value === tab;
          return (
            <Pressable
              key={x.value}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={x.label}
              onPress={() => setTab(x.value)}
              style={{
                minHeight: MIN_TOUCH - 8,
                paddingHorizontal: t.spacing.md,
                justifyContent: "center",
                borderRadius: t.radius.full,
                borderWidth: 1,
                borderColor: selected ? t.colors.primary : t.colors.border,
                backgroundColor: selected ? t.colors.primary : t.colors.surface,
              }}
            >
              <AppText variant="label" tone={selected ? "onPrimary" : "default"}>
                {x.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      {tab === "detail" ? <DetailTab d={d} /> : null}
      {tab === "documents" ? (
        <EmptyState
          icon={<FileText size={36} color={t.colors.textMuted} strokeWidth={iconStroke} />}
          title="No documents here yet"
          message="CareRoster doesn't hold participant documents yet. Ask your coordinator for care plans or other documents you need."
        />
      ) : null}
      {tab === "goals" ? <GoalsTab d={d} /> : null}
      {tab === "contact" ? <ContactTab d={d} /> : null}
      {tab === "risks" ? <RisksTab d={d} /> : null}
    </Screen>
  );
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  const t = useTheme();
  if (!value?.trim()) return null;
  return (
    <View style={{ gap: 2 }}>
      <AppText variant="caption" tone="muted" style={{ textTransform: "uppercase", letterSpacing: 0.5 }}>
        {label}
      </AppText>
      <AppText style={{ marginBottom: t.spacing.xs }}>{value}</AppText>
    </View>
  );
}

const Withheld = () => <AppText tone="muted">Not available. These details show once you&apos;re assigned to or have accepted a shift with this participant.</AppText>;

function DetailTab({ d }: { d: ParticipantProfile }) {
  const t = useTheme();
  return (
    <Card style={{ gap: t.spacing.sm }}>
      <Field label="Preferred communication" value={d.participant.preferred_communication ? (COMMS[d.participant.preferred_communication] ?? d.participant.preferred_communication) : null} />
      {d.info ? (
        <>
          <Field label="Important to know" value={d.info.important_support_info} />
          <Field label="Support requirements" value={d.info.support_requirements} />
          <Field label="Support preferences" value={d.info.support_preferences} />
          <Field label="Communication" value={d.info.communication_preferences} />
          <Field label="Instructions for workers" value={d.info.worker_instructions} />
        </>
      ) : (
        <Withheld />
      )}
    </Card>
  );
}

function GoalsTab({ d }: { d: ParticipantProfile }) {
  const t = useTheme();
  if (!d.goals.length) return <AppText tone="muted">No active goals to show.</AppText>;
  return (
    <View style={{ gap: t.spacing.sm }}>
      {d.goals.map((g) => (
        <Card key={g.id} style={{ flexDirection: "row", gap: t.spacing.sm }}>
          <Target size={t.iconSize.md} color={t.colors.primary} strokeWidth={iconStroke} />
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="bodyStrong">{g.goal}</AppText>
            {g.details ? <AppText tone="muted">{g.details}</AppText> : null}
          </View>
        </Card>
      ))}
    </View>
  );
}

function CallRow({ label, phone }: { label: string; phone: string }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Call ${label}, ${phone}`}
      onPress={() => void Linking.openURL(`tel:${phone.replace(/[^\d+]/g, "")}`)}
      style={{ flexDirection: "row", alignItems: "center", gap: t.spacing.sm, minHeight: MIN_TOUCH }}
    >
      <Phone size={t.iconSize.sm} color={t.colors.primary} strokeWidth={iconStroke} />
      <AppText tone="primary">{phone}</AppText>
    </Pressable>
  );
}

function ContactTab({ d }: { d: ParticipantProfile }) {
  const t = useTheme();
  const name = participantName(d.participant);
  return (
    <View style={{ gap: t.spacing.sm }}>
      <Card style={{ gap: t.spacing.xs }}>
        <AppText variant="bodyStrong">{name}</AppText>
        {d.participant.phone ? <CallRow label={name} phone={d.participant.phone} /> : <AppText tone="muted">No phone number recorded.</AppText>}
      </Card>
      {d.contacts.length ? (
        d.contacts.map((c, i) => (
          <Card key={`${c.full_name}-${i}`} style={{ gap: t.spacing.xs }}>
            <View style={{ flexDirection: "row", gap: t.spacing.sm, alignItems: "center", flexWrap: "wrap" }}>
              <AppText variant="bodyStrong">{c.full_name}</AppText>
              {c.is_primary ? <Badge label="Primary" tone="primary" /> : null}
            </View>
            {c.relationship ? <AppText tone="muted">{c.relationship}</AppText> : null}
            {c.phone ? <CallRow label={c.full_name} phone={c.phone} /> : null}
          </Card>
        ))
      ) : (
        <AppText tone="muted">No other contacts to show.</AppText>
      )}
    </View>
  );
}

function RisksTab({ d }: { d: ParticipantProfile }) {
  const t = useTheme();
  const order = { critical: 0, warning: 1, info: 2 } as Record<string, number>;
  const alerts = [...d.alerts].sort((a, b) => (order[a.severity] ?? 3) - (order[b.severity] ?? 3));
  return (
    <View style={{ gap: t.spacing.sm }}>
      {alerts.map((a) => (
        <Card key={a.id} style={{ gap: 2, borderColor: a.severity === "critical" ? t.colors.danger : a.severity === "warning" ? t.colors.warning : t.colors.border }} accessibilityRole="alert">
          <View style={{ flexDirection: "row", alignItems: "center", gap: t.spacing.sm }}>
            <ShieldAlert size={t.iconSize.md} color={a.severity === "critical" ? t.colors.danger : t.colors.warning} strokeWidth={iconStroke} />
            <AppText variant="bodyStrong" style={{ flex: 1 }}>
              {a.title}
            </AppText>
          </View>
          {a.body ? <AppText>{a.body}</AppText> : null}
        </Card>
      ))}
      <Card style={{ gap: t.spacing.sm }}>
        {d.info ? (
          d.info.risk_information?.trim() ? <Field label="Risk information" value={d.info.risk_information} /> : <AppText tone="muted">No risk information recorded.</AppText>
        ) : (
          <Withheld />
        )}
      </Card>
    </View>
  );
}
