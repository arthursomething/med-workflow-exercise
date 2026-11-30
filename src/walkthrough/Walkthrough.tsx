import { motion } from "motion/react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { ArrowRight, Play, MousePointerClick, Stethoscope, Boxes, Code2, ChevronRight } from "lucide-react"

const ease = [0.2, 0, 0, 1] as const

function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4, ease }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function SectionHead({ n, title, lead }: { n: string; title: string; lead: string }) {
  return (
    <Reveal className="mb-8 space-y-3">
      <div className="font-mono text-xs text-brand">{n}</div>
      <h2 className="text-3xl font-semibold tracking-tight text-balance">{title}</h2>
      <p className="max-w-[62ch] text-[17px] leading-relaxed text-muted-foreground text-pretty">{lead}</p>
    </Reveal>
  )
}

const toc = [
  ["understand", "01", "Understand the workflow"],
  ["prioritize", "02", "Prioritize changes"],
  ["improve", "03", "Improve one flow"],
  ["ahead", "04", "Look ahead"],
]

export function Walkthrough({ onTour, onExplore }: { onTour: () => void; onExplore: () => void }) {
  return (
    <div className="grid gap-12 lg:grid-cols-[200px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav className="sticky top-24 space-y-1 text-sm">
          {toc.map(([id, n, t]) => (
            <a key={id} href={`#${id}`} className="group flex items-baseline gap-2 rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <span className="font-mono text-[11px] text-brand/70 group-hover:text-brand">{n}</span>
              {t}
            </a>
          ))}
          <Separator className="my-3" />
          <Button size="sm" className="w-full justify-start" onClick={onTour}>
            <Play /> Guided tour
          </Button>
        </nav>
      </aside>

      <article className="min-w-0 max-w-3xl space-y-24 pb-24">
        {/* hero */}
        <Reveal className="space-y-6 pt-4">
          <Badge variant="outline" className="font-normal">
            Designer take-home · Medication workflow
          </Badge>
          <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">
            Restarting a medication should take less memory than it takes judgment.
          </h1>
          <p className="max-w-[60ch] text-lg leading-relaxed text-muted-foreground text-pretty">
            An assessment of the concept, three changes I'd make first, and a reworked <strong className="text-foreground">restart</strong> flow, prototyped
            with shadcn/ui and annotated for UX, components and motion.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" onClick={onTour}>
              <Play /> Take the guided tour
            </Button>
            <Button size="lg" variant="outline" onClick={onExplore}>
              <MousePointerClick /> Explore the prototype
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-4">
            {[
              ["Scope", "Outpatient eRx"],
              ["Flow improved", "Restart"],
              ["Annotations", "18 notes"],
              ["Stack", "React · shadcn · Motion"],
            ].map(([k, v]) => (
              <div key={k} className="bg-card px-4 py-3">
                <div className="text-[11px] tracking-wide text-muted-foreground uppercase">{k}</div>
                <div className="text-sm font-medium">{v}</div>
              </div>
            ))}
          </div>
        </Reveal>

        {/* 01 */}
        <section id="understand" className="scroll-mt-24">
          <SectionHead
            n="01 — Understand"
            title="The clinician isn't “managing medications.” They're making a decision in front of a patient."
            lead="Mid-visit, they need an accurate picture of what the patient takes and what's been tried. Then they make one change safely, without losing the thread of the conversation."
          />
          <Reveal>
            <ol className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-5">
              {[
                ["Review", "What is the patient on right now?"],
                ["Recall", "What was tried, and why did it stop?"],
                ["Decide", "Add, change, stop or restart"],
                ["Act", "Order it correctly and safely"],
                ["Confirm", "Did it reach the pharmacy?"],
              ].map(([t, d], i) => (
                <li key={t} className="relative bg-card p-4">
                  <div className="font-mono text-[11px] text-muted-foreground">{String(i + 1).padStart(2, "0")}</div>
                  <div className="mt-1 font-medium">{t}</div>
                  <div className="mt-1 text-[13px] leading-snug text-muted-foreground">{d}</div>
                  {i < 4 && <ChevronRight className="absolute top-4 right-2 hidden size-4 text-muted-foreground/50 sm:block" />}
                </li>
              ))}
            </ol>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Reveal>
              <h3 className="mb-3 font-semibold">Assumptions I'm making</h3>
              <ul className="space-y-2.5 text-[15px] leading-relaxed text-muted-foreground">
                {[
                  "Outpatient, ambulatory setting. Inpatient administration (MAR) is out of scope.",
                  "The user has prescribing authority. Staff may record medications but not sign orders.",
                  "The main output is an e-prescription to a retail pharmacy. Controlled substances (EPCS) are out of scope.",
                  "Interaction and allergy content comes from a licensed drug database. We control presentation, not content.",
                  "“History” combines our orders, pharmacy fill data and patient-reported items.",
                  "“Restart” creates a new order linked to the old one. It doesn't reopen the old order, so the audit trail stays intact.",
                ].map((a, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-0.5 font-mono text-xs text-brand">A{i + 1}</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal>
              <Card className="border-note-clinical/30 bg-note-clinical/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Stethoscope className="size-4 text-note-clinical" /> Questions that need clinical input
                  </CardTitle>
                  <CardDescription>I wouldn't answer these with design intuition.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2.5 text-[14px] leading-relaxed">
                    {[
                      "After a long gap, should restart default to the previous dose, a lower dose, or nothing?",
                      "Which interaction severities should block, ask for a reason, or only inform?",
                      "Do patient-reported OTC items count in interaction checks?",
                      "Who can verify a patient-reported medication, and does it matter legally?",
                      "How much fill history is enough to decide: 3 fills, 12 months, everything?",
                    ].map((q) => (
                      <li key={q} className="flex gap-2">
                        <span className="text-note-clinical">?</span>
                        {q}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </Reveal>
          </div>
        </section>

        {/* 02 */}
        <section id="prioritize" className="scroll-mt-24">
          <SectionHead
            n="02 — Prioritize"
            title="Three changes, ranked by risk × frequency, then effort."
            lead="Patient harm comes first, time and attention second, polish last. Each change below solves a user problem I'd expect to show up in the first round of clinician sessions."
          />
          <div className="space-y-4">
            {[
              {
                n: "1",
                t: "Merge “current” and “history” into one list with lenses",
                p: "Reconciling means comparing what's active with what's been tried. When those live on separate screens, the clinician has to remember one while reading the other, during a visit, with the patient talking.",
                w: "It's the foundation. Restart, renew and the safety checks all depend on history being right next to the decision.",
                risk: "High",
                effort: "Medium",
                proto: "lenses",
              },
              {
                n: "2",
                t: "Choose intent first: prescribe vs. record",
                p: "One “Add” entry point covers two acts with different consequences. Prescribing sends an order to a pharmacy. Recording documents what the patient already takes. Merged, they lead to accidental orders, irrelevant required fields, or OTC items nobody documents.",
                w: "It's cheap, it prevents a whole class of errors, and it makes every downstream form shorter.",
                risk: "High",
                effort: "Low",
                proto: "intent",
              },
              {
                n: "3",
                t: "Safety checks at the moment of decision, in proportion to the risk",
                p: "Alerts that interrupt after submit, all at the same volume, train people to override them. Signing without a clear read-back or confirmation leaves doubt about what was actually sent.",
                w: "It's where the most severe harm happens, and getting it wrong is costly. Tiered checks, a reason to acknowledge, read-back and an undo window all work together.",
                risk: "Critical",
                effort: "High",
                proto: "checks",
              },
            ].map((c) => (
              <Reveal key={c.n}>
                <Card className="gap-0 overflow-hidden py-0">
                  <div className="grid sm:grid-cols-[64px_minmax(0,1fr)]">
                    <div className="hidden place-items-center border-r bg-muted/40 font-mono text-2xl text-brand sm:grid">{c.n}</div>
                    <div className="space-y-4 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h3 className="text-lg font-semibold tracking-tight">{c.t}</h3>
                        <div className="flex gap-1.5">
                          <Badge
                            variant="outline"
                            className={cn("font-normal", c.risk === "Critical" ? "border-critical/40 bg-critical-soft" : "border-caution/50 bg-caution-soft")}
                          >
                            Risk · {c.risk}
                          </Badge>
                          <Badge variant="outline" className="font-normal">
                            Effort · {c.effort}
                          </Badge>
                        </div>
                      </div>
                      <div className="grid gap-4 text-[14px] leading-relaxed md:grid-cols-2">
                        <div>
                          <div className="mb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">User problem</div>
                          {c.p}
                        </div>
                        <div>
                          <div className="mb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Why now</div>
                          {c.w}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-6">
            <Accordion type="single" collapsible className="rounded-xl border px-4">
              <AccordionItem value="no" className="border-0">
                <AccordionTrigger className="text-sm hover:no-underline">What I deliberately left for later</AccordionTrigger>
                <AccordionContent className="text-[14px] leading-relaxed text-muted-foreground">
                  Dose calculators, prior authorization, controlled substances (EPCS), bulk reconciliation and mobile layouts. All of these matter, but
                  each depends on the list structure and the safety model above being settled first. Visual polish also waits until the information
                  architecture has been validated.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Reveal>
        </section>

        {/* 03 */}
        <section id="improve" className="scroll-mt-24">
          <SectionHead
            n="03 — Improve one flow"
            title="Restart: where history and action meet."
            lead="Restart packs the most judgment into the fewest clicks. The clinician has to remember why a medication stopped, decide whether that reason still applies, and re-enter a regimen. It also lays down the composer pattern that Renew and New prescription will reuse."
          />
          <Reveal>
            <div className="grid gap-4 md:grid-cols-2">
              <FlowCol
                tone="muted"
                label="Typical path"
                steps={["Open history in a separate view", "Find the old order, memorize the dose", "Back to list → Add medication", "Re-enter everything from memory", "Interruptive alert after submit", "No read-back, no clear confirmation"]}
              />
              <FlowCol
                tone="brand"
                label="Proposed path"
                steps={["Stopped row shows why it stopped", "Restart opens a docked composer", "Prefilled from last regimen; choose a plan", "Edits flagged “was 50 mg”", "Inline, tiered checks; one-tap reason", "Plain-language read-back → sign with 8s undo"]}
              />
            </div>
          </Reveal>

          <Reveal className="mt-10">
            <h3 className="mb-4 font-semibold">Principles behind it</h3>
            <div className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2">
              {[
                ["Context before action", "The reason a medication stopped is shown before the button that restarts it."],
                ["Prefill, then show what changed", "Start from what worked before, and make every change visible."],
                ["Alert in proportion to risk", "Passing checks stay quiet. Cautions ask for a reason. Critical alerts block."],
                ["Allow undo instead of confirming", "A short undo window instead of an “Are you sure?” dialog."],
              ].map(([t, d]) => (
                <div key={t} className="bg-card p-5">
                  <div className="font-medium">{t}</div>
                  <div className="mt-1 text-[14px] leading-relaxed text-muted-foreground">{d}</div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-10">
            <Card className="bg-foreground text-background">
              <CardContent className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-lg font-semibold">See it working</div>
                  <div className="text-sm opacity-70">18 annotated steps: UX decisions, components, motion and open clinical questions.</div>
                </div>
                <Button variant="secondary" onClick={onTour}>
                  Start guided tour <ArrowRight />
                </Button>
              </CardContent>
            </Card>
          </Reveal>
        </section>

        {/* 04 */}
        <section id="ahead" className="scroll-mt-24">
          <SectionHead
            n="04 — Look ahead"
            title="What I'd want to learn, how I'd test it, and what comes next."
            lead="This prototype is a set of hypotheses. Here's how I'd turn them into evidence."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Stethoscope,
                t: "Clinicians",
                c: "text-note-clinical",
                q: ["Walk me through the last time you restarted something", "Which alerts do you override without reading?", "What do you check before you sign?", "Where does the patient's voice enter the record?"],
              },
              {
                icon: Boxes,
                t: "Product",
                c: "text-note-ux",
                q: ["What does success mean: speed, safety or adoption?", "Which settings and roles are in v1?", "Regulatory constraints on alert design?", "Where do support tickets cluster today?"],
              },
              {
                icon: Code2,
                t: "Engineering",
                c: "text-note-component",
                q: ["Can an eRx be held or cancelled before transmission?", "How fast do interaction checks return?", "How fresh and complete is fill data?", "How is a restart linked to the original order?"],
              },
            ].map(({ icon: I, t, c, q }) => (
              <Reveal key={t}>
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <I className={cn("size-4", c)} /> {t}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-[14px] leading-snug text-muted-foreground">
                      {q.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10">
            <h3 className="mb-4 font-semibold">How I'd test it</h3>
            <div className="overflow-hidden rounded-xl border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Round</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>What tells us it works</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="text-[13px]">
                  <TableRow>
                    <TableCell className="align-top font-medium">1 · Concept</TableCell>
                    <TableCell className="align-top whitespace-normal">5–6 clinicians, moderated, think-aloud. 4 scenarios: restart after remission, restart after adverse effect, record an OTC, renew low supply.</TableCell>
                    <TableCell className="align-top whitespace-normal">Task success; time to sign; whether they read the stop reason before restarting.</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="align-top font-medium">2 · Safety</TableCell>
                    <TableCell className="align-top whitespace-normal">Same tasks with a planted error (wrong frequency). Compare read-back vs. table-only review.</TableCell>
                    <TableCell className="align-top whitespace-normal">% of planted errors caught before sign; reasons chosen for overrides.</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="align-top font-medium">3 · Pilot</TableCell>
                    <TableCell className="align-top whitespace-normal">Feature-flagged clinic pilot against the current flow.</TableCell>
                    <TableCell className="align-top whitespace-normal">Alert override rate, undo usage, pharmacy change-request callbacks, time-in-flow.</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </Reveal>

          <Reveal className="mt-10">
            <h3 className="mb-4 font-semibold">If we worked together</h3>
            <ol className="relative space-y-5 border-l pl-6">
              {[
                ["First 30 days", "Shadow clinics, map today's restart and renew paths, audit alert override data, and agree on the clinical questions above with a clinical lead."],
                ["Days 30–60", "Test rounds 1–2, settle the composer as a shared pattern (New / Renew / Restart), and write the motion and severity tokens into the design system."],
                ["Days 60–90", "Ship the pilot behind a flag, instrument it, and decide go / iterate / stop using round-3 data."],
              ].map(([t, d]) => (
                <li key={t} className="relative">
                  <span className="absolute top-1.5 -left-[29px] size-2.5 rounded-full border-2 border-background bg-brand" />
                  <div className="font-medium">{t}</div>
                  <div className="text-[14px] leading-relaxed text-muted-foreground">{d}</div>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>
      </article>
    </div>
  )
}

function FlowCol({ label, steps, tone }: { label: string; steps: string[]; tone: "muted" | "brand" }) {
  return (
    <div className={cn("rounded-xl border p-5", tone === "brand" ? "border-brand/30 bg-brand-soft/40" : "bg-muted/30")}>
      <div className={cn("mb-4 text-[11px] font-medium tracking-wide uppercase", tone === "brand" ? "text-brand" : "text-muted-foreground")}>{label}</div>
      <ol className="space-y-2.5">
        {steps.map((s, i) => (
          <li key={s} className="flex gap-3 text-[14px]">
            <span className={cn("grid size-5 shrink-0 place-items-center rounded-full font-mono text-[10px]", tone === "brand" ? "bg-brand text-white" : "bg-muted text-muted-foreground")}>
              {i + 1}
            </span>
            <span className={tone === "muted" ? "text-muted-foreground" : ""}>{s}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
