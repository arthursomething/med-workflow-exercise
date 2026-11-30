# Medication workflow — design assessment & proposal

Designed and built by **Arturo Cuevas**. © 2026 Arturo Cuevas. All rights reserved. See [LICENSE](LICENSE): no reuse, copying or derivative works without written permission.

A Senior Product Designer take-home: an assessment of an early medication workflow concept, three prioritized changes, and a reworked **restart medication** flow, prototyped with [shadcn/ui](https://ui.shadcn.com) and annotated for UX, components and motion.

**Live:** https://arthursomething.github.io/med-workflow-exercise/

## What's inside

| Tab | What it covers |
| --- | --- |
| **Walkthrough** | The four parts of the exercise: understand the workflow, prioritize changes, improve one flow, look ahead (questions, test plan, 30/60/90). |
| **Prototype** | An interactive patient chart. The Sertraline restart is fully wired: context → regimen (with "was 50 mg" diffs) → tiered safety checks with structured acknowledgement → plain-language read-back → sign with an 8-second undo. 18 numbered annotation pins (UX, component, motion, clinical question, accessibility) and a guided tour that steps through them. |
| **Handoff** | Design specification for engineering: color, type, spacing, radius, elevation and motion tokens; 13 component specs with live previews, props/values, anatomy, states, behavior and accessibility; edge cases; data needs and open integration questions. |

Keyboard: `⌘K` medication search · `⌘↵` advance / sign · `Esc` close · `← →` during the tour.

> The patient is fictional and the clinical content is illustrative. It exists to exercise the interaction design, not to model correct prescribing.

## Stack

React 19 · Vite · Tailwind CSS v4 · shadcn/ui (Radix, Nova preset) · Motion · lucide-react

## Run locally

```bash
npm install
npm run dev
```

## Build & deploy

```bash
npm run build          # static site in dist/
npm run build:single   # one self-contained HTML file in dist/
npm run deploy         # build and publish dist/ to the gh-pages branch
```

## Where things live

- `src/annotations.ts`: every annotation and its tour scene
- `src/data.ts`: fictional patient, medications and safety checks
- `src/proto/`: the prototype (banner, medication list, restart composer, annotation pins, state)
- `src/walkthrough/`: the walkthrough and motion & system pages
- `src/index.css`: theme, semantic severity colors and motion tokens
