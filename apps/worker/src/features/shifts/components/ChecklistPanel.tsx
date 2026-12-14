import { useState } from "react";
import { Pressable, View } from "react-native";
import { CheckCircle2, ClipboardList, Circle } from "lucide-react-native";
import { CHECKLIST_EXPLAIN_STATUSES, type ChecklistStatus } from "@careroster/contracts";
import { AppText, Badge, Button, Card, Notice, TextField } from "@/components";
import { iconStroke, MIN_TOUCH, useTheme } from "@/theme";
import { supabase } from "@/lib/supabase";
import { saveChecklistResponse, startChecklists, type Checklist, type ChecklistItem } from "../api";
import { useChecklists, useRefreshShifts } from "../hooks";

const STATUS: { value: ChecklistStatus; label: string }[] = [
  { value: "completed", label: "Done" },
  { value: "not_completed", label: "Not done" },
  { value: "not_applicable", label: "Not applicable" },
  { value: "participant_declined", label: "Participant declined" },
  { value: "unable_to_complete", label: "Unable to complete" },
];
const label = (s: ChecklistStatus) => STATUS.find((x) => x.value === s)?.label ?? s;

/** The shift's checklists. Opens at clock-in; the database checks timing and permissions on every answer. */
export function ChecklistPanel({ shiftId, open, required }: { shiftId: string; open: boolean; required: boolean }) {
  const t = useTheme();
  const q = useChecklists(shiftId, true);
  const refresh = useRefreshShifts();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lists = q.data ?? [];
  if (!open && lists.length === 0) return null;

  const start = async () => {
    setStarting(true);
    setError(null);
    try {
      await startChecklists(supabase, shiftId);
      await q.refetch();
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setStarting(false);
    }
  };

  return (
    <Card style={{ gap: t.spacing.md }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: t.spacing.sm }}>
        <ClipboardList size={t.iconSize.md} color={t.colors.primary} strokeWidth={iconStroke} />
        <AppText variant="heading" style={{ flex: 1 }}>
          Checklist
        </AppText>
        {required ? <Badge label="Required" tone="warning" /> : null}
      </View>
      {error ? <Notice tone="error" message={error} /> : null}
      {q.error ? <Notice tone="error" message={(q.error as Error).message} /> : null}
      {lists.length === 0 ? (
        open ? (
          <View style={{ gap: t.spacing.sm }}>
            <AppText tone="muted">Start the checklist for this shift. It uses your organisation&apos;s checklist for this type of support.</AppText>
            <Button label="Start checklist" loading={starting} onPress={start} />
          </View>
        ) : null
      ) : (
        lists.map((c) => <ChecklistBlock key={c.id} list={c} readOnly={!open} onSaved={() => void q.refetch()} />)
      )}
      {!open && lists.length ? <AppText tone="muted" variant="small">This checklist is closed.</AppText> : null}
    </Card>
  );
}

function ChecklistBlock({ list, readOnly, onSaved }: { list: Checklist; readOnly: boolean; onSaved: () => void }) {
  const t = useTheme();
  const done = list.items.filter((i) => i.response).length;
  return (
    <View style={{ gap: t.spacing.sm }}>
      <AppText variant="bodyStrong">
        {list.name} · {done} of {list.items.length}
      </AppText>
      {list.items.map((i) => (
        <ItemRow key={i.id} item={i} readOnly={readOnly} onSaved={onSaved} />
      ))}
    </View>
  );
}

function ItemRow({ item, readOnly, onSaved }: { item: ChecklistItem; readOnly: boolean; onSaved: () => void }) {
  const t = useTheme();
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<ChecklistStatus | null>(item.response?.status ?? null);
  const [explanation, setExplanation] = useState(item.response?.explanation ?? "");
  const [observation, setObservation] = useState(item.response?.observation ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const needsWhy = item.requiresExplanation && status !== null && CHECKLIST_EXPLAIN_STATUSES.includes(status);

  const save = async () => {
    if (!status) return;
    setSaving(true);
    setError(null);
    try {
      await saveChecklistResponse(supabase, { itemId: item.id, status, explanation, observation });
      setEditing(false);
      onSaved();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const Icon = item.response ? CheckCircle2 : Circle;
  return (
    <View style={{ borderTopWidth: 1, borderColor: t.colors.border, paddingTop: t.spacing.sm, gap: t.spacing.sm }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.label}${item.response ? `, ${label(item.response.status)}` : ", not answered"}`}
        accessibilityHint={readOnly ? undefined : "Opens this item to answer it"}
        disabled={readOnly}
        onPress={() => setEditing((e) => !e)}
        style={{ flexDirection: "row", gap: t.spacing.sm, alignItems: "flex-start", minHeight: MIN_TOUCH }}
      >
        <Icon size={t.iconSize.md} color={item.response ? t.colors.success : t.colors.textMuted} strokeWidth={iconStroke} />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText>{item.label}</AppText>
          {item.guidance ? <AppText variant="small" tone="muted">{item.guidance}</AppText> : null}
          {item.response && !editing ? (
            <AppText variant="small" tone="primary">
              {label(item.response.status)}
              {item.response.explanation ? ` — ${item.response.explanation}` : ""}
            </AppText>
          ) : null}
        </View>
      </Pressable>
      {editing && !readOnly ? (
        <View style={{ gap: t.spacing.sm, paddingLeft: t.spacing.xl }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: t.spacing.xs }} accessibilityRole="radiogroup">
            {STATUS.map((s) => (
              <Button
                key={s.value}
                variant={status === s.value ? "primary" : "ghost"}
                label={s.label}
                accessibilityState={{ selected: status === s.value }}
                onPress={() => setStatus(s.value)}
              />
            ))}
          </View>
          {needsWhy ? <TextField label="Why?" value={explanation} onChangeText={setExplanation} multiline maxLength={1000} /> : null}
          <TextField label="Observation (optional)" value={observation} onChangeText={setObservation} multiline maxLength={1000} />
          {error ? <Notice tone="error" message={error} /> : null}
          <Button label="Save" loading={saving} disabled={!status || (needsWhy && explanation.trim().length < 3)} onPress={save} />
        </View>
      ) : null}
    </View>
  );
}
