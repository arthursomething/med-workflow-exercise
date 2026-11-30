import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"
import { toast } from "sonner"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Kbd } from "@/components/ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@/components/ui/command"
import { medications, type Medication } from "@/data"
import { useProto, type Filter } from "./store"
import { Note } from "./Note"
import { cn } from "@/lib/utils"
import { ChevronRight, Plus, ClipboardList, RotateCcw, Search, Ban, CircleCheck, Pill, Clock } from "lucide-react"

const ease = [0.2, 0, 0, 1] as const

const catalog = ["Sertraline", "Escitalopram", "Amlodipine", "Losartan", "Empagliflozin", "Metoprolol succinate", "Omeprazole", "Acetaminophen"]

export function useMeds(): Medication[] {
  const { state } = useProto()
  return useMemo(
    () =>
      medications.map((m) =>
        m.id === "sertraline" && state.restarted
          ? {
              ...m,
              status: "active" as const,
              strength: state.dose,
              sig: `1 tab by mouth ${state.frequency.toLowerCase()}`,
              started: "Restarted 30 Nov 2026",
              lastFill: state.sent ? "Sent 30 Nov 2026" : "Pending send",
              daysLeft: parseInt(state.supply),
            }
          : m,
      ),
    [state.restarted, state.dose, state.frequency, state.supply, state.sent],
  )
}

export function MedList() {
  const { state, set } = useProto()
  const meds = useMeds()
  const [q, setQ] = useState("")
  const [addOpen, setAddOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setAddOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const counts = {
    active: meds.filter((m) => m.status === "active").length,
    stopped: meds.filter((m) => m.status === "stopped").length,
    all: meds.length,
  }
  const rows = meds
    .filter((m) => state.filter === "all" || m.status === state.filter)
    .filter((m) => (m.name + m.indication).toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Medications</h2>
          <p className="text-sm text-muted-foreground">Reconciled 02 Nov 2026 by Dr. R. Okafor</p>
        </div>
        <div className="relative flex items-center gap-2">
          <Note id="intent" className="-top-3 -left-3" side="bottom" align="end" />
          <Button variant="outline" onClick={() => toast("Record patient-reported medication", { description: "Documentation-only flow: no pharmacy, no refills. Not built in this prototype." })}>
            <ClipboardList /> Record reported
          </Button>
          <Popover open={addOpen} onOpenChange={setAddOpen}>
            <PopoverTrigger asChild>
              <Button>
                <Plus /> Prescribe <Kbd className="ml-1 bg-primary-foreground/15 text-primary-foreground">⌘K</Kbd>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <Command>
                <CommandInput placeholder="Search medication to prescribe…" />
                <CommandList>
                  <CommandEmpty>No match in formulary.</CommandEmpty>
                  <CommandGroup heading="Previously taken">
                    <CommandItem
                      onSelect={() => {
                        setAddOpen(false)
                        set({ composer: true, step: 0, filter: "stopped" })
                      }}
                    >
                      <RotateCcw className="text-brand" /> Sertraline <CommandShortcut>restart</CommandShortcut>
                    </CommandItem>
                    <CommandItem disabled>
                      <Ban /> Ibuprofen <CommandShortcut>contraindicated</CommandShortcut>
                    </CommandItem>
                  </CommandGroup>
                  <CommandGroup heading="Formulary">
                    {catalog.slice(1).map((c) => (
                      <CommandItem
                        key={c}
                        onSelect={() => {
                          setAddOpen(false)
                          toast(`New prescription: ${c}`, { description: "Uses the same composer as Restart, minus the history step. Out of scope for this prototype." })
                        }}
                      >
                        <Pill /> {c}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Note id="lenses" className="-top-3 -left-3" />
          <Tabs value={state.filter} onValueChange={(v) => set({ filter: v as Filter, expanded: null })}>
            <TabsList>
              {(["active", "stopped", "all"] as const).map((f) => (
                <TabsTrigger key={f} value={f} className="gap-1.5 capitalize">
                  {f}
                  <motion.span
                    key={counts[f]}
                    initial={{ scale: 1.5, color: "var(--brand)" }}
                    animate={{ scale: 1, color: "var(--muted-foreground)" }}
                    transition={{ duration: 0.4, ease }}
                    className="font-mono text-[11px] tabular"
                  >
                    {counts[f]}
                  </motion.span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name or indication" className="pl-8" />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1.6fr)_auto] gap-4 border-b bg-muted/40 px-4 py-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase md:grid">
          <span className="pl-6">Medication</span>
          <span>Indication</span>
          <span>Supply / status</span>
          <span className="w-24 text-right">Action</span>
        </div>
        <LayoutGroup>
          <AnimatePresence initial={false} mode="popLayout">
            {rows.map((m) => (
              <Row key={m.id} m={m} />
            ))}
          </AnimatePresence>
        </LayoutGroup>
        {rows.length === 0 && <div className="px-4 py-10 text-center text-sm text-muted-foreground">No medications match.</div>}
      </div>
    </div>
  )
}

function Row({ m }: { m: Medication }) {
  const { state, set } = useProto()
  const open = state.expanded === m.id
  const isRestarted = m.id === "sertraline" && state.restarted
  const composing = state.composer && state.composerMed === m.id

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.16, ease: [0.3, 0, 0.8, 0.15] } }}
      transition={{ duration: 0.32, ease }}
      className="border-b last:border-b-0"
    >
      <motion.div
        initial={isRestarted ? { backgroundColor: "var(--brand-soft)" } : false}
        animate={{ backgroundColor: composing ? "var(--brand-soft)" : "rgba(0,0,0,0)" }}
        transition={{ duration: isRestarted ? 1.6 : 0.2, ease }}
        className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1.6fr)_auto]"
      >
        {m.id === "vitd" && <Note id="source" className="top-1 left-1" />}
        {m.id === "sertraline" && isRestarted && <Note id="landing" className="top-1 left-1" />}
        <div className="flex min-w-0 items-start gap-2">
          <button
            aria-expanded={open}
            aria-label={`${open ? "Collapse" : "Expand"} history for ${m.name}`}
            onClick={() => set({ expanded: open ? null : m.id })}
            className="mt-0.5 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <motion.span animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.2, ease }} className="block">
              <ChevronRight className="size-4" />
            </motion.span>
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className={cn("font-medium", m.status === "stopped" && "text-muted-foreground")}>
                {m.name} <span className="font-normal tabular">{m.strength}</span>
              </span>
              {m.source === "reported" ? (
                <Badge variant="outline" className="h-5 border-dashed text-[10px] font-normal">
                  Patient-reported
                </Badge>
              ) : (
                <Badge variant="secondary" className="h-5 text-[10px] font-normal">
                  Rx
                </Badge>
              )}
              {isRestarted && (
                <Badge className="h-5 bg-brand text-[10px] text-white">{state.sent ? "Restarted" : "Restarted · sending"}</Badge>
              )}
            </div>
            <div className="truncate text-[13px] text-muted-foreground">{m.sig}</div>
          </div>
        </div>
        <div className="hidden text-[13px] text-muted-foreground md:block">{m.indication}</div>

        <div className="col-span-2 pl-8 md:col-span-1 md:pl-0">
          {m.status === "stopped" && m.stopped ? (
            <div className="relative text-[13px]">
              {m.id === "sertraline" && <Note id="restart-entry" className="-top-2 -left-6" />}
              <div className="tabular">Stopped {m.stopped.date}</div>
              <div className="truncate text-muted-foreground">{m.stopped.reason}</div>
            </div>
          ) : m.daysLeft !== undefined ? (
            <Supply m={m} />
          ) : (
            <div className="text-[13px] text-muted-foreground">{m.started}</div>
          )}
        </div>

        <div className="col-start-2 row-start-1 flex w-24 justify-end md:col-start-auto md:row-start-auto">
          {m.status === "stopped" &&
            (m.restartable ? (
              <Button
                size="sm"
                variant={composing ? "secondary" : "outline"}
                onClick={() => set({ composer: true, composerMed: "sertraline", step: 0, expanded: null })}
                disabled={m.id !== "sertraline"}
                title={m.id !== "sertraline" ? "Only Sertraline is wired in this prototype" : undefined}
              >
                <RotateCcw /> Restart
              </Button>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Ban className="size-3.5" /> Not restartable
                  </span>
                </TooltipTrigger>
                <TooltipContent>Stopped as contraindicated. Prescribing it again needs an explicit override.</TooltipContent>
              </Tooltip>
            ))}
        </div>
      </motion.div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="hist"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1, transition: { height: { duration: 0.2, ease }, opacity: { duration: 0.2, delay: 0.06 } } }}
            exit={{ height: 0, opacity: 0, transition: { duration: 0.16, ease: [0.3, 0, 0.8, 0.15] } }}
            className="overflow-hidden"
          >
            <History m={m} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function Supply({ m }: { m: Medication }) {
  const { set } = useProto()
  const days = m.daysLeft ?? 0
  const low = days < 7
  return (
    <div className="relative flex items-center gap-3">
      {m.id === "metformin" && <Note id="supply" className="-top-3 -left-3" />}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between text-[13px]">
          <span className={cn("tabular", low && "font-medium text-foreground")}>
            {low && <Clock className="mr-1 inline size-3.5 -translate-y-px text-caution" />}
            {days} days left
          </span>
          <span className="truncate pl-2 text-[11px] text-muted-foreground tabular">{m.lastFill}</span>
        </div>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-muted">
          <motion.div
            className={cn("h-full rounded-full", low ? "bg-caution" : "bg-brand/60")}
            initial={false}
            animate={{ width: `${Math.min(100, (days / 90) * 100)}%` }}
            transition={{ duration: 0.4, ease }}
          />
        </div>
      </div>
      {low && (
        <Button
          size="xs"
          variant="ghost"
          className="text-brand"
          onClick={() => {
            set({})
            toast("Renew Metformin ER 500 mg", { description: "Renew opens the composer at the Review step with last regimen prefilled. Not wired here." })
          }}
        >
          Renew
        </Button>
      )}
    </div>
  )
}

function History({ m }: { m: Medication }) {
  return (
    <div className="relative grid gap-4 bg-muted/30 px-4 pt-2 pb-4 pl-11 md:grid-cols-2">
      {m.id === "sertraline" && <Note id="history" className="top-1 left-3" />}
      {m.stopped && (
        <div className="rounded-lg border bg-background p-3 text-[13px]">
          <div className="mb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Why it was stopped</div>
          <div className="font-medium">{m.stopped.reason}</div>
          <div className="text-muted-foreground">
            {m.stopped.date} · {m.stopped.by}
          </div>
          {m.stopped.note && <p className="mt-2 text-muted-foreground">{m.stopped.note}</p>}
        </div>
      )}
      <div>
        <div className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Fill history</div>
        {m.fills.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">No pharmacy fills on record (patient-reported).</p>
        ) : (
          <ol className="relative space-y-2 border-l pl-4">
            {m.fills.map((f, i) => (
              <li key={i} className="relative text-[13px]">
                <span className="absolute top-1.5 -left-[21px] size-2 rounded-full border-2 border-background bg-brand" />
                <span className="tabular">{f.date}</span> · {f.qty}
                <div className="text-muted-foreground">
                  {f.pharmacy} · {f.prescriber}
                </div>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
          <CircleCheck className="size-3 text-ok" /> Started {m.started}
        </div>
      </div>
    </div>
  )
}
