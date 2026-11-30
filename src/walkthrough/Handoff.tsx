import { useState, type ReactNode } from "react"
import { motion } from "motion/react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Kbd } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import {
  OctagonAlert,
  TriangleAlert,
  CircleCheck,
  Check,
  Clock,
  RotateCcw,
  Plus,
  ArrowRight,
  Copy,
  Ban,
  ChevronRight,
} from "lucide-react"

/* ────────────────────────────────────────────────────────────────────────── */
/* Data                                                                       */
/* ────────────────────────────────────────────────────────────────────────── */

const colorTokens = [
  { group: "Surface", items: [
    ["--background", "oklch(1 0 0)", "Page, cards, composer"],
    ["--foreground", "oklch(0.145 0 0)", "Primary text, primary button"],
    ["--muted", "oklch(0.97 0 0)", "Table header, chips, tracks"],
    ["--muted-foreground", "oklch(0.556 0 0)", "Secondary text, sigs, metadata"],
    ["--border", "oklch(0.922 0 0)", "Dividers, outlines, inputs"],
  ] },
  { group: "Brand", items: [
    ["--brand", "oklch(0.52 0.11 195)", "The one accent: actions, progress, links"],
    ["--brand-soft", "oklch(0.96 0.025 195)", "Selected / composing / restarted tint"],
  ] },
  { group: "Severity (semantic, never decorative)", items: [
    ["--critical", "oklch(0.56 0.2 27)", "Severe allergy, blocking checks"],
    ["--critical-soft", "oklch(0.97 0.025 27)", "Critical surface"],
    ["--caution", "oklch(0.72 0.15 70)", "Needs a reason, low supply, diffs"],
    ["--caution-soft", "oklch(0.97 0.04 85)", "Caution surface, diff marker"],
    ["--ok", "oklch(0.58 0.12 155)", "Passed / acknowledged"],
    ["--ok-soft", "oklch(0.965 0.03 155)", "Resolved surface"],
  ] },
] as const

const typeScale = [
  ["display", "48 / 1.08", "600", "-0.025em", "Walkthrough hero only"],
  ["h1", "36 / 1.1", "600", "-0.025em", "Page titles"],
  ["h2", "30 / 1.2", "600", "-0.025em", "Section titles"],
  ["h3 · panel title", "18 / 1.4", "600", "-0.015em", "Composer title, card titles"],
  ["body-lg · read-back", "15 / 1.65", "400 / 700", "0", "Read-back sentence, annotation titles"],
  ["body", "14 / 1.5", "400 / 500", "0", "Medication name, form labels"],
  ["body-sm", "13 / 1.5", "400", "0", "Sig, reasons, check detail"],
  ["caption", "12 / 1.4", "400 / 500", "0", "Badges, helper text"],
  ["eyebrow", "11 / 1.4", "500", "0.025em · UPPERCASE", "Section labels, column headers"],
  ["mono", "10–11 / 1.5", "400–600", "0", "Counts, diffs, pin numbers, specs"],
] as const

const motionTokens = [
  { name: "fast", ms: 120, ease: [0.2, 0, 0, 1], css: "--ease-standard", use: "Icon crossfades, toggles, hover, check → resolved" },
  { name: "base", ms: 200, ease: [0.2, 0, 0, 1], css: "--ease-standard", use: "Step transitions, row expand, chevrons" },
  { name: "slow · enter", ms: 320, ease: [0.05, 0.7, 0.1, 1], css: "--ease-enter", use: "Composer docking, list reflow, row relocation" },
  { name: "exit", ms: 160, ease: [0.3, 0, 0.8, 0.15], css: "--ease-exit", use: "Anything leaving: always faster than it entered" },
] as const

const choreo = [
  { el: "Composer panel", from: 0, dur: 320, label: "x 24→0 · opacity · enter" },
  { el: "Medication list", from: 0, dur: 320, label: "layout reflow · standard" },
  { el: "Composing row tint", from: 0, dur: 200, label: "bg → brand-soft" },
  { el: "Step content", from: 120, dur: 200, label: "x 8→0 · opacity" },
  { el: "Stepper progress", from: 120, dur: 320, label: "width · standard" },
]

/* ────────────────────────────────────────────────────────────────────────── */
/* Component spec model                                                       */
/* ────────────────────────────────────────────────────────────────────────── */

interface Spec {
  id: string
  name: string
  base: string[]
  summary: string
  preview: ReactNode
  props: [string, string, string?][]
  anatomy?: [string, string][]
  states: [string, string][]
  behavior: string[]
  a11y: string[]
}

function useSpecs(): Spec[] {
  return [
    {
      id: "allergy-chip",
      name: "Allergy chip",
      base: ["HoverCard", "button"],
      summary: "Always-visible allergy in the sticky patient banner. Severity is carried by icon, weight and label, not color alone.",
      preview: (
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-md border border-critical/30 bg-critical-soft px-2 py-0.5 text-xs font-semibold text-critical">
            <OctagonAlert className="size-3.5" /> Sulfonamides
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-caution/40 bg-caution-soft px-2 py-0.5 text-xs font-medium">
            <TriangleAlert className="size-3.5 text-caution" /> Penicillin
          </span>
        </div>
      ),
      props: [
        ["severity", `"severe" | "moderate"`, "Drives icon, weight, surface"],
        ["agent", "string", "Display name of the allergen"],
        ["reaction", "string", "Shown in HoverCard"],
        ["HoverCard.openDelay", "150", "ms"],
        ["HoverCardContent.className", `"w-60"`, "240px"],
      ],
      anatomy: [
        ["Container", "radius 6 (rounded-md) · padding 2 / 8 · border 1px · gap 4"],
        ["Icon", "14px · OctagonAlert (severe) / TriangleAlert (moderate)"],
        ["Label", "caption 12 · 600 severe / 500 moderate"],
      ],
      states: [
        ["Severe", "critical text + critical-soft surface + critical/30 border"],
        ["Moderate", "foreground text + caution-soft surface + caution/40 border"],
        ["Hover / focus", "Opens HoverCard with reaction + severity"],
      ],
      behavior: ["Lives in the sticky banner (top 0, z 20, background/95 + backdrop-blur).", "Severe chips always sort first."],
      a11y: ["Renders as <button> so HoverCard opens on keyboard focus.", "Appends sr-only “, severe/moderate”."],
    },
    {
      id: "lens-tabs",
      name: "List lenses",
      base: ["Tabs", "TabsList", "TabsTrigger"],
      summary: "One medication list filtered three ways. Counts sit inside each trigger so nothing is hidden and unaccounted for.",
      preview: (
        <Tabs defaultValue="active">
          <TabsList>
            {[
              ["active", 5],
              ["stopped", 3],
              ["all", 8],
            ].map(([v, c]) => (
              <TabsTrigger key={v} value={v as string} className="gap-1.5 capitalize">
                {v} <span className="font-mono text-[11px] text-muted-foreground tabular">{c}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ),
      props: [
        ["value", `"active" | "stopped" | "all"`, "Controlled from prototype state"],
        ["onValueChange", "(v) => set({ filter: v, expanded: null })", "Collapses any open row"],
        ["TabsList.variant", `"default"`],
        ["count", "number", "mono 11 · tabular-nums"],
      ],
      states: [
        ["Default / active", "shadcn Tabs defaults"],
        ["Count changed", "Count scales 1.5 → 1 and tints brand → muted over 400ms"],
      ],
      behavior: ["Defaults to Active.", "Search input filters inside the current lens (name + indication)."],
      a11y: ["Radix Tabs: arrow keys move between lenses.", "Count is part of the accessible name (“Active 5”)."],
    },
    {
      id: "prescribe",
      name: "Prescribe / Record actions",
      base: ["Button", "Popover", "Command", "Kbd"],
      summary: "Intent is chosen up front. Prescribe creates an order. Record documents what the patient already takes.",
      preview: (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline">Record reported</Button>
          <Button>
            <Plus /> Prescribe <Kbd className="ml-1 bg-primary-foreground/15 text-primary-foreground">⌘K</Kbd>
          </Button>
        </div>
      ),
      props: [
        ["Record · Button.variant", `"outline"`, "Secondary intent"],
        ["Prescribe · Button.variant", `"default"`, "Primary intent"],
        ["PopoverContent.align", `"end"`, "w-80 (320px) · p-0"],
        ["CommandGroup[0]", `"Previously taken"`, "Restartable first, contraindicated disabled"],
        ["CommandGroup[1]", `"Formulary"`],
      ],
      states: [
        ["Contraindicated item", "CommandItem disabled + Ban icon + shortcut label “contraindicated”"],
        ["Restartable item", "RotateCcw icon in brand · selecting opens the composer"],
      ],
      behavior: ["⌘K / Ctrl+K toggles the search from anywhere on the page.", "Choosing a restartable item routes to the Restart composer, not a blank form."],
      a11y: ["cmdk provides combobox semantics and arrow-key navigation.", "Shortcut is shown visually and in the Kbd element."],
    },
    {
      id: "med-row",
      name: "Medication row",
      base: ["Table pattern (grid)", "Badge", "Button", "Tooltip", "motion layout"],
      summary: "A grid row (not <tr>) so it can relocate between lenses with a layout animation.",
      preview: (
        <div className="w-full overflow-hidden rounded-lg border bg-card">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b px-4 py-3">
            <div className="flex items-start gap-2">
              <ChevronRight className="mt-0.5 size-4 text-muted-foreground" />
              <div>
                <div className="flex items-center gap-2 font-medium">
                  Sertraline <span className="font-normal tabular">50 mg</span>
                  <Badge variant="secondary" className="h-5 text-[10px] font-normal">Rx</Badge>
                </div>
                <div className="text-[13px] text-muted-foreground">Stopped 12 Mar 2026 · Patient preference</div>
              </div>
            </div>
            <Button size="sm" variant="outline">
              <RotateCcw /> Restart
            </Button>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 bg-brand-soft px-4 py-3">
            <div className="flex items-center gap-2 font-medium">
              Sertraline <span className="font-normal tabular">25 mg</span>
              <Badge className="h-5 bg-brand text-[10px] text-white">Restarted</Badge>
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Ban className="size-3.5" /> Not restartable
            </span>
          </div>
        </div>
      ),
      props: [
        ["status", `"active" | "stopped" | "on-hold"`],
        ["source", `"prescribed" | "reported"`, "Rx = Badge secondary · Patient-reported = Badge outline dashed"],
        ["restartable", "boolean", "false → text + Tooltip instead of a button"],
        ["Restart · Button", `size="sm" variant="outline"`, `variant="secondary" while composing`],
        ["grid-template-columns", "2.2fr 1.2fr 1.6fr auto", "Medication · Indication · Supply/status · Action"],
      ],
      anatomy: [
        ["Row", "padding 12 / 16 · column gap 16 · border-bottom 1px"],
        ["Expand toggle", "16px chevron · rotates 0 → 90° · 200ms"],
        ["Name", "body 14 / 500 + strength tabular 400"],
        ["Sig", "body-sm 13 · muted · truncate"],
        ["Badges", "height 20 · caption 10"],
      ],
      states: [
        ["Active", "Default"],
        ["Stopped", "Name muted; shows stop date + reason in status column"],
        ["Composing", "Row surface brand-soft (200ms)"],
        ["Just restarted", "brand-soft → transparent over 1600ms after relocating"],
        ["Expanded", "History panel opens below (height auto, 200ms)"],
      ],
      behavior: ["Stop reason is always shown before the Restart action.", "Below md, indication column hides and status wraps under the name."],
      a11y: ["Expand button has aria-expanded and “Expand history for {name}”.", "Not restartable reason is reachable via Tooltip on focus."],
    },
    {
      id: "supply",
      name: "Supply indicator",
      base: ["Progress pattern", "Button"],
      summary: "Turns fill history into an estimate the clinician can act on, with Renew placed next to the warning.",
      preview: (
        <div className="w-full max-w-xs space-y-4">
          {[
            [63, false],
            [4, true],
          ].map(([d, low]) => (
            <div key={d as number} className="flex items-center gap-3">
              <div className="flex-1">
                <div className={cn("text-[13px] tabular", low && "font-medium")}>
                  {low && <Clock className="mr-1 inline size-3.5 -translate-y-px text-caution" />}
                  {d} days left
                </div>
                <div className="mt-1 h-1 rounded-full bg-muted">
                  <div className={cn("h-full rounded-full", low ? "bg-caution" : "bg-brand/60")} style={{ width: `${((d as number) / 90) * 100}%` }} />
                </div>
              </div>
              {low && (
                <Button size="xs" variant="ghost" className="text-brand">
                  Renew
                </Button>
              )}
            </div>
          ))}
        </div>
      ),
      props: [
        ["daysLeft", "number", "Derived from last fill + quantity + sig"],
        ["threshold", "< 7 days", "Switches to low state"],
        ["scale max", "90 days", "Track width = daysLeft / 90"],
        ["Renew · Button", `size="xs" variant="ghost"`, "text-brand"],
      ],
      anatomy: [["Track", "height 4 · radius full · muted"], ["Fill", "brand/60 normal · caution low · width animates 400ms"]],
      states: [
        ["Normal", "brand/60 fill, regular weight"],
        ["Low (< 7 days)", "caution fill + Clock icon + 500 weight + Renew action"],
        ["No fill data", "Shows start date text instead (patient-reported)"],
      ],
      behavior: ["Renew opens the composer at Review with the last regimen prefilled (not wired in prototype)."],
      a11y: ["Text states the number of days, so the bar is supplementary."],
    },
    {
      id: "composer",
      name: "Restart composer",
      base: ["aside (Card pattern)", "Button", "Separator", "AnimatePresence"],
      summary: "Docked, non-modal panel. The list reflows beside it so the chart stays visible while the order is composed.",
      preview: (
        <div className="w-full max-w-[300px] overflow-hidden rounded-xl border bg-card shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.18)]">
          <div className="border-b px-4 py-3">
            <div className="text-[11px] font-medium tracking-wide text-brand uppercase">Restart medication</div>
            <div className="font-semibold">Sertraline 50 mg</div>
          </div>
          <div className="h-16 border-b bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_6px,transparent_6px,transparent_12px)]" />
          <div className="flex justify-end bg-muted/30 px-4 py-2.5">
            <Button size="sm">Continue</Button>
          </div>
        </div>
      ),
      props: [
        ["width", "440px (lg+) · 100% below", "Stacks under the list below lg"],
        ["position", "sticky · top 80px", "lg+"],
        ["height", "min 560 · max calc(100vh − 176px)", "Body scrolls, header/footer fixed"],
        ["radius / border", "14 (rounded-xl) · 1px border"],
        ["elevation", "shadow-panel", "See Elevation tokens"],
        ["Close · Button", `size="icon-sm" variant="ghost"`, "aria-label “Close composer (Esc)”"],
      ],
      anatomy: [
        ["Header", "padding 16 / 20 / 12 · eyebrow 11 brand + title 18/600"],
        ["Stepper", "padding 10 / 20 · 2px progress bar on bottom edge"],
        ["Body", "padding 20 · vertical gap 20 · scrolls"],
        ["Footer", "padding 12 / 20 · muted/30 surface · check summary + actions"],
      ],
      states: [
        ["Enter", "x 24 → 0, opacity 0 → 1 · 320ms ease-enter"],
        ["Exit", "x 0 → 24, opacity → 0 · 200ms ease-exit"],
        ["Draft kept", "State survives switching tabs (lives in app store)"],
      ],
      behavior: [
        "Considered Sheet and Dialog; rejected because both hide the chart the decision depends on.",
        "Esc closes (unless a popover/select is open). Cancel on step 1, Back afterwards.",
      ],
      a11y: ["<aside aria-label=“Restart medication”>.", "Focus should return to the row's Restart button on close (to implement)."],
    },
    {
      id: "stepper",
      name: "Stepper",
      base: ["button group", "motion width"],
      summary: "Four stages that set expectations without locking the clinician in. Completed steps stay clickable.",
      preview: <StepperPreview />,
      props: [
        ["steps", `["Context","Regimen","Safety","Review"]`],
        ["current", "0–3"],
        ["reachable(i)", "i ≤ current, or next, or Review when no pending acks"],
        ["indicator", "18px circle · mono 10"],
      ],
      states: [
        ["Upcoming", "1px border · muted text"],
        ["Current", "foreground border · 600 label · aria-current=step"],
        ["Done", "brand fill + Check icon · color transition 200ms"],
        ["Blocked", "opacity 40 · disabled (e.g. Review while acks pending)"],
      ],
      behavior: ["Progress bar width = (current + 1) / 4, animates 320ms ease-standard."],
      a11y: ["Rendered as <ol> of buttons; current step exposes aria-current."],
    },
    {
      id: "plan-option",
      name: "Restart plan option",
      base: ["RadioGroup", "RadioGroupItem", "Label"],
      summary: "Whole card is the hit target. Picking a plan sets the dose; editing a field afterwards switches it to Manual.",
      preview: <PlanPreview />,
      props: [
        ["value", `"previous" | "lower" | "manual"`],
        ["previous", "dose = 50 mg"],
        ["lower", "dose = 25 mg"],
        ["Label.className", "flex gap-12 p-12 radius 10 border"],
      ],
      states: [
        ["Default", "border · hover muted/50"],
        ["Selected", "border brand · brand-soft/60 surface"],
      ],
      behavior: ["Default plan is an open clinical question (see Walkthrough 01)."],
      a11y: ["Native radio semantics via Radix; arrow keys move selection.", "Label htmlFor ties text to the radio."],
    },
    {
      id: "diff-field",
      name: "Regimen field + diff marker",
      base: ["Label", "Select", "Input", "Textarea"],
      summary: "Every field is prefilled from the last regimen. A changed field shows what it was.",
      preview: <DiffPreview />,
      props: [
        ["Select.value", "string", "dose · frequency · supply"],
        ["SelectTrigger.className", `"w-full" + changed ? "border-caution/60"`],
        ["Input (refills)", `type="number" min=0 max=5`, "tabular-nums"],
        ["diff marker", `"was {previous}"`, "mono 10 · caution-soft · px 6 · radius 4"],
      ],
      states: [
        ["Unchanged", "Default field, no marker"],
        ["Changed", "caution/60 border + marker fades in (opacity, y 2 → 0, 160ms)"],
      ],
      behavior: ["Route & form and Pharmacy are read-only rows in this flow (preferred pharmacy)."],
      a11y: ["Marker text is real text, read after the label.", "Every control has a stable id and a visible Label."],
    },
    {
      id: "check-card",
      name: "Safety check card",
      base: ["Alert pattern", "ToggleGroup", "Accordion"],
      summary: "Only cautions and criticals ask for anything. Passed checks collapse into one Accordion row.",
      preview: <CheckPreview />,
      props: [
        ["severity", `"critical" | "caution" | "ok"`],
        ["requiresAck", "boolean", "Blocks Continue/Sign until a reason is chosen"],
        ["ToggleGroup", `type="single" variant="outline" size="sm"`],
        ["reasons", "Benefit outweighs risk · Will monitor for bleeding · Discussed with patient · Previously tolerated"],
        ["Passed · Accordion", `type="single" collapsible`],
      ],
      anatomy: [
        ["Card", "padding 14 · radius 10 · border 1px"],
        ["Icon", "16px · OctagonAlert / TriangleAlert / CircleCheck"],
        ["Header", "eyebrow 11/600 severity + label muted"],
        ["Title / detail", "14/500 · 13 muted"],
      ],
      states: [
        ["Caution, unacknowledged", "caution-soft surface · caution/50 border"],
        ["Critical", "critical-soft surface · critical/40 border · cannot be acknowledged here"],
        ["Acknowledged", "background surface · icon crossfades to CircleCheck ok (120ms)"],
      ],
      behavior: ["No looping or attention motion on alerts. Stillness signals seriousness.", "Checks re-run when dose/frequency change; patient-reported meds included."],
      a11y: ["Severity spelled out as text, not color only.", "ToggleGroup items are buttons with aria-pressed."],
    },
    {
      id: "footer",
      name: "Composer footer",
      base: ["Badge", "Button", "Kbd"],
      summary: "Always shows the check summary and the single primary action for the current step.",
      preview: (
        <div className="w-full max-w-sm space-y-2.5 rounded-lg border bg-muted/30 p-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">Checks</span>
            <Badge variant="outline" className="gap-1 border-caution/50 bg-caution-soft font-normal">
              <TriangleAlert className="text-caution" /> Interactions
            </Badge>
            <Badge variant="outline" className="gap-1 font-normal">
              <CircleCheck className="text-ok" /> 3 passed
            </Badge>
          </div>
          <div className="flex justify-between">
            <Button size="sm" variant="ghost">Back</Button>
            <Button disabled>
              Acknowledge 1 to continue <ArrowRight />
            </Button>
          </div>
        </div>
      ),
      props: [
        ["Back · Button", `variant="ghost" size="sm"`, `Label "Cancel" on step 1`],
        ["Primary · Button", `variant="default"`, "Steps 1–3: “Continue to {next}”"],
        ["Primary on Review", `bg-brand text-white`, "“Sign & send” + Send icon"],
        ["Kbd", "⌘↵", "Mirrors the primary action"],
      ],
      states: [
        ["Blocked", "disabled · label “Acknowledge N to continue”"],
        ["Ready", "enabled · “Continue to …” / “Sign & send”"],
      ],
      behavior: ["⌘↵ / Ctrl+↵ triggers the primary action from anywhere in the composer."],
      a11y: ["Disabled reason is in the button label, not only in color."],
    },
    {
      id: "readback",
      name: "Read-back",
      base: ["p", "dl"],
      summary: "The order rendered as one sentence before signing. Sentences expose errors that tables hide.",
      preview: (
        <p className="max-w-sm rounded-lg border-l-2 border-brand bg-brand-soft/50 py-3 pr-3 pl-4 text-[15px] leading-relaxed">
          Send a new prescription for <strong>Sertraline 25 mg tablet</strong>: take 1 tablet by mouth <strong>once daily</strong>. Dispense{" "}
          <strong className="tabular">30</strong> tablets with <strong className="tabular">2</strong> refills, to <strong>Northside Pharmacy #4521</strong>.
        </p>
      ),
      props: [
        ["template", "Send a new prescription for {drug} {dose} {form}: take 1 {form} by mouth {frequency}. Dispense {qty} … to {pharmacy}."],
        ["emphasis", "<strong> on every variable value", "Fixed words stay regular"],
        ["surface", "brand-soft/50 · left border 2px brand · padding 12/12/16"],
        ["detail list", "Indication · Restart plan · Prescriber · Overrides · Pharmacist note"],
      ],
      states: [["Default", "Single state; recomputes from composer state"]],
      behavior: ["Pluralizes “refill(s)”. Frequency lower-cased into the sentence."],
      a11y: ["Plain paragraph reads naturally for screen readers."],
    },
    {
      id: "undo-toast",
      name: "Sign + undo toast",
      base: ["Sonner (toast)", "Progress pattern"],
      summary: "After signing, the order waits 8 seconds before transmission. Undo returns it to draft.",
      preview: (
        <div className="space-y-2">
          <div className="w-full max-w-80 rounded-lg border bg-popover p-3 text-sm shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium">Sertraline 25 mg signed</div>
                <div className="text-[13px] text-muted-foreground">Sending to Northside Pharmacy #4521 in 8s.</div>
              </div>
              <Button size="xs">Undo</Button>
            </div>
            <div className="mt-2 h-1 rounded-full bg-muted">
              <div className="h-full w-2/3 rounded-full bg-brand" />
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={() => toast("Sertraline 25 mg signed", { description: "Sending in 8s.", action: { label: "Undo", onClick: () => {} } })}>
            Fire a sample toast
          </Button>
        </div>
      ),
      props: [
        ["Toaster.position", `"bottom-left"`, "Away from the composer's primary action"],
        ["toast.duration", "8000", "ms"],
        ["toast.action", `{ label: "Undo" }`, "Restores draft at Review step"],
        ["countdown", "width 100% → 0 · linear 8s", "height 4 · brand"],
        ["success", "toast.success(…, { id })", "Replaces the pending toast after transmission"],
      ],
      states: [
        ["Pending", "Row badge “Restarted · sending”"],
        ["Sent", "Success toast · row badge “Restarted”"],
        ["Undone", "Neutral toast “Not sent. Order returned to draft.”"],
        ["Failed (to design)", "Persistent error toast + row badge “Not sent · Retry”"],
      ],
      behavior: ["Depends on the eRx integration supporting a hold/cancel window. Fallback: Dialog confirmation for high-risk orders only."],
      a11y: ["Sonner announces via aria-live. Undo is focusable and keyboard operable."],
    },
  ]
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Small live previews with state                                             */
/* ────────────────────────────────────────────────────────────────────────── */

function StepperPreview() {
  const [cur, setCur] = useState(1)
  const steps = ["Context", "Regimen", "Safety", "Review"]
  return (
    <div className="w-full max-w-md space-y-3">
      <ol className="flex gap-1">
        {steps.map((s, i) => (
          <li key={s} className="flex-1">
            <button onClick={() => setCur(i)} className={cn("flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-xs", i === cur ? "font-semibold" : "text-muted-foreground hover:bg-muted")}>
              <span
                className={cn(
                  "grid size-4.5 place-items-center rounded-full border text-[10px] transition-colors duration-200",
                  i < cur && "border-brand bg-brand text-white",
                  i === cur && "border-foreground",
                )}
              >
                {i < cur ? <Check className="size-3" /> : i + 1}
              </span>
              {s}
            </button>
          </li>
        ))}
      </ol>
      <div className="h-0.5 bg-muted">
        <motion.div className="h-full bg-brand" animate={{ width: `${((cur + 1) / 4) * 100}%` }} transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }} />
      </div>
      <p className="text-[11px] text-muted-foreground">Click a step to see the states.</p>
    </div>
  )
}

function PlanPreview() {
  const [v, setV] = useState("previous")
  return (
    <RadioGroup value={v} onValueChange={setV} className="w-full max-w-sm gap-2">
      {[
        ["previous", "Same as before", "50 mg once daily"],
        ["lower", "Lower dose, then titrate", "Start 25 mg once daily"],
      ].map(([val, t, d]) => (
        <Label key={val} htmlFor={`pp-${val}`} className={cn("flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal transition-colors", v === val ? "border-brand bg-brand-soft/60" : "hover:bg-muted/50")}>
          <RadioGroupItem id={`pp-${val}`} value={val} className="mt-0.5" />
          <span>
            <span className="block text-sm font-medium">{t}</span>
            <span className="block text-[13px] text-muted-foreground">{d}</span>
          </span>
        </Label>
      ))}
    </RadioGroup>
  )
}

function DiffPreview() {
  const [dose, setDose] = useState("25 mg")
  const changed = dose !== "50 mg"
  return (
    <div className="w-full max-w-[220px] space-y-1.5">
      <div className="flex items-baseline justify-between">
        <Label htmlFor="dp-dose">Dose</Label>
        {changed && <span className="rounded bg-caution-soft px-1.5 font-mono text-[10px]">was 50 mg</span>}
      </div>
      <Select value={dose} onValueChange={setDose}>
        <SelectTrigger id="dp-dose" className={cn("w-full", changed && "border-caution/60")}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {["25 mg", "50 mg", "100 mg"].map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-[11px] text-muted-foreground">Set it back to 50 mg to clear the marker.</p>
    </div>
  )
}

function CheckPreview() {
  const [ack, setAck] = useState("")
  return (
    <div className={cn("w-full max-w-md rounded-lg border p-3.5 transition-colors duration-150", ack ? "bg-background" : "border-caution/50 bg-caution-soft")}>
      <div className="flex gap-2.5">
        {ack ? <CircleCheck className="mt-0.5 size-4 text-ok" /> : <TriangleAlert className="mt-0.5 size-4 text-caution" />}
        <div className="space-y-1">
          <div className="text-[11px] font-semibold tracking-wide uppercase">
            Caution <span className="font-normal text-muted-foreground normal-case">· Interactions</span>
          </div>
          <div className="text-sm font-medium">Sertraline + Apixaban: increased bleeding risk</div>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            value={ack}
            onValueChange={setAck}
            className="flex flex-wrap justify-start gap-1.5 pt-1.5 *:rounded-md! *:border! *:text-xs"
          >
            {["Previously tolerated", "Will monitor"].map((r) => (
              <ToggleGroupItem key={r} value={r} className="data-[state=on]:border-foreground! data-[state=on]:bg-foreground data-[state=on]:text-background">
                {r}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
    </div>
  )
}

function MotionDemo({ ms, ease, run }: { ms: number; ease: readonly number[]; run: number }) {
  return (
    <div className="relative h-6 w-full rounded-full bg-muted">
      <motion.div
        className="absolute top-1 size-4 rounded-full bg-note-motion"
        initial={{ left: "4px" }}
        animate={{ left: run ? "calc(100% - 20px)" : "4px" }}
        transition={{ duration: ms / 1000, ease: ease as [number, number, number, number] }}
      />
    </div>
  )
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Layout pieces                                                              */
/* ────────────────────────────────────────────────────────────────────────── */

function H2({ id, eyebrow, children, lead }: { id: string; eyebrow: string; children: ReactNode; lead?: string }) {
  return (
    <div id={id} className="mb-6 scroll-mt-24 space-y-1.5">
      <div className="font-mono text-xs text-brand">{eyebrow}</div>
      <h2 className="text-2xl font-semibold tracking-tight text-balance">{children}</h2>
      {lead && <p className="max-w-[64ch] text-sm leading-relaxed text-muted-foreground">{lead}</p>}
    </div>
  )
}

function copy(text: string) {
  navigator.clipboard?.writeText(text).then(
    () => toast(`Copied ${text}`),
    () => toast("Copy isn't available here"),
  )
}

function SpecBlock({ s }: { s: Spec }) {
  return (
    <section id={s.id} className="scroll-mt-24 overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b px-5 py-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold tracking-tight">{s.name}</h3>
          <p className="max-w-[60ch] text-[13px] leading-relaxed text-muted-foreground">{s.summary}</p>
        </div>
        <div className="flex flex-wrap gap-1">
          {s.base.map((b) => (
            <Badge key={b} variant="outline" className="font-mono text-[10px] font-normal text-note-component">
              {b}
            </Badge>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex min-h-40 min-w-0 items-center justify-center overflow-x-auto border-b bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:14px_14px] p-6 xl:border-r xl:border-b-0">
          {s.preview}
        </div>
        <div className="min-w-0 divide-y">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="h-8 text-[11px] tracking-wide uppercase">Property</TableHead>
                  <TableHead className="h-8 text-[11px] tracking-wide uppercase">Value</TableHead>
                  <TableHead className="h-8 text-[11px] tracking-wide uppercase">Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {s.props.map(([p, v, n]) => (
                  <TableRow key={p}>
                    <TableCell className="py-2 align-top font-mono text-[12px]">{p}</TableCell>
                    <TableCell className="py-2 align-top font-mono text-[12px] whitespace-normal text-brand">{v}</TableCell>
                    <TableCell className="py-2 align-top text-[12px] whitespace-normal text-muted-foreground">{n ?? ""}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {s.anatomy && <DL title="Anatomy & dimensions" rows={s.anatomy} />}
          <DL title="States" rows={s.states} />
          <div className="grid gap-4 px-5 py-4 md:grid-cols-2">
            <Bullets title="Behavior" items={s.behavior} />
            <Bullets title="Accessibility" items={s.a11y} />
          </div>
        </div>
      </div>
    </section>
  )
}

function DL({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="px-5 py-4">
      <div className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{title}</div>
      <dl className="grid gap-x-4 gap-y-1.5 text-[13px] sm:grid-cols-[160px_minmax(0,1fr)]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="font-medium">{k}</dt>
            <dd className="text-muted-foreground">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Bullets({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <div className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{title}</div>
      <ul className="space-y-1.5 text-[13px] leading-relaxed">
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground/60" />
            {i}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Page                                                                       */
/* ────────────────────────────────────────────────────────────────────────── */

export function Handoff() {
  const specs = useSpecs()
  const [run, setRun] = useState(0)

  const nav: [string, string][] = [
    ["overview", "Overview"],
    ["color", "Color"],
    ["type", "Typography"],
    ["space", "Spacing, radius, elevation"],
    ["motion", "Motion"],
    ["components", "Components"],
    ...specs.map((s) => [s.id, `  ${s.name}`] as [string, string]),
    ["edge", "Edge cases"],
    ["eng", "Engineering notes"],
  ]

  return (
    <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav aria-label="Handoff sections" className="sticky top-24 max-h-[calc(100vh-8rem)] space-y-0.5 overflow-y-auto pr-2 text-[13px]">
          {nav.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={cn(
                "block truncate rounded-md px-2 py-1 transition-colors hover:bg-muted hover:text-foreground",
                label.startsWith("  ") ? "pl-5 text-muted-foreground" : "font-medium",
              )}
            >
              {label.trim()}
            </a>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 max-w-5xl space-y-20 pb-24">
        {/* overview */}
        <section id="overview" className="scroll-mt-24 space-y-5 pt-4">
          <Badge variant="outline" className="font-normal">
            Handoff · v1 · 30 Nov 2026
          </Badge>
          <h1 className="text-4xl font-semibold tracking-tight text-balance">Restart medication: design specification</h1>
          <p className="max-w-[64ch] text-lg leading-relaxed text-muted-foreground text-pretty">
            Everything engineering needs to build the prototype's restart flow: tokens, motion, component properties and states, edge cases, and the open
            integration questions. Built on shadcn/ui (Radix, Nova preset) and Tailwind v4. Customization happens through tokens, not component forks.
          </p>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-4">
            {[
              ["Theme", "Light only"],
              ["Base unit", "4px"],
              ["Components", `${specs.length} specified`],
              ["Font", "Geist / Geist Mono"],
            ].map(([k, v]) => (
              <div key={k} className="bg-card px-4 py-3">
                <div className="text-[11px] tracking-wide text-muted-foreground uppercase">{k}</div>
                <div className="text-sm font-medium">{v}</div>
              </div>
            ))}
          </div>
        </section>

        {/* color */}
        <section>
          <H2 id="color" eyebrow="Tokens · 01" lead="Defined as CSS variables in src/index.css and exposed to Tailwind as bg-*/text-*/border-*. Click a value to copy it.">
            Color
          </H2>
          <div className="space-y-6">
            {colorTokens.map((g) => (
              <div key={g.group}>
                <div className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{g.group}</div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.map(([name, value, use]) => (
                    <div key={name} className="flex items-center gap-3 rounded-lg border p-2.5">
                      <div className="size-10 shrink-0 rounded-md border" style={{ background: `var(${name})` }} />
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-[12px]">{name}</div>
                        <button onClick={() => copy(value)} className="group flex items-center gap-1 font-mono text-[11px] text-muted-foreground hover:text-foreground">
                          {value} <Copy className="size-3 opacity-0 group-hover:opacity-100" />
                        </button>
                        <div className="truncate text-[11px] text-muted-foreground">{use}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <p className="text-[13px] text-muted-foreground">
              Rule: severity colors are semantic and never used for decoration. Every severity also has an icon (octagon = critical, triangle = caution, circle-check =
              resolved) and a word.
            </p>
          </div>
        </section>

        {/* type */}
        <section>
          <H2 id="type" eyebrow="Tokens · 02" lead="Geist Variable for UI, Geist Mono for counts, codes and diffs. All numbers that line up use tabular-nums.">
            Typography
          </H2>
          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>Role</TableHead>
                  <TableHead>Size / line-height</TableHead>
                  <TableHead>Weight</TableHead>
                  <TableHead>Tracking</TableHead>
                  <TableHead>Used for</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {typeScale.map(([role, size, w, tr, use]) => (
                  <TableRow key={role}>
                    <TableCell className="font-medium">{role}</TableCell>
                    <TableCell className="font-mono text-[12px] tabular">{size}</TableCell>
                    <TableCell className="font-mono text-[12px]">{w}</TableCell>
                    <TableCell className="font-mono text-[12px]">{tr}</TableCell>
                    <TableCell className="text-[13px] whitespace-normal text-muted-foreground">{use}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        {/* spacing */}
        <section>
          <H2 id="space" eyebrow="Tokens · 03">Spacing, radius, elevation</H2>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="rounded-xl border p-4">
              <div className="mb-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Spacing · 4px base</div>
              <div className="space-y-2">
                {[4, 8, 12, 16, 20, 24].map((n) => (
                  <div key={n} className="flex items-center gap-3 text-[12px]">
                    <span className="w-8 font-mono text-muted-foreground tabular">{n}</span>
                    <div className="h-3 rounded-sm bg-brand/70" style={{ width: n * 4 }} />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-muted-foreground">Rows 12/16 · composer body 20 · card 14 · chip 2/8.</p>
            </div>
            <div className="rounded-xl border p-4">
              <div className="mb-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Radius · --radius 10px</div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["sm", 6],
                  ["md", 8],
                  ["lg", 10],
                  ["xl", 14],
                ].map(([k, r]) => (
                  <div key={k} className="flex items-center gap-2 text-[12px]">
                    <div className="size-9 border-2 border-brand/60 bg-brand-soft" style={{ borderRadius: r as number }} />
                    <span className="font-mono">
                      {k} · {r}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-muted-foreground">Chips md · inputs/cards lg · composer, list xl · pins full.</p>
            </div>
            <div className="rounded-xl border p-4">
              <div className="mb-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Elevation</div>
              <div className="space-y-4">
                <div className="rounded-lg border bg-card p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_12px_32px_-12px_rgb(0_0_0/0.18)]">
                  <div className="text-[12px] font-medium">shadow-panel</div>
                  <div className="font-mono text-[10px] text-muted-foreground">0 1 2 /4% · 0 12 32 -12 /18%</div>
                </div>
                <div className="rounded-lg border bg-card p-3 shadow-lg">
                  <div className="text-[12px] font-medium">shadow-overlay</div>
                  <div className="font-mono text-[10px] text-muted-foreground">Popover, toast, HoverCard (shadcn default)</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* motion */}
        <section>
          <H2
            id="motion"
            eyebrow="Tokens · 04"
            lead="Motion shows cause and effect only. Nothing longer than 320ms blocks input, exits are faster than entrances, alerts never loop, and prefers-reduced-motion collapses every duration to ~0."
          >
            Motion
          </H2>
          <div className="mb-3 flex justify-end">
            <Button size="sm" variant="outline" onClick={() => setRun((r) => (r ? 0 : 1))}>
              {run ? "Reset" : "Play tokens"}
            </Button>
          </div>
          <div className="divide-y rounded-xl border">
            {motionTokens.map((t) => (
              <div key={t.name} className="grid items-center gap-3 px-4 py-3 sm:grid-cols-[170px_minmax(0,1fr)_minmax(0,1.2fr)]">
                <div>
                  <div className="font-mono text-sm">{t.name}</div>
                  <div className="font-mono text-[11px] text-muted-foreground">
                    {t.ms}ms · {t.css}
                  </div>
                  <div className="font-mono text-[10px] text-muted-foreground">cubic-bezier({t.ease.join(", ")})</div>
                </div>
                <MotionDemo ms={t.ms} ease={t.ease} run={run} />
                <div className="text-[13px] text-muted-foreground">{t.use}</div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <div className="mb-3 text-sm font-semibold">Choreography: opening the composer</div>
            <div className="overflow-x-auto rounded-xl border p-4">
              <div className="min-w-[520px] space-y-2">
                <div className="ml-[160px] flex justify-between font-mono text-[10px] text-muted-foreground">
                  {[0, 110, 220, 330, 440].map((t) => (
                    <span key={t}>{t}ms</span>
                  ))}
                </div>
                {choreo.map((c) => (
                  <div key={c.el} className="grid grid-cols-[150px_minmax(0,1fr)] items-center gap-2.5">
                    <div className="truncate text-[13px]">{c.el}</div>
                    <div className="relative h-7 rounded bg-muted/50">
                      <div
                        className="absolute inset-y-1 truncate rounded bg-note-motion/80 px-2 font-mono text-[10px] leading-5 text-white"
                        style={{ left: `${(c.from / 440) * 100}%`, width: `${(c.dur / 440) * 100}%` }}
                      >
                        {c.label}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* components */}
        <section className="space-y-8">
          <H2 id="components" eyebrow="Components" lead="Each spec lists the shadcn primitives, the props and values used in the prototype, dimensions, states, behavior and accessibility. Previews are live.">
            Component specifications
          </H2>
          {specs.map((s) => (
            <SpecBlock key={s.id} s={s} />
          ))}
        </section>

        {/* edge cases */}
        <section>
          <H2 id="edge" eyebrow="States" lead="Not built in the prototype, but needed before this ships. Each has a proposed treatment to validate.">
            Edge cases
          </H2>
          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>Case</TableHead>
                  <TableHead>Proposed treatment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-[13px]">
                {[
                  ["Checks still loading", "Footer badge shows “Checking…” with spinner; Sign disabled until complete. Target < 500ms."],
                  ["Check service unavailable", "Critical-style banner in Safety step: “Interaction checks unavailable.” Signing requires an explicit override reason. Needs clinical sign-off."],
                  ["eRx transmission fails", "Persistent error toast (no auto-dismiss) + row badge “Not sent · Retry”. Retry re-opens Review."],
                  ["No preferred pharmacy", "Pharmacy becomes a required Select in Regimen; Review blocked until chosen."],
                  ["Long drug names", "Name wraps to 2 lines max, then truncates with full name in Tooltip. Strength never truncates."],
                  ["Many medications (20+)", "Group Active by indication; keep search pinned. No pagination inside a visit."],
                  ["Multiple flagged checks", "Order: critical first, then caution by severity. Footer shows one badge per flagged check."],
                  ["Critical (blocking) check", "No acknowledge chips. Offer “Choose a different dose/drug” and a documented override path for authorized roles only."],
                  ["Concurrent edit", "If the list changes while composing (another user), show a non-blocking notice in the composer and re-run checks."],
                ].map(([c, t]) => (
                  <TableRow key={c}>
                    <TableCell className="w-56 align-top font-medium whitespace-normal">{c}</TableCell>
                    <TableCell className="align-top whitespace-normal text-muted-foreground">{t}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        {/* engineering notes */}
        <section>
          <H2 id="eng" eyebrow="Build notes">Engineering notes</H2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border p-5">
              <div className="mb-3 font-semibold">Data the flow needs</div>
              <ul className="space-y-2 text-[13px] leading-relaxed text-muted-foreground">
                <li>
                  <span className="font-mono text-foreground">medication.stopped</span> { "{ date, by, reason, note }" } for the Context step
                </li>
                <li>
                  <span className="font-mono text-foreground">medication.lastRegimen</span> to prefill and compute diffs
                </li>
                <li>
                  <span className="font-mono text-foreground">fills[]</span> to estimate supply (date, qty, pharmacy)
                </li>
                <li>
                  <span className="font-mono text-foreground">checks(regimen)</span> returning severity + requiresAck
                </li>
                <li>
                  <span className="font-mono text-foreground">order.restartOf</span> linking the new order to the stopped one (audit)
                </li>
              </ul>
            </div>
            <div className="rounded-xl border p-5">
              <div className="mb-3 font-semibold">Open questions</div>
              <ul className="space-y-2 text-[13px] leading-relaxed text-muted-foreground">
                <li>Can the eRx integration hold a transmission for 8s and cancel it?</li>
                <li>Latency of the drug database for interaction checks on every regimen change?</li>
                <li>Are acknowledgement reasons stored as structured data for reporting?</li>
                <li>Which roles may sign vs. only record?</li>
              </ul>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border bg-muted/30 p-4 text-[13px]">
            <span className="font-medium">Source of truth:</span>
            <span className="text-muted-foreground">tokens in</span>
            <code className="rounded bg-background px-1.5 py-0.5 font-mono text-[12px]">src/index.css</code>
            <span className="text-muted-foreground">· components in</span>
            <code className="rounded bg-background px-1.5 py-0.5 font-mono text-[12px]">src/proto/</code>
            <span className="text-muted-foreground">· shadcn primitives in</span>
            <code className="rounded bg-background px-1.5 py-0.5 font-mono text-[12px]">src/components/ui/</code>
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="outline" asChild>
                <a href="https://github.com/arthursomething/med-workflow-exercise" target="_blank" rel="noreferrer">
                  View code <ArrowRight />
                </a>
              </Button>
            </div>
          </div>
        </section>

      </div>
    </div>
  )
}
