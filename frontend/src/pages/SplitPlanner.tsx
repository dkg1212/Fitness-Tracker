import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BedDouble, CalendarDays, ChevronDown, ChevronUp, Clock, Dumbbell, History, Info, Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/PageHeader";
import { apiGet, apiPut } from "@/lib/api";
import { useSplitHistory, useTemplates } from "@/lib/hooks";
import type { Split, SplitDay, SplitHistoryRecord, Template, TodayInfo } from "@/lib/types";
import { fmtDate, MUSCLE_COLORS, WEEKDAYS, WEEKDAYS_SHORT } from "@/lib/workout";
import { cn } from "@/lib/utils";

const REST = "rest";

// ── Template preview tooltip ──────────────────────────────────────────────────
function TemplatePreview({ template }: { template: Template }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ml-1 inline-flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground active:scale-95"
        aria-label="Show exercises"
      >
        <Info className="size-3.5" />
      </button>
      {open && (
        <div className="absolute right-0 top-8 z-50 w-64 max-w-[calc(100vw-24px)] rounded-xl border border-border bg-popover p-3 shadow-2xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {template.name} · {template.exercises.length} exercise{template.exercises.length !== 1 ? "s" : ""}
          </p>
          <div className="space-y-1">
            {template.exercises.map((e) => (
              <div key={e.exercise_id} className="flex items-center gap-2 text-xs">
                <span
                  className="size-1.5 shrink-0 rounded-full"
                  style={{ background: MUSCLE_COLORS[e.muscle_group] ?? "#94A3B8" }}
                />
                <span className="font-semibold text-foreground">{e.exercise_name}</span>
                <span className="ml-auto font-mono text-muted-foreground">
                  {e.target_sets}×{e.target_reps}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── History record row ────────────────────────────────────────────────────────
function HistoryRow({ record }: { record: SplitHistoryRecord }) {
  const [open, setOpen] = useState(false);
  const trainingDays = record.days.filter((d) => d.template_id).length;
  return (
    <div className="rounded-xl border border-border bg-surface-card/60">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">{record.split_name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {fmtDate(record.effective_from, "dd/MM/yyyy")}
            {" → "}
            {record.effective_to ? fmtDate(record.effective_to, "dd/MM/yyyy") : "current"}
            <span className="ml-2 text-muted-foreground/60">· {trainingDays} training days</span>
          </p>
        </div>
        {open ? (
          <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        )}
      </button>
      {open && (
        <div className="border-t border-border/60 px-4 pb-3 pt-2">
          <div className="grid grid-cols-7 gap-1">
            {record.days.map((d) => (
              <div key={d.weekday} className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {WEEKDAYS_SHORT[d.weekday]}
                </span>
                <span
                  className={cn(
                    "w-full rounded-md px-1 py-1.5 text-center text-[10px] font-semibold leading-tight",
                    d.template_id
                      ? "bg-volt/15 text-volt"
                      : "bg-surface-active text-muted-foreground/50",
                  )}
                >
                  {d.template_name ?? "Rest"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main split form ────────────────────────────────────────────────────────────
function SplitForm({
  split,
  templates,
  todayWeekday,
}: {
  split: Split;
  templates: Template[];
  todayWeekday?: number;
}) {
  const qc = useQueryClient();
  const [name, setName] = useState(split.name);
  const [days, setDays] = useState<SplitDay[]>(split.days);
  const [dirty, setDirty] = useState(false);

  // Reset form when split changes (e.g. after external save)
  useEffect(() => {
    setName(split.name);
    setDays(split.days);
    setDirty(false);
  }, [split]);

  const templatesById = Object.fromEntries(templates.map((t) => [t.id, t]));

  const setDay = (weekday: number, templateId: string | null) => {
    const tmpl = templateId ? templatesById[templateId] : null;
    setDays((list) =>
      list.map((d) =>
        d.weekday === weekday
          ? { ...d, template_id: templateId, template_name: tmpl?.name ?? null }
          : d,
      ),
    );
    setDirty(true);
  };

  const save = useMutation({
    mutationFn: (body: Split) => apiPut<Split>("/split", body),
    onSuccess: (s) => {
      qc.setQueryData(["split"], s);
      qc.invalidateQueries({ queryKey: ["today"] });
      qc.invalidateQueries({ queryKey: ["history", "splits"] });
      setDirty(false);
      toast.success("Split saved");
    },
    onError: () => toast.error("Couldn't save split"),
  });

  const trainingDays = days.filter((d) => d.template_id).length;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      {/* ── Day rows ─────────────────────────────────────────────── */}
      <div className="space-y-2">
        {days.map((d) => {
          const isToday = todayWeekday === d.weekday;
          const value = d.template_id ?? REST;
          const selectedTemplate = d.template_id ? templatesById[d.template_id] : null;

          return (
            <div
              key={d.weekday}
              data-testid={`split-day-${d.weekday}`}
              className={cn(
                "rounded-xl border p-3 transition-colors",
                isToday
                  ? "border-volt/70 bg-volt/[0.07]"
                  : "border-border bg-surface-card/60",
              )}
            >
              <div className="grid grid-cols-[90px_1fr] items-center gap-3 sm:grid-cols-[140px_1fr]">
                {/* Day label */}
                <div>
                  <p className="font-heading text-base font-bold sm:text-lg">{WEEKDAYS[d.weekday]}</p>
                  {isToday && (
                    <p className="font-mono text-[10px] uppercase tracking-widest text-volt">Today</p>
                  )}
                </div>

                {/* Template selector */}
                <div className="flex items-center gap-2">
                  <select
                    value={value}
                    onChange={(e) => setDay(d.weekday, e.target.value === REST ? null : e.target.value)}
                    aria-label={`${WEEKDAYS[d.weekday]} workout`}
                    data-testid={`split-day-select-${d.weekday}`}
                    className="h-12 flex-1 cursor-pointer appearance-auto rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground outline-none transition-colors hover:border-volt focus:border-volt"
                  >
                    <option value={REST}>— Rest day —</option>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                  {/* Info button showing template exercises */}
                  {selectedTemplate && (
                    <TemplatePreview template={selectedTemplate} />
                  )}
                  {/* Rest icon */}
                  {!selectedTemplate && (
                    <BedDouble className="size-5 shrink-0 text-muted-foreground/40" />
                  )}
                </div>
              </div>

              {/* Exercise chips (collapsed summary under the day) */}
              {selectedTemplate && selectedTemplate.exercises.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1 pl-[108px] sm:pl-[152px]">
                  {selectedTemplate.exercises.map((e) => (
                    <span
                      key={e.exercise_id}
                      className="flex items-center gap-1 rounded-full border border-border/60 bg-background/50 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground"
                    >
                      <span
                        className="size-1 rounded-full"
                        style={{ background: MUSCLE_COLORS[e.muscle_group] ?? "#94A3B8" }}
                      />
                      {e.exercise_name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── Sidebar ───────────────────────────────────────────────── */}
      <div className="space-y-4">
        {/* Split name + stats */}
        <aside className="rounded-xl border border-border bg-surface p-5 lg:sticky lg:top-10">
          <div className="space-y-1.5">
            <label
              htmlFor="split-name"
              className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Split name
            </label>
            <Input
              id="split-name"
              value={name}
              onChange={(e) => { setName(e.target.value); setDirty(true); }}
              className="h-11"
              data-testid="split-name-input"
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-lg border border-border p-3">
              <p className="font-mono text-2xl font-bold text-volt" data-testid="split-training-days">
                {trainingDays}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Training</p>
            </div>
            <div className="rounded-lg border border-border p-3">
              <p className="font-mono text-2xl font-bold text-cyan-focus" data-testid="split-rest-days">
                {7 - trainingDays}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Rest</p>
            </div>
          </div>

          {/* Muscle group breakdown for the week */}
          {trainingDays > 0 && (
            <div className="mt-4 space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Weekly muscle coverage
              </p>
              {(() => {
                const groups: Record<string, number> = {};
                for (const d of days) {
                  if (!d.template_id) continue;
                  const tmpl = templatesById[d.template_id];
                  if (!tmpl) continue;
                  for (const e of tmpl.exercises) {
                    groups[e.muscle_group] = (groups[e.muscle_group] ?? 0) + e.target_sets;
                  }
                }
                return Object.entries(groups)
                  .sort((a, b) => b[1] - a[1])
                  .map(([mg, sets]) => (
                    <div key={mg} className="flex items-center gap-2">
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ background: MUSCLE_COLORS[mg] ?? "#94A3B8" }}
                      />
                      <span className="flex-1 text-xs font-semibold text-foreground">{mg}</span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {sets} set{sets !== 1 ? "s" : ""}
                      </span>
                    </div>
                  ));
              })()}
            </div>
          )}

          {/* Unsaved badge */}
          {dirty && (
            <p className="mt-3 rounded-lg border border-amber-warn/30 bg-amber-warn/10 px-3 py-2 text-center text-xs font-semibold text-amber-warn">
              Unsaved changes
            </p>
          )}

          <Button
            onClick={() =>
              save.mutate({
                name: name.trim() || "My Split",
                days: days.map((d) => ({ ...d, template_name: null })),
              })
            }
            disabled={save.isPending}
            className="mt-4 h-12 w-full font-bold"
            data-testid="split-save-button"
          >
            <Save className="size-4" />
            {save.isPending ? "Saving…" : dirty ? "Save changes" : "Saved"}
          </Button>
        </aside>

        {/* Quick template reference */}
        {templates.length > 0 && (
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Dumbbell className="size-3.5" /> Your templates
            </p>
            <div className="space-y-2">
              {templates.map((t) => (
                <div key={t.id} className="flex items-start gap-2 rounded-lg border border-border/60 bg-surface-card/60 px-3 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-foreground">{t.name}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {t.exercises.length} exercise{t.exercises.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-end gap-0.5">
                    {[...new Set(t.exercises.map((e) => e.muscle_group))].map((mg) => (
                      <span
                        key={mg}
                        className="size-2 rounded-full"
                        style={{ background: MUSCLE_COLORS[mg] ?? "#94A3B8" }}
                        title={mg}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function SplitPlanner() {
  const split = useQuery({ queryKey: ["split"], queryFn: () => apiGet<Split>("/split") });
  const today = useQuery({ queryKey: ["today"], queryFn: () => apiGet<TodayInfo>("/today") });
  const templates = useTemplates();
  const history = useSplitHistory();

  const ready = split.data && templates.data && !split.isError && !templates.isError;
  const historyRecords: SplitHistoryRecord[] = history.data ?? [];

  return (
    <div>
      <PageHeader
        eyebrow="Schedule"
        title="Weekly split planner"
        testid="split-title"
      />

      {!ready ? (
        <div className="h-64 animate-pulse rounded-xl bg-surface" data-testid="split-loading" />
      ) : (
        <SplitForm
          key={split.data!.name}
          split={split.data!}
          templates={templates.data!}
          todayWeekday={today.data?.weekday}
        />
      )}

      {/* ── Split history ─────────────────────────────────────────── */}
      {historyRecords.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 flex items-center gap-2 font-heading text-base font-bold sm:text-lg">
            <History className="size-4 text-volt" />
            Previous splits
          </h2>
          <div className="space-y-2">
            {[...historyRecords].reverse().map((r, i) => (
              <HistoryRow key={i} record={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
