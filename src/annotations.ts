import type { ProtoScene } from "@/proto/store"

export type NoteCategory = "ux" | "component" | "motion" | "clinical" | "a11y"

export const categoryMeta: Record<NoteCategory, { label: string; color: string; bg: string; text: string }> = {
  ux: { label: "UX decision", color: "var(--note-ux)", bg: "bg-note-ux", text: "text-note-ux" },
  component: { label: "Component", color: "var(--note-component)", bg: "bg-note-component", text: "text-note-component" },
  motion: { label: "Motion", color: "var(--note-motion)", bg: "bg-note-motion", text: "text-note-motion" },
  clinical: { label: "Clinical question", color: "var(--note-clinical)", bg: "bg-note-clinical", text: "text-note-clinical" },
  a11y: { label: "Accessibility", color: "var(--note-a11y)", bg: "bg-note-a11y", text: "text-note-a11y" },
}

export interface Annotation {
  id: string
  category: NoteCategory
  title: string
  body: string[]
  /** shadcn primitives used at this spot */
  uses?: string[]
  /** motion spec, shown as a mono line */
  spec?: string
  /** Prototype state the tour puts the screen in before showing this note */
  scene?: ProtoScene
}

// Order here = order of the guided tour.
export const annotations: Annotation[] = [
  {
    id: "banner",
    category: "ux",
    title: "Safety context never scrolls away",
    body: [
      "Allergies, renal function and the preferred pharmacy are the three facts a clinician checks before almost every medication decision. They live in a sticky banner, not a tab.",
      "Severe allergies are separated from moderate ones by icon, weight and label, not by color alone.",
    ],
    uses: ["Badge", "Tooltip", "HoverCard"],
    scene: { filter: "active", expanded: null, composer: false },
  },
  {
    id: "lenses",
    category: "ux",
    title: "One list, three lenses",
    body: [
      "Current medications and prescription history are the same records at different points in time. Splitting them into separate screens makes the clinician remember what they saw on the other one.",
      "Tabs filter a single list (Active / Stopped / All). Counts show what's behind each tab, so nothing is out of sight and unaccounted for.",
    ],
    uses: ["Tabs", "Input (search)"],
    scene: { filter: "active", expanded: null, composer: false },
  },
  {
    id: "source",
    category: "clinical",
    title: "Prescribed vs. patient-reported",
    body: [
      "“What we ordered” and “what the patient actually takes” are different truths. Over-the-counter and outside prescriptions get their own badge so reconciliation is explicit.",
      "To validate: should patient-reported items take part in interaction checks? (I assume yes.) Who can mark them as verified?",
    ],
    uses: ["Badge (outline)"],
    scene: { filter: "active", expanded: null, composer: false },
  },
  {
    id: "supply",
    category: "ux",
    title: "Put the next action where the signal is",
    body: [
      "A supply estimate built from fill dates turns history into something the clinician can act on. Under 7 days, the row shows a Renew action right next to the warning, so they don't have to go looking for it.",
    ],
    uses: ["Progress", "Button (ghost, sm)"],
    scene: { filter: "active", expanded: null, composer: false },
  },
  {
    id: "intent",
    category: "ux",
    title: "Choose the intent first: prescribe or record",
    body: [
      "“Add medication” hides two acts with very different consequences. Prescribing creates an order that goes to a pharmacy. Recording only documents what the patient already takes.",
      "Splitting them up front means each flow asks only for what it needs: no pharmacy or refills when you're just documenting a supplement.",
    ],
    uses: ["Button group", "Popover", "Command"],
    scene: { filter: "active", expanded: null, composer: false },
  },
  {
    id: "history",
    category: "motion",
    title: "History opens in place",
    body: [
      "Expanding a row reveals its fill timeline without leaving the list. Height animates so the eye can follow where the content came from. Nothing else on the page moves.",
    ],
    spec: "height auto · 200ms · ease-standard · opacity 0→1 delayed 60ms",
    uses: ["Table", "Collapsible pattern"],
    scene: { filter: "stopped", expanded: "sertraline", composer: false },
  },
  {
    id: "restart-entry",
    category: "ux",
    title: "Show why it stopped before offering to restart it",
    body: [
      "Restart lives on the stopped record, under the reason it was stopped. Reading “Adverse effect: ankle edema” before the Restart button is a cheap, effective check.",
      "Ibuprofen was stopped as contraindicated, so it offers no restart at all. It only links to the reason.",
    ],
    uses: ["Button (outline)", "Tooltip"],
    scene: { filter: "stopped", expanded: "sertraline", composer: false },
  },
  {
    id: "composer",
    category: "component",
    title: "Docked composer, not a modal",
    body: [
      "I considered a Sheet or Dialog and decided against both. Mid-visit, clinicians keep checking the list, the labs and the patient while they write an order. A modal hides exactly the context the decision depends on.",
      "The composer docks to the right and the list reflows to make room. Esc or Cancel closes it, and a draft survives a switch to another tab.",
    ],
    spec: "panel x: 24px→0, opacity 0→1 · 320ms · ease-enter | list width reflows via layout · 320ms",
    uses: ["Card", "Separator", "ScrollArea"],
    scene: { filter: "stopped", expanded: null, composer: true, step: 0 },
  },
  {
    id: "stepper",
    category: "ux",
    title: "A stepper you can move around in",
    body: [
      "Four stages (Context, Regimen, Safety, Review) set expectations, but they don't lock you in. Every completed step stays clickable. Experts can go straight to Review once the defaults look right.",
    ],
    uses: ["Tabs-like button group", "Kbd"],
    scene: { composer: true, step: 0 },
  },
  {
    id: "restart-choice",
    category: "clinical",
    title: "What does “restart” default to?",
    body: [
      "The prototype offers three starting points: previous regimen, a lower dose to titrate up, or manual. Which is the right default after a 9-month gap is a clinical question, not a design one.",
      "To ask clinicians: does the answer change by drug class? Should the system ever suggest a dose, or only show what was used before?",
    ],
    uses: ["RadioGroup", "Card"],
    scene: { composer: true, step: 0 },
  },
  {
    id: "diff",
    category: "ux",
    title: "Show what changed from last time",
    body: [
      "Every field is prefilled from the last regimen. Any field the clinician changes gets a quiet “was 50 mg” marker. A review step only works if the eye can find the changes.",
    ],
    uses: ["Select", "Input", "Label", "Textarea"],
    scene: { composer: true, step: 1, dose: "25 mg" },
  },
  {
    id: "checks",
    category: "ux",
    title: "Tiered checks; acknowledge with a reason",
    body: [
      "Only cautions and criticals ask for anything. Passing checks are collapsed into a single “3 passed” line, because alert fatigue comes from treating every result as news.",
      "A caution needs a reason, chosen from structured one-tap options. That's faster than free text, and the data can show which alerts are mostly noise.",
    ],
    uses: ["Alert", "ToggleGroup", "Accordion"],
    scene: { composer: true, step: 2 },
  },
  {
    id: "stillness",
    category: "motion",
    title: "Stillness signals seriousness",
    body: [
      "Safety alerts don't bounce, shake or pulse. Motion there would read as decoration or as an error. They appear with the step's content and then hold still.",
      "Motion is saved for cause and effect: a check flips to resolved with a 120ms color and icon crossfade once it's acknowledged.",
    ],
    spec: "ack → icon crossfade 120ms ease-standard · no looping motion in clinical alerts",
    scene: { composer: true, step: 2 },
  },
  {
    id: "footer",
    category: "component",
    title: "Status that stays in view",
    body: [
      "The footer always shows the check summary and the one primary action for the current step. Clinicians don't have to scroll to learn whether they're blocked.",
    ],
    uses: ["Badge", "Button", "Kbd"],
    scene: { composer: true, step: 2 },
  },
  {
    id: "readback",
    category: "ux",
    title: "Plain-language read-back",
    body: [
      "Before signing, the order is rendered as one sentence, much like the read-back used for verbal orders. Sentences show errors that tables hide, like “twice daily” where “daily” was meant.",
    ],
    uses: ["Card", "Table"],
    scene: { composer: true, step: 3 },
  },
  {
    id: "undo",
    category: "motion",
    title: "A short window to undo before it sends",
    body: [
      "After signing, the order waits 8 seconds before it goes to the pharmacy. A shrinking bar in the toast shows the time left. This is forgiveness, not another confirmation dialog.",
      "Engineering question: can our eRx integration hold or cancel a transmission? If not, the fallback is a Dialog confirmation on high-risk orders only.",
    ],
    spec: "toast enter 200ms ease-enter · countdown linear 8s · exit 160ms ease-exit",
    uses: ["Sonner (toast)", "Progress"],
    scene: { composer: true, step: 3 },
  },
  {
    id: "landing",
    category: "motion",
    title: "The row moves to its new home",
    body: [
      "On sign, Sertraline moves from Stopped to Active and stays highlighted for a moment. The state change happens on screen, which is clearer than a success message that only says it did.",
    ],
    spec: "layout 320ms ease-standard · highlight brand-soft → transparent 1600ms",
    uses: ["Table row", "Badge"],
    scene: { composer: false, filter: "active", restarted: true, sent: true, expanded: null },
  },
  {
    id: "keyboard",
    category: "a11y",
    title: "Keyboard first, everywhere",
    body: [
      "Every action is reachable by Tab order. ⌘K opens the medication search, ⌘↵ advances or signs, and Esc closes the composer. Focus returns to the row that opened it.",
      "Severity is carried by icon and text, never color alone. All motion collapses to instant under prefers-reduced-motion.",
    ],
    uses: ["Kbd", "Command"],
    scene: { composer: false, filter: "active" },
  },
]

export const annotationIndex = Object.fromEntries(annotations.map((a, i) => [a.id, i + 1])) as Record<string, number>
