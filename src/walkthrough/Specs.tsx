import { useState } from "react"
import { motion } from "motion/react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Play, OctagonAlert, TriangleAlert, CircleCheck, Info } from "lucide-react"

const tokens = [
  { name: "fast", ms: 120, ease: [0.2, 0, 0, 1], css: "ease-standard", use: "Icon crossfades, toggles, hover, check → resolved" },
  { name: "base", ms: 200, ease: [0.2, 0, 0, 1], css: "ease-standard", use: "Step transitions, row expand, chevrons" },
  { name: "slow · enter", ms: 320, ease: [0.05, 0.7, 0.1, 1], css: "ease-enter", use: "Composer docking, list reflow, row relocation" },
  { name: "exit", ms: 160, ease: [0.3, 0, 0.8, 0.15], css: "ease-exit", use: "Anything leaving: always faster than it entered" },
] as const

function Demo({ ms, ease, run }: { ms: number; ease: readonly number[]; run: number }) {
  return (
    <div className="relative h-6 w-full rounded-full bg-muted">
      <motion.div
        key={run}
        className="absolute top-1 left-1 size-4 rounded-full bg-note-motion"
        initial={{ left: "4px" }}
        animate={{ left: run ? "calc(100% - 20px)" : "4px" }}
        transition={{ duration: ms / 1000, ease: ease as [number, number, number, number] }}
      />
    </div>
  )
}

const choreo = [
  { el: "Composer panel", from: 0, dur: 320, label: "x 24→0 · opacity · enter" },
  { el: "Medication list", from: 0, dur: 320, label: "layout reflow · standard" },
  { el: "Composing row tint", from: 0, dur: 200, label: "bg → brand-soft" },
  { el: "Step content", from: 120, dur: 200, label: "x 8→0 · opacity" },
  { el: "Stepper progress", from: 120, dur: 320, label: "width · standard" },
]

const inventory = [
  ["Patient banner", "Avatar, Badge, HoverCard", "Sticky; severe allergy uses critical token + octagon icon"],
  ["List lenses", "Tabs, Input", "Counts in triggers; count bumps on change"],
  ["Medication rows", "Table pattern + motion layout", "Grid rows so they can relocate between lenses"],
  ["Prescribe search", "Popover + Command", "⌘K; groups “Previously taken” above formulary"],
  ["Not restartable", "Tooltip", "Explains why instead of a disabled button"],
  ["Composer", "Card-like aside, Separator, ScrollArea", "Docked, non-modal; Sheet/Dialog rejected"],
  ["Restart plan", "RadioGroup + Label cards", "Whole card is the hit target (Fitts)"],
  ["Regimen", "Select, Input, Textarea, Label", "“was …” diff marker on changed fields"],
  ["Safety", "ToggleGroup, Accordion, Badge", "Structured reasons; passed checks collapsed"],
  ["Sign", "Button, Kbd, Sonner", "⌘↵; 8s undo toast with countdown"],
  ["Presentation layer", "Switch, Popover, Badge", "Annotation pins + guided tour. Not part of the product"],
]

export function Specs() {
  const [run, setRun] = useState(0)
  return (
    <div className="mx-auto max-w-4xl space-y-20 pb-24">
      <section className="space-y-3 pt-4">
        <div className="font-mono text-xs text-note-motion">Motion & non-verbal language</div>
        <h1 className="text-4xl font-semibold tracking-tight text-balance">In a clinical tool, motion explains cause and effect. It isn't decoration.</h1>
        <p className="max-w-[62ch] text-lg leading-relaxed text-muted-foreground text-pretty">
          Every animation in the prototype answers “what just happened, and where did it go?” Anything that doesn't answer that question was cut.
        </p>
      </section>

      <section className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2">
        {[
          ["Show cause and effect", "When state changes, things move to where they now live. A restarted medication moves into Active; it doesn't just appear there."],
          ["Stillness signals seriousness", "Safety alerts never bounce, pulse or shake. Seriousness comes from placement, icon and wording."],
          ["Fast and interruptible", "Nothing longer than 320ms blocks input. Exits are quicker than entrances. Users never wait on an animation."],
          ["Honor reduced motion", "prefers-reduced-motion collapses every duration to ~0. The order of information carries the meaning, not the movement."],
        ].map(([t, d]) => (
          <div key={t} className="bg-card p-5">
            <div className="font-medium">{t}</div>
            <div className="mt-1 text-[14px] leading-relaxed text-muted-foreground">{d}</div>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Motion tokens</h2>
            <p className="text-sm text-muted-foreground">Defined as CSS variables, mirrored in Motion transitions.</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setRun((r) => (r ? 0 : 1))}>
            <Play /> {run ? "Reset" : "Play all"}
          </Button>
        </div>
        <div className="divide-y rounded-xl border">
          {tokens.map((t) => (
            <div key={t.name} className="grid items-center gap-3 px-4 py-3 sm:grid-cols-[150px_minmax(0,1fr)_minmax(0,1.2fr)]">
              <div>
                <div className="font-mono text-sm">{t.name}</div>
                <div className="font-mono text-[11px] text-muted-foreground">
                  {t.ms}ms · {t.css}
                </div>
              </div>
              <Demo ms={t.ms} ease={t.ease} run={run} />
              <div className="text-[13px] text-muted-foreground">{t.use}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Choreography: opening the composer</h2>
        <p className="mb-5 text-sm text-muted-foreground">Panel and list move as one gesture; content follows once the container has landed.</p>
        <div className="space-y-2 rounded-xl border p-4">
          <div className="ml-[160px] flex justify-between font-mono text-[10px] text-muted-foreground">
            {[0, 110, 220, 330, 440].map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          {choreo.map((c) => (
            <div key={c.el} className="grid grid-cols-[150px_minmax(0,1fr)] items-center gap-2.5">
              <div className="truncate text-[13px]">{c.el}</div>
              <div className="relative h-7 rounded bg-muted/50">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: c.from / 1000, ease: [0.2, 0, 0, 1] }}
                  className="absolute inset-y-1 origin-left rounded bg-note-motion/80 px-2 font-mono text-[10px] leading-5 text-white"
                  style={{ left: `${(c.from / 440) * 100}%`, width: `${(c.dur / 440) * 100}%` }}
                >
                  <span className="hidden truncate md:block">{c.label}</span>
                </motion.div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Non-verbal language</h2>
        <p className="mb-5 text-sm text-muted-foreground">Color, shape and type each carry one job. Every signal also has a text equivalent.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2 rounded-xl border p-4">
            <div className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Severity is shape + color + word</div>
            {[
              [OctagonAlert, "text-critical", "bg-critical-soft", "Critical", "Blocks signing"],
              [TriangleAlert, "text-caution", "bg-caution-soft", "Caution", "Needs a reason"],
              [CircleCheck, "text-ok", "bg-ok-soft", "Resolved / passed", "Collapsed by default"],
              [Info, "text-brand", "bg-brand-soft", "System / action", "The one accent color"],
            ].map(([I, c, bg, t, d]) => {
              const Icon = I as typeof Info
              return (
                <div key={t as string} className={`flex items-center gap-3 rounded-lg px-3 py-2 ${bg}`}>
                  <Icon className={`size-4 ${c}`} />
                  <span className="text-sm font-medium">{t as string}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{d as string}</span>
                </div>
              )
            })}
          </div>
          <div className="space-y-3 rounded-xl border p-4">
            <div className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Type does quiet work</div>
            <div className="flex items-baseline justify-between border-b pb-2">
              <span className="text-sm">Tabular numerals for doses & dates</span>
              <span className="font-medium tabular">12.5 mg · 02 Nov</span>
            </div>
            <div className="flex items-baseline justify-between border-b pb-2">
              <span className="text-sm">Mono for codes & diffs</span>
              <span className="rounded bg-caution-soft px-1.5 font-mono text-[11px]">was 50 mg</span>
            </div>
            <div className="flex items-baseline justify-between border-b pb-2">
              <span className="text-sm">Muted = past / stopped</span>
              <span className="text-sm text-muted-foreground">Amlodipine 5 mg</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm">Dashed = unverified source</span>
              <Badge variant="outline" className="border-dashed text-[10px] font-normal">
                Patient-reported
              </Badge>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight">Component inventory</h2>
        <p className="mb-5 text-sm text-muted-foreground">Everything is built from shadcn/ui (Radix) primitives. Customization happens through tokens, not forks.</p>
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead>Element</TableHead>
                <TableHead>shadcn/ui</TableHead>
                <TableHead>Decision</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map(([e, c, d]) => (
                <TableRow key={e}>
                  <TableCell className="align-top font-medium">{e}</TableCell>
                  <TableCell className="align-top font-mono text-[12px] whitespace-normal text-note-component">{c}</TableCell>
                  <TableCell className="align-top text-[13px] whitespace-normal text-muted-foreground">{d}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  )
}
