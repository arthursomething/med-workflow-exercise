import { useEffect, useRef } from "react"
import { AnimatePresence, motion } from "motion/react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Kbd } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { medications, patient, doseOptions, frequencyOptions, supplyOptions, runChecks, ackReasons, type SafetyCheck } from "@/data"
import { useProto } from "./store"
import { Note } from "./Note"
import { cn } from "@/lib/utils"
import { X, Check, TriangleAlert, OctagonAlert, CircleCheck, ArrowRight, ArrowLeft, Send, History as HistoryIcon } from "lucide-react"

const ease = [0.2, 0, 0, 1] as const
const steps = ["Context", "Regimen", "Safety", "Review"]
const PREV = { dose: "50 mg", frequency: "Once daily", supply: "30 days", refills: "2" }

export function Composer() {
  const { state, set, tour } = useProto()
  const med = medications.find((m) => m.id === state.composerMed)!
  const checks = runChecks(state.dose)
  const pending = checks.filter((c) => c.requiresAck && !state.acks[c.id])
  const flagged = checks.filter((c) => c.severity !== "ok")
  const passed = checks.filter((c) => c.severity === "ok")
  const signTimer = useRef<number | null>(null)

  const canAdvance = state.step !== 2 || pending.length === 0
  const next = () => {
    if (state.step < 3) {
      if (canAdvance) set({ step: state.step + 1 })
    } else sign()
  }

  const sign = () => {
    if (pending.length) {
      set({ step: 2 })
      return
    }
    set({ composer: false, restarted: true, sent: false, filter: "active", expanded: null })
    const id = toast(`Sertraline ${state.dose} signed`, {
      description: <Countdown label={`Sending to ${patient.pharmacy.split(" · ")[0]}`} />,
      duration: 8000,
      action: {
        label: "Undo",
        onClick: () => {
          if (signTimer.current) clearTimeout(signTimer.current)
          set({ restarted: false, sent: false, composer: true, step: 3, filter: "stopped" })
          toast("Not sent. Order returned to draft.")
        },
      },
    })
    if (signTimer.current) clearTimeout(signTimer.current)
    signTimer.current = window.setTimeout(() => {
      set({ sent: true })
      toast.success("Received by Northside Pharmacy #4521", { id, description: "eRx confirmation 30 Nov 2026 · 10:42", action: undefined, duration: 4000 })
    }, 8000)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault()
        next()
      }
      if (e.key === "Escape" && tour === null && !document.querySelector("[data-radix-popper-content-wrapper]")) set({ composer: false })
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  return (
    <motion.aside
      aria-label="Restart medication"
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.32, ease: [0.05, 0.7, 0.1, 1] } }}
      exit={{ opacity: 0, x: 24, transition: { duration: 0.2, ease: [0.3, 0, 0.8, 0.15] } }}
      className="relative flex max-h-[calc(100vh-11rem)] min-h-[560px] w-full shrink-0 flex-col overflow-hidden rounded-xl border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.18)] lg:sticky lg:top-20 lg:w-[440px]"
    >
      <Note id="composer" className="top-1.5 left-1.5" side="left" />
      {/* header */}
      <div className="flex items-start justify-between gap-3 border-b px-5 pt-4 pb-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-brand uppercase">
            <HistoryIcon className="size-3.5" /> Restart medication
          </div>
          <h3 className="text-lg font-semibold tracking-tight">
            {med.name} <span className="font-normal text-muted-foreground tabular">{state.dose}</span>
          </h3>
        </div>
        <Button size="icon-sm" variant="ghost" aria-label="Close composer (Esc)" onClick={() => set({ composer: false })}>
          <X />
        </Button>
      </div>

      {/* stepper */}
      <div className="relative border-b px-5 py-2.5">
        <Note id="stepper" className="top-1 left-1" side="left" />
        <ol className="flex items-center gap-1">
          {steps.map((s, i) => {
            const done = i < state.step
            const current = i === state.step
            const reachable = i <= state.step || (i === 3 && pending.length === 0) || i === state.step + 1
            return (
              <li key={s} className="flex flex-1 items-center gap-1">
                <button
                  disabled={!reachable || (i > 2 && pending.length > 0)}
                  onClick={() => set({ step: i })}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-xs transition-colors disabled:opacity-40",
                    current ? "font-semibold text-foreground" : "text-muted-foreground hover:bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-4.5 shrink-0 place-items-center rounded-full border text-[10px] tabular transition-colors duration-200",
                      done && "border-brand bg-brand text-white",
                      current && "border-foreground",
                    )}
                  >
                    {done ? <Check className="size-3" /> : i + 1}
                  </span>
                  {s}
                </button>
              </li>
            )
          })}
        </ol>
        <div className="absolute bottom-0 left-0 h-0.5 w-full bg-transparent">
          <motion.div className="h-full bg-brand" animate={{ width: `${((state.step + 1) / 4) * 100}%` }} transition={{ duration: 0.32, ease }} />
        </div>
      </div>

      {/* body */}
      <div className="relative min-h-0 flex-1 overflow-y-auto">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={state.step}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.2, ease } }}
            exit={{ opacity: 0, x: -8, transition: { duration: 0.12, ease: [0.3, 0, 0.8, 0.15] } }}
            className="space-y-5 px-5 py-5"
          >
            {state.step === 0 && <StepContext />}
            {state.step === 1 && <StepRegimen />}
            {state.step === 2 && <StepSafety checks={checks} />}
            {state.step === 3 && <StepReview />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* footer */}
      <div className="relative border-t bg-muted/30 px-5 py-3">
        <Note id="footer" className="-top-2.5 left-1" side="left" align="end" />
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-muted-foreground">Checks</span>
          {flagged.map((c) => {
            const acked = !!state.acks[c.id]
            return (
              <Badge
                key={c.id}
                variant="outline"
                className={cn("gap-1 font-normal transition-colors", acked ? "border-ok/40 text-foreground" : "border-caution/50 bg-caution-soft text-foreground")}
              >
                {acked ? <CircleCheck className="text-ok" /> : <TriangleAlert className="text-caution" />}
                {c.label}
                <span className="sr-only">{acked ? "acknowledged" : "needs acknowledgement"}</span>
              </Badge>
            )
          })}
          <Badge variant="outline" className="gap-1 font-normal">
            <CircleCheck className="text-ok" /> {passed.length} passed
          </Badge>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={() => (state.step === 0 ? set({ composer: false }) : set({ step: state.step - 1 }))}>
            {state.step === 0 ? "Cancel" : (
              <>
                <ArrowLeft /> Back
              </>
            )}
          </Button>
          <div className="relative">
            {state.step === 3 && <Note id="undo" className="-top-2.5 -left-2.5" side="top" align="end" />}
            <Button onClick={next} disabled={!canAdvance} className={cn(state.step === 3 && "bg-brand text-white hover:bg-brand/90")}>
              {state.step < 3 ? (
                <>
                  {state.step === 2 && pending.length ? `Acknowledge ${pending.length} to continue` : `Continue to ${steps[state.step + 1]}`} <ArrowRight />
                </>
              ) : (
                <>
                  <Send /> Sign & send
                </>
              )}
              <Kbd className="ml-1 bg-primary-foreground/15 text-current">⌘↵</Kbd>
            </Button>
          </div>
        </div>
      </div>
    </motion.aside>
  )
}

function Countdown({ label }: { label: string }) {
  return (
    <div className="mt-1 space-y-1.5">
      <div>{label} in 8s. Undo if anything looks wrong.</div>
      <div className="h-1 overflow-hidden rounded-full bg-muted">
        <motion.div className="h-full bg-brand" initial={{ width: "100%" }} animate={{ width: "0%" }} transition={{ duration: 8, ease: "linear" }} />
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{children}</div>
}

function StepContext() {
  const { state, set } = useProto()
  const med = medications.find((m) => m.id === "sertraline")!
  return (
    <>
      <div>
        <SectionLabel>Why it was stopped</SectionLabel>
        <div className="rounded-lg border p-3 text-[13px]">
          <div className="font-medium">{med.stopped!.reason}</div>
          <div className="text-muted-foreground tabular">
            {med.stopped!.date} · {med.stopped!.by} · 9 months ago
          </div>
          <p className="mt-2 text-muted-foreground">{med.stopped!.note}</p>
        </div>
      </div>
      <div>
        <SectionLabel>Last regimen</SectionLabel>
        <div className="grid grid-cols-3 gap-2 text-[13px]">
          {[
            ["Dose", "50 mg"],
            ["Frequency", "Once daily"],
            ["Duration", "Apr 23 – Mar 26"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-muted/60 px-3 py-2">
              <div className="text-[11px] text-muted-foreground">{k}</div>
              <div className="font-medium tabular">{v}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative">
        <Note id="restart-choice" className="-top-2 -left-2.5" side="left" />
        <SectionLabel>How do you want to restart?</SectionLabel>
        <RadioGroup
          value={state.plan}
          onValueChange={(v) => {
            const plan = v as typeof state.plan
            set({ plan, dose: plan === "lower" ? "25 mg" : plan === "previous" ? "50 mg" : state.dose })
          }}
          className="gap-2"
        >
          {[
            ["previous", "Same as before", "50 mg once daily, prefilled from last regimen"],
            ["lower", "Lower dose, then titrate", "Start 25 mg once daily, review in 2 weeks"],
            ["manual", "Set regimen manually", "Start from the previous values and edit"],
          ].map(([v, t, d]) => (
            <Label
              key={v}
              htmlFor={`plan-${v}`}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal transition-colors",
                state.plan === v ? "border-brand bg-brand-soft/60" : "hover:bg-muted/50",
              )}
            >
              <RadioGroupItem id={`plan-${v}`} value={v} className="mt-0.5" />
              <span>
                <span className="block text-sm font-medium">{t}</span>
                <span className="block text-[13px] text-muted-foreground">{d}</span>
              </span>
            </Label>
          ))}
        </RadioGroup>
      </div>
    </>
  )
}

function Field({ label, was, children, id }: { label: string; was?: string; children: React.ReactNode; id: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <Label htmlFor={id}>{label}</Label>
        <AnimatePresence>
          {was && (
            <motion.span
              initial={{ opacity: 0, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease }}
              className="rounded bg-caution-soft px-1.5 font-mono text-[10px] text-foreground"
            >
              was {was}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      {children}
    </div>
  )
}

function StepRegimen() {
  const { state, set } = useProto()
  const diff = (k: keyof typeof PREV) => (state[k] !== PREV[k] ? PREV[k] : undefined)
  const sel = (id: string, k: "dose" | "frequency" | "supply", opts: string[]) => (
    <Select value={state[k]} onValueChange={(v) => set({ [k]: v, plan: "manual" })}>
      <SelectTrigger id={id} className={cn("w-full", diff(k) && "border-caution/60")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {opts.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
  return (
    <>
      <div className="relative grid grid-cols-2 gap-4">
        <Note id="diff" className="-top-2.5 -left-2.5" side="left" />
        <Field id="dose" label="Dose" was={diff("dose")}>
          {sel("dose", "dose", doseOptions)}
        </Field>
        <Field id="freq" label="Frequency" was={diff("frequency")}>
          {sel("freq", "frequency", frequencyOptions)}
        </Field>
        <Field id="supply" label="Supply" was={diff("supply")}>
          {sel("supply", "supply", supplyOptions)}
        </Field>
        <Field id="refills" label="Refills" was={diff("refills")}>
          <Input
            id="refills"
            type="number"
            min={0}
            max={5}
            value={state.refills}
            onChange={(e) => set({ refills: e.target.value })}
            className={cn("tabular", diff("refills") && "border-caution/60")}
          />
        </Field>
      </div>
      <div className="space-y-1.5">
        <Label>Route & form</Label>
        <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">Oral · tablet</div>
      </div>
      <div className="space-y-1.5">
        <Label>Pharmacy</Label>
        <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
          <span>{patient.pharmacy}</span>
          <Badge variant="secondary" className="text-[10px] font-normal">
            Preferred
          </Badge>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="note">Note to pharmacist (optional)</Label>
        <Textarea id="note" rows={2} value={state.note} onChange={(e) => set({ note: e.target.value })} placeholder="e.g. Restarting after 9-month break" />
      </div>
    </>
  )
}

function StepSafety({ checks }: { checks: SafetyCheck[] }) {
  const { state, set } = useProto()
  const flagged = checks.filter((c) => c.severity !== "ok")
  const passed = checks.filter((c) => c.severity === "ok")
  return (
    <>
      <div className="relative space-y-3">
        <Note id="checks" className="-top-2.5 -left-2.5" side="left" />
        <Note id="stillness" className="-top-2.5 left-6" side="left" />
        {flagged.map((c) => {
          const acked = state.acks[c.id]
          const Icon = c.severity === "critical" ? OctagonAlert : TriangleAlert
          return (
            <div
              key={c.id}
              className={cn(
                "rounded-lg border p-3.5 transition-colors duration-150",
                acked ? "border-border bg-background" : c.severity === "critical" ? "border-critical/40 bg-critical-soft" : "border-caution/50 bg-caution-soft",
              )}
            >
              <div className="flex items-start gap-2.5">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={acked ? "ok" : "warn"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                    {acked ? <CircleCheck className="mt-0.5 size-4 text-ok" /> : <Icon className={cn("mt-0.5 size-4", c.severity === "critical" ? "text-critical" : "text-caution")} />}
                  </motion.span>
                </AnimatePresence>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold tracking-wide uppercase">{c.severity === "critical" ? "Critical" : "Caution"}</span>
                    <span className="text-[11px] text-muted-foreground">· {c.label}</span>
                  </div>
                  <div className="text-sm font-medium">{c.title}</div>
                  <p className="text-[13px] text-muted-foreground">{c.detail}</p>
                  {c.requiresAck && (
                    <div className="pt-2">
                      <div className="mb-1.5 text-xs font-medium">{acked ? "Acknowledged:" : "Acknowledge with a reason"}</div>
                      <ToggleGroup
                        type="single"
                        variant="outline"
                        size="sm"
                        value={acked ?? ""}
                        onValueChange={(v) => set({ acks: { ...state.acks, [c.id]: v } })}
                        className="flex flex-wrap justify-start gap-1.5 *:rounded-md! *:border! *:text-xs"
                      >
                        {ackReasons.map((r) => (
                          <ToggleGroupItem key={r} value={r} className="data-[state=on]:border-foreground! data-[state=on]:bg-foreground data-[state=on]:text-background">
                            {r}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <Accordion type="single" collapsible className="rounded-lg border px-3.5">
        <AccordionItem value="passed" className="border-0">
          <AccordionTrigger className="py-3 text-sm hover:no-underline">
            <span className="flex items-center gap-2">
              <CircleCheck className="size-4 text-ok" /> {passed.length} checks passed
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-2 text-[13px]">
              {passed.map((c) => (
                <li key={c.id}>
                  <span className="font-medium">{c.label}:</span> <span className="text-muted-foreground">{c.title}. {c.detail}</span>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <p className="text-xs text-muted-foreground">Checks re-run whenever the regimen changes. Patient-reported medications are included.</p>
    </>
  )
}

function StepReview() {
  const { state } = useProto()
  const qty = parseInt(state.supply)
  const ackList = Object.entries(state.acks)
  return (
    <>
      <div className="relative">
        <Note id="readback" className="-top-2.5 -left-2.5" side="left" />
        <SectionLabel>Read-back</SectionLabel>
        <p className="rounded-lg border-l-2 border-brand bg-brand-soft/50 py-3 pr-3 pl-4 text-[15px] leading-relaxed text-pretty">
          Send a new prescription for <strong>Sertraline {state.dose} tablet</strong>: take 1 tablet by mouth{" "}
          <strong>{state.frequency.toLowerCase()}</strong>. Dispense <strong className="tabular">{qty}</strong> tablets ({state.supply}) with{" "}
          <strong className="tabular">{state.refills}</strong> refill{state.refills === "1" ? "" : "s"}, to <strong>Northside Pharmacy #4521</strong>.
        </p>
      </div>
      <dl className="divide-y rounded-lg border text-[13px]">
        {[
          ["Indication", "Major depressive disorder"],
          ["Restart plan", state.plan === "previous" ? "Same as before" : state.plan === "lower" ? "Lower dose, then titrate" : "Manual"],
          ["Prescriber", "Dr. R. Okafor"],
          ...ackList.map(([k, v]) => [`Override: ${k}`, v]),
          ...(state.note ? [["Pharmacist note", state.note]] : []),
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-3 py-2">
            <dt className="text-muted-foreground capitalize">{k}</dt>
            <dd className="text-right font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <Separator />
      <p className="text-xs text-muted-foreground">Signing sends an electronic prescription. You'll have 8 seconds to undo before it goes out.</p>
    </>
  )
}
