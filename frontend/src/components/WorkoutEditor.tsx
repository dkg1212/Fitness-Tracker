import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/react";
import { toast } from "sonner";
import {
  CloudOff, CloudUpload, Check, AlertTriangle, MoreHorizontal, Plus, Save,
  Trash2, Trophy, Flag, History as HistoryIcon, Bell, X, Layers, ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import ExerciseCard from "@/components/ExerciseCard";
import ExercisePicker from "@/components/ExercisePicker";
import RestTimer from "@/components/RestTimer";
import { apiDelete, apiGet, apiPost, apiPut, ApiError } from "@/lib/api";
import type { FinishResult, PreviousSets, Template, TemplateIn, Workout, WorkoutExercise } from "@/lib/types";
import { clearLocalDraft, useAutosaveWorkout, type SyncState } from "@/lib/useAutosaveWorkout";
import { useRestTimer } from "@/lib/useRestTimer";
import { useWorkoutReminder } from "@/lib/useWorkoutReminder";
import { draftStats, fmtClock, fmtKg, fmtVolume, newWorkoutExercise, toUpdate, MUSCLE_COLORS } from "@/lib/workout";
import { cn } from "@/lib/utils";

const SYNC_META: Record<SyncState, { label: string; icon: typeof Check; cls: string }> = {
  saved: { label: "Saved", icon: Check, cls: "text-volt border-volt/40" },
  pending: { label: "Unsaved", icon: CloudUpload, cls: "text-muted-foreground border-border" },
  saving: { label: "Saving…", icon: CloudUpload, cls: "text-cyan-focus border-cyan-focus/40" },
  offline: { label: "Offline · stored locally", icon: CloudOff, cls: "text-amber-warn border-amber-warn/50" },
  error: { label: "Retrying…", icon: AlertTriangle, cls: "text-crimson border-crimson/50" },
  conflict: { label: "Conflict — reload", icon: AlertTriangle, cls: "text-amber-warn border-amber-warn/70" },
};

function Elapsed({ since }: { since: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return <>{fmtClock((now - new Date(since).getTime()) / 1000)}</>;
}

// ── Template diff helper ──────────────────────────────────────────────────────
/**
 * Compare a finished workout's exercises against the template it came from.
 * Returns the exercises that were ADDED during the workout (not in the template).
 * We only suggest additions — not removals — to avoid accidentally trimming
 * exercises the user intentionally skipped today.
 */
interface TemplateDiff {
  templateId: string;
  templateName: string;
  added: WorkoutExercise[];   // in workout but not in template
  removed: string[];           // in template but not in workout (names only, for display)
  reordered: boolean;          // order changed
}

function computeTemplateDiff(
  workout: Workout,
  template: Template,
): TemplateDiff | null {
  const tplIds = new Set(template.exercises.map((e) => e.exercise_id));
  const wkIds = workout.exercises.map((e) => e.exercise_id);

  const added = workout.exercises.filter((e) => !tplIds.has(e.exercise_id));
  const removedNames = template.exercises
    .filter((e) => !wkIds.includes(e.exercise_id))
    .map((e) => e.exercise_name);

  // Check order change (only matters if no additions/removals mask it)
  const commonWk = wkIds.filter((id) => tplIds.has(id));
  const commonTpl = template.exercises
    .map((e) => e.exercise_id)
    .filter((id) => wkIds.includes(id));
  const reordered = commonWk.join(",") !== commonTpl.join(",");

  if (added.length === 0 && removedNames.length === 0 && !reordered) return null;

  return {
    templateId: template.id,
    templateName: template.name,
    added,
    removed: removedNames,
    reordered,
  };
}

export default function WorkoutEditor({ initial }: { initial: Workout }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { userId } = useAuth();
  const { draft, update, sync, restored, flush, getLatest } = useAutosaveWorkout(initial, userId);
  const { rest, start: startRest, adjust, skip } = useRestTimer();
  const reminder = useWorkoutReminder(
    draft.status === "active" ? draft.started_at : null,
    draft.status === "active",
  );
  const isEdit = draft.status === "completed";

  const [pickerOpen, setPickerOpen] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [result, setResult] = useState<FinishResult | null>(null);
  const [templateDiff, setTemplateDiff] = useState<TemplateDiff | null>(null);

  // Fetch the source template so we can diff against it after finishing.
  // Only fetch if this workout was started from a template.
  const sourceTemplateQ = useQuery({
    queryKey: ["template", draft.template_id],
    queryFn: () => apiGet<Template>(`/templates/${draft.template_id}`),
    enabled: !!draft.template_id && !isEdit,
    staleTime: 5 * 60_000,
  });

  const ids = useMemo(() => [...new Set(draft.exercises.map((e) => e.exercise_id))].sort().join(","), [draft.exercises]);
  const prevQ = useQuery({
    queryKey: ["previous", ids, draft.id],
    queryFn: () => apiGet<PreviousSets>(`/workouts/previous?exercise_ids=${encodeURIComponent(ids)}&exclude=${draft.id}`),
    enabled: ids.length > 0,
    staleTime: 5 * 60_000,
  });

  const stats = draftStats(draft);

  const setExercise = (i: number, ex: WorkoutExercise) =>
    update((w) => ({ ...w, exercises: w.exercises.map((e, j) => (j === i ? ex : e)) }));

  const moveExercise = (i: number, dir: -1 | 1) =>
    update((w) => {
      const list = [...w.exercises];
      const j = i + dir;
      if (j < 0 || j >= list.length) return w;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...w, exercises: list };
    });

  const invalidateAll = () => {
    for (const key of [["workouts"], ["analytics"], ["today"], ["previous"], ["history"]]) {
      qc.invalidateQueries({ queryKey: key });
    }
  };

  const finishM = useMutation({
    mutationFn: async () => {
      // Flush any pending autosave first so the server has the latest revision.
      // This also ensures draftRef.current has the revision the server just assigned.
      const flushResult = await flush();
      if (flushResult === "conflict") {
        throw new ApiError(409, "This workout was updated elsewhere. Reload to sync before finishing.");
      }
      if (flushResult === "offline") {
        throw new ApiError(0, "You're offline — your workout is saved locally. Reconnect first.");
      }
      // Use getLatest() not `draft` — draftRef.current has the correct revision
      // updated by the successful autosave flush above, while `draft` (React state)
      // may still hold the stale revision=0 from before the last autosave completed.
      const latest = getLatest();
      return apiPost<FinishResult>(`/workouts/${latest.id}/finish`, toUpdate(latest));
    },
    onSuccess: (r) => {
      clearLocalDraft(draft.id, userId);
      skip();
      setFinishOpen(false);
      setResult(r);
      invalidateAll();
      // Compute template diff — did the user add/remove exercises vs their template?
      const srcTemplate = sourceTemplateQ.data;
      if (srcTemplate && r.workout.template_id === srcTemplate.id) {
        const diff = computeTemplateDiff(r.workout, srcTemplate);
        setTemplateDiff(diff);
      }
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 409) {
        toast.error("Workout updated elsewhere — reload to sync before finishing.", { duration: 6000 });
      } else if (err instanceof ApiError && err.status === 0) {
        toast.error("You're offline. Reconnect and try again — your sets are saved locally.");
      } else {
        toast.error("Couldn't finish — your workout is saved locally. Try again when online.");
      }
    },
  });

  const discardM = useMutation({
    mutationFn: () => apiDelete<void>(`/workouts/${draft.id}`),
    onSuccess: () => {
      clearLocalDraft(draft.id, userId);
      skip();
      invalidateAll();
      qc.setQueryData(["workout", "active"], null);
      toast.success(isEdit ? "Workout deleted" : "Workout discarded");
      navigate(isEdit ? "/history" : "/");
    },
    onError: () => toast.error("Couldn't delete workout"),
  });

  const templateM = useMutation({
    mutationFn: (body: TemplateIn) => apiPost<Template>("/templates", body),
    onSuccess: (t) => {
      qc.invalidateQueries({ queryKey: ["templates"] });
      setTemplateOpen(false);
      toast.success(`Template “${t.name}” saved`);
    },
    onError: () => toast.error("Couldn't save template"),
  });

  const saveAsTemplate = () => {
    const body: TemplateIn = {
      name: templateName.trim() || draft.name,
      notes: "",
      exercises: draft.exercises.map((e) => {
        const working = e.sets.filter((s) => s.set_type !== "W");
        const firstReps = working.find((s) => s.reps)?.reps;
        return {
          exercise_id: e.exercise_id,
          exercise_name: e.exercise_name,
          muscle_group: e.muscle_group,
          target_sets: Math.min(10, Math.max(1, working.length || e.sets.length || 3)),
          target_reps: firstReps ? String(firstReps) : "8-12",
          rest_seconds: e.rest_seconds,
        };
      }),
    };
    templateM.mutate(body);
  };

  const doneEditing = async () => {
    await flush();
    invalidateAll();
    qc.invalidateQueries({ queryKey: ["workout", draft.id] });
    clearLocalDraft(draft.id, userId);
    toast.success("Workout updated");
    navigate("/history");
  };

  const closeResult = () => {
    setResult(null);
    setTemplateDiff(null);
    navigate("/history");
    qc.setQueryData(["workout", "active"], null);
  };

  // Update the source template to match what was done in this workout.
  const updateTemplateM = useMutation({
    mutationFn: ({ id, body }: { id: string; body: TemplateIn }) =>
      apiPut<Template>(`/templates/${id}`, body),
    onSuccess: (t) => {
      qc.invalidateQueries({ queryKey: ["templates"] });
      qc.invalidateQueries({ queryKey: ["split"] });
      qc.invalidateQueries({ queryKey: ["today"] });
      setTemplateDiff(null);
      toast.success(`"${t.name}" template updated`);
    },
    onError: () => toast.error("Couldn't update template"),
  });

  const meta = SYNC_META[sync];
  const SyncIcon = meta.icon;

  return (
    <div className="mx-auto max-w-3xl">
      {/* Sticky session header */}
      <div className="sticky top-14 z-20 -mx-4 mb-4 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:top-0 lg:mx-0 lg:rounded-xl lg:border lg:px-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-volt">
                {isEdit ? "Editing" : "Live"}
              </span>
              <span
                data-testid="autosave-status"
                className={cn("flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider", meta.cls)}
              >
                <SyncIcon className="size-3" /> {meta.label}
              </span>
            </div>
            <input
              value={draft.name}
              onChange={(e) => update((w) => ({ ...w, name: e.target.value }))}
              data-testid="workout-name-input"
              aria-label="Workout name"
              className="mt-0.5 w-full bg-transparent font-heading text-2xl font-extrabold tracking-tight outline-none focus:text-volt"
            />
          </div>
          <div className="flex items-center gap-2">
            {isEdit ? (
              <Button onClick={() => void doneEditing()} className="h-12 px-5 text-base font-bold" data-testid="edit-done-button">
                <Check className="size-4" /> Done
              </Button>
            ) : (
              <Button onClick={() => setFinishOpen(true)} className="h-12 px-5 text-base font-bold" data-testid="finish-workout-button">
                <Flag className="size-4" /> Finish
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger
                data-testid="workout-menu-button"
                aria-label="Workout options"
                className="grid size-12 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:text-foreground active:bg-surface-active"
              >
                <MoreHorizontal className="size-5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem
                  onClick={() => {
                    setTemplateName(draft.name);
                    setTemplateOpen(true);
                  }}
                  data-testid="workout-menu-save-template"
                >
                  <Save className="size-4" /> Save as template
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => setDiscardOpen(true)} data-testid="workout-menu-discard">
                  <Trash2 className="size-4" /> {isEdit ? "Delete workout" : "Discard workout"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-xs">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">{isEdit ? "Date" : "Duration"}</span>
            {isEdit ? (
              <input
                type="date"
                value={draft.date}
                onChange={(e) => e.target.value && update((w) => ({ ...w, date: e.target.value }))}
                data-testid="workout-date-input"
                className="bg-transparent font-semibold text-foreground outline-none [color-scheme:dark]"
              />
            ) : (
              <span className="text-base font-semibold tabular-nums" data-testid="workout-elapsed">
                <Elapsed since={draft.started_at} />
              </span>
            )}
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">Volume</span>
            <span className="text-base font-semibold tabular-nums" data-testid="workout-volume">{fmtVolume(stats.volume)} kg</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">Sets</span>
            <span className="text-base font-semibold tabular-nums" data-testid="workout-sets-count">{stats.sets}/{stats.total}</span>
          </div>
        </div>
      </div>

      {restored && (
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-amber-warn/40 bg-amber-warn/10 p-3 text-sm" data-testid="restored-draft-banner">
          <HistoryIcon className="mt-0.5 size-4 shrink-0 text-amber-warn" />
          <p>Restored unsynced changes from this device. They're being saved to the server{sync === "offline" ? " when you're back online" : ""}.</p>
        </div>
      )}

      {/* ── Workout duration wrap-up reminder ───────────────────────── */}
      {!isEdit && reminder.showWrapUpBanner && (
        <div
          className="mb-4 flex items-center gap-3 rounded-xl border border-volt/40 bg-volt/10 px-4 py-3 animate-fade-up"
          data-testid="wrapup-reminder-banner"
        >
          <Bell className="size-5 shrink-0 text-volt" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-volt">{reminder.wrapUpMessage} — time to wrap up?</p>
            <p className="text-xs text-muted-foreground">Don't forget to tap Finish to save your session.</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFinishOpen(true)}
              className="rounded-lg bg-volt px-3 py-1.5 text-xs font-bold text-volt-ink transition-colors hover:bg-volt/80 active:scale-95"
              data-testid="wrapup-finish-button"
            >
              Finish now
            </button>
            <button
              type="button"
              onClick={reminder.dismissWrapUp}
              aria-label="Dismiss reminder"
              className="grid size-7 place-items-center rounded-lg text-muted-foreground hover:text-foreground active:scale-95"
              data-testid="wrapup-dismiss-button"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      {sync === "conflict" && (
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-amber-warn/70 bg-amber-warn/15 p-3 text-sm" data-testid="conflict-banner">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-warn" />
          <div className="flex-1">
            <p className="font-semibold text-amber-warn">This workout was updated elsewhere</p>
            <p className="mt-0.5 text-muted-foreground">
              Your local changes conflict with a newer version on the server.
              Reload to use the server's version, or your edits are safely stored locally.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => {
                clearLocalDraft(draft.id, userId);
                window.location.reload();
              }}
              data-testid="conflict-reload-button"
            >
              Reload from server
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {draft.exercises.length === 0 && (
          <div className="rounded-xl border border-dashed border-input p-10 text-center" data-testid="workout-empty-state">
            <p className="font-heading text-xl font-bold">Empty session</p>
            <p className="mt-1 text-sm text-muted-foreground">Add your first exercise to start logging sets.</p>
          </div>
        )}
        {draft.exercises.map((ex, i) => (
          <ExerciseCard
            key={ex.uid}
            ex={ex}
            index={i}
            previous={prevQ.data?.[ex.exercise_id]}
            isFirst={i === 0}
            isLast={i === draft.exercises.length - 1}
            onChange={(next) => setExercise(i, next)}
            onRemove={() => update((w) => ({ ...w, exercises: w.exercises.filter((_, j) => j !== i) }))}
            onMove={(dir) => moveExercise(i, dir)}
            onSetCompleted={(e) => {
              if (!isEdit) {
                startRest(e.rest_seconds, e.exercise_name);
                reminder.onSetCompleted();
                reminder.requestPermission();
              }
            }}
          />
        ))}

        <Button
          variant="outline"
          onClick={() => setPickerOpen(true)}
          className="h-16 border-dashed text-base font-bold hover:border-volt hover:text-volt active:scale-[0.98]"
          data-testid="active-workout-add-exercise-button"
        >
          <Plus className="size-5" /> Add exercise
        </Button>

        <div>
          <label htmlFor="workout-notes" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Workout notes
          </label>
          <Textarea
            id="workout-notes"
            value={draft.notes}
            onChange={(e) => update((w) => ({ ...w, notes: e.target.value }))}
            placeholder="Sleep, energy, anything worth remembering…"
            className="min-h-20 bg-surface/60"
            data-testid="workout-notes-input"
          />
        </div>
      </div>

      <ExercisePicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onPick={(e) => update((w) => ({ ...w, exercises: [...w.exercises, newWorkoutExercise(e)] }))}
      />

      <RestTimer rest={rest} onAdjust={adjust} onSkip={skip} />

      {/* Finish confirm */}
      <Dialog open={finishOpen} onOpenChange={setFinishOpen}>
        <DialogContent data-testid="finish-confirm-dialog">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">Finish workout?</DialogTitle>
            <DialogDescription>
              {stats.sets > 0
                ? <>
                    {stats.sets} working set{stats.sets !== 1 ? "s" : ""} · {fmtVolume(stats.volume)} kg volume.
                    {stats.total > stats.sets ? " Sets you didn't tick off will be discarded." : ""}
                  </>
                : "No sets completed yet. Tick off at least one set before finishing, or discard this session."}
            </DialogDescription>
          </DialogHeader>
          {stats.sets === 0 && (
            <p className="rounded-lg border border-amber-warn/30 bg-amber-warn/10 px-4 py-3 text-sm text-amber-warn" data-testid="finish-no-sets-hint">
              💡 Mark a set as done by tapping the checkmark next to it.
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setFinishOpen(false)} data-testid="finish-cancel-button">
              {stats.sets === 0 ? "Go back" : "Keep training"}
            </Button>
            <Button
              onClick={() => finishM.mutate()}
              disabled={finishM.isPending || stats.sets === 0}
              data-testid="finish-confirm-button"
            >
              {finishM.isPending ? "Saving…" : "Finish & save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Result */}
      <Dialog open={!!result} onOpenChange={(o) => !o && closeResult()}>
        <DialogContent data-testid="finish-result-dialog">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl font-extrabold">Session logged</DialogTitle>
            <DialogDescription>Nice work. Here's the damage.</DialogDescription>
          </DialogHeader>
          {result && (
            <div className="space-y-4">
              {/* Stats row */}
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  ["Duration", `${result.duration_min} min`, "result-duration"],
                  ["Volume", `${fmtVolume(result.volume)} kg`, "result-volume"],
                  ["Sets", String(result.completed_sets), "result-sets"],
                ].map(([k, v, t]) => (
                  <div key={k} className="rounded-lg border border-border bg-surface p-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</p>
                    <p className="font-mono text-lg font-bold" data-testid={t}>{v}</p>
                  </div>
                ))}
              </div>

              {/* PRs */}
              {result.new_prs.length > 0 ? (
                <div className="space-y-2" data-testid="result-pr-list">
                  <p className="flex items-center gap-2 text-sm font-semibold text-amber-warn">
                    <Trophy className="size-4" /> New personal records
                  </p>
                  {result.new_prs.map((pr) => (
                    <div
                      key={`${pr.exercise_id}-${pr.kind}`}
                      className="flex items-center justify-between rounded-md border border-amber-warn/30 bg-amber-warn/10 px-3 py-2 text-sm"
                    >
                      <span className="font-semibold">{pr.exercise_name}</span>
                      <span className="font-mono text-right">
                        {pr.kind === "weight" ? (
                          <>
                            {fmtKg(pr.weight)} kg × {pr.reps}
                            {pr.weight_note && (
                              <span className="ml-1 text-[10px] text-amber-warn/70">({pr.weight_note})</span>
                            )}
                          </>
                        ) : (
                          `e1RM ${fmtKg(pr.value)} kg`
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground" data-testid="result-no-prs">
                  No new PRs this time — consistency builds them.
                </p>
              )}

              {/* ── Template diff suggestion ─────────────────────────── */}
              {templateDiff && (
                <div
                  className="rounded-xl border border-cyan-focus/40 bg-cyan-focus/8 p-4"
                  data-testid="template-diff-banner"
                >
                  <div className="flex items-start gap-2">
                    <Layers className="mt-0.5 size-4 shrink-0 text-cyan-focus" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-cyan-focus">
                        Update "{templateDiff.templateName}"?
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Your workout differed from the template. Update it to match what you did today?
                      </p>

                      {/* Added exercises */}
                      {templateDiff.added.length > 0 && (
                        <div className="mt-2.5 space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-volt">
                            + Added today
                          </p>
                          {templateDiff.added.map((e) => (
                            <div key={e.exercise_id} className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                              <span
                                className="size-1.5 shrink-0 rounded-full"
                                style={{ background: MUSCLE_COLORS[e.muscle_group] ?? "#94A3B8" }}
                              />
                              {e.exercise_name}
                              <ArrowRight className="size-3 text-volt" />
                              <span className="text-muted-foreground">add to template</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Removed exercises */}
                      {templateDiff.removed.length > 0 && (
                        <div className="mt-2 space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            − Skipped today
                          </p>
                          {templateDiff.removed.map((name) => (
                            <p key={name} className="text-xs text-muted-foreground">
                              {name} — will be removed from template
                            </p>
                          ))}
                        </div>
                      )}

                      {/* Reorder note */}
                      {templateDiff.reordered && templateDiff.added.length === 0 && templateDiff.removed.length === 0 && (
                        <p className="mt-2 text-xs text-muted-foreground">
                          Exercise order changed — template will be reordered to match today.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      disabled={updateTemplateM.isPending}
                      onClick={() => {
                        if (!result || !sourceTemplateQ.data) return;
                        // Build the new template exercises from the finished workout
                        const newExercises = result.workout.exercises.map((e) => {
                          // Try to preserve target_sets / target_reps from the original template
                          const existing = sourceTemplateQ.data.exercises.find(
                            (te) => te.exercise_id === e.exercise_id,
                          );
                          const workingSets = e.sets.filter((s) => s.completed && s.set_type !== "W" && (s.reps || s.duration_seconds));
                          const firstReps = workingSets.find((s) => s.reps)?.reps;
                          return {
                            exercise_id: e.exercise_id,
                            exercise_name: e.exercise_name,
                            muscle_group: e.muscle_group,
                            target_sets: existing?.target_sets ?? Math.min(10, Math.max(1, workingSets.length || 3)),
                            target_reps: existing?.target_reps ?? (firstReps ? String(firstReps) : "8-12"),
                            rest_seconds: existing?.rest_seconds ?? e.rest_seconds,
                          };
                        });
                        updateTemplateM.mutate({
                          id: templateDiff.templateId,
                          body: {
                            name: sourceTemplateQ.data.name,
                            notes: sourceTemplateQ.data.notes,
                            exercises: newExercises,
                          },
                        });
                      }}
                      className="flex-1"
                      data-testid="update-template-button"
                    >
                      {updateTemplateM.isPending ? "Updating…" : "Update template"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setTemplateDiff(null)}
                      data-testid="skip-template-update-button"
                    >
                      Not now
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={closeResult} className="w-full" data-testid="finish-result-done-button">
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Discard / delete */}
      <Dialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <DialogContent data-testid="discard-dialog">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">{isEdit ? "Delete this workout?" : "Discard this workout?"}</DialogTitle>
            <DialogDescription>This can't be undone. All logged sets in this session will be removed.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDiscardOpen(false)} data-testid="discard-cancel-button">Cancel</Button>
            <Button variant="destructive" onClick={() => discardM.mutate()} disabled={discardM.isPending} data-testid="discard-confirm-button">
              {isEdit ? "Delete" : "Discard"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Save as template */}
      <Dialog open={templateOpen} onOpenChange={setTemplateOpen}>
        <DialogContent data-testid="save-template-dialog">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">Save as template</DialogTitle>
            <DialogDescription>Reuse these exercises, set counts and rest times next time.</DialogDescription>
          </DialogHeader>
          <Input value={templateName} onChange={(e) => setTemplateName(e.target.value)} className="h-11" data-testid="save-template-name-input" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setTemplateOpen(false)}>Cancel</Button>
            <Button onClick={saveAsTemplate} disabled={templateM.isPending || draft.exercises.length === 0} data-testid="save-template-button">
              Save template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
