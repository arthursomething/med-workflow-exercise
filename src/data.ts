// All clinical content is illustrative and fictional. It exists to exercise the
// interaction design, not to model correct prescribing.

export type MedStatus = "active" | "stopped" | "on-hold"
export type MedSource = "prescribed" | "reported" // reported = patient-reported / OTC / external

export interface Fill {
  date: string
  qty: string
  pharmacy: string
  prescriber: string
}

export interface Medication {
  id: string
  name: string
  strength: string
  form: string
  sig: string
  indication: string
  status: MedStatus
  source: MedSource
  started: string
  lastFill?: string
  daysLeft?: number
  stopped?: { date: string; by: string; reason: string; note?: string }
  fills: Fill[]
  restartable?: boolean
}

export const patient = {
  name: "Dana Whitfield",
  age: 67,
  sex: "F",
  mrn: "MRN 004-218-77",
  dob: "14 Mar 1959",
  weight: "71 kg",
  egfr: { value: 52, date: "02 Nov 2026" },
  allergies: [
    { agent: "Penicillin", reaction: "Hives", severity: "moderate" as const },
    { agent: "Sulfonamides", reaction: "Anaphylaxis", severity: "severe" as const },
  ],
  conditions: ["Type 2 diabetes", "Hypertension", "Atrial fibrillation", "CKD stage 3a", "Major depressive disorder (in remission)"],
  pharmacy: "Northside Pharmacy #4521 · 0.8 mi",
  visit: "Follow-up · 30 Nov 2026 · Dr. R. Okafor",
}

export const medications: Medication[] = [
  {
    id: "apixaban",
    name: "Apixaban",
    strength: "5 mg",
    form: "tablet",
    sig: "1 tab by mouth twice daily",
    indication: "Atrial fibrillation",
    status: "active",
    source: "prescribed",
    started: "Jun 2024",
    lastFill: "12 Nov 2026",
    daysLeft: 18,
    fills: [
      { date: "12 Nov 2026", qty: "60 tab", pharmacy: "Northside #4521", prescriber: "Dr. R. Okafor" },
      { date: "13 Oct 2026", qty: "60 tab", pharmacy: "Northside #4521", prescriber: "Dr. R. Okafor" },
      { date: "12 Sep 2026", qty: "60 tab", pharmacy: "Northside #4521", prescriber: "Dr. R. Okafor" },
    ],
  },
  {
    id: "metformin",
    name: "Metformin ER",
    strength: "500 mg",
    form: "tablet",
    sig: "2 tabs by mouth with evening meal",
    indication: "Type 2 diabetes",
    status: "active",
    source: "prescribed",
    started: "Feb 2019",
    lastFill: "28 Oct 2026",
    daysLeft: 4,
    fills: [
      { date: "28 Oct 2026", qty: "60 tab", pharmacy: "Northside #4521", prescriber: "Dr. R. Okafor" },
      { date: "29 Sep 2026", qty: "60 tab", pharmacy: "Northside #4521", prescriber: "Dr. R. Okafor" },
    ],
  },
  {
    id: "lisinopril",
    name: "Lisinopril",
    strength: "10 mg",
    form: "tablet",
    sig: "1 tab by mouth daily",
    indication: "Hypertension",
    status: "active",
    source: "prescribed",
    started: "Jan 2021",
    lastFill: "02 Nov 2026",
    daysLeft: 63,
    fills: [{ date: "02 Nov 2026", qty: "90 tab", pharmacy: "Mail order", prescriber: "Dr. R. Okafor" }],
  },
  {
    id: "atorvastatin",
    name: "Atorvastatin",
    strength: "40 mg",
    form: "tablet",
    sig: "1 tab by mouth at bedtime",
    indication: "Hyperlipidemia",
    status: "active",
    source: "prescribed",
    started: "Mar 2020",
    lastFill: "02 Nov 2026",
    daysLeft: 63,
    fills: [{ date: "02 Nov 2026", qty: "90 tab", pharmacy: "Mail order", prescriber: "Dr. R. Okafor" }],
  },
  {
    id: "vitd",
    name: "Cholecalciferol (Vit D3)",
    strength: "1000 IU",
    form: "capsule",
    sig: "1 cap by mouth daily",
    indication: "Supplement",
    status: "active",
    source: "reported",
    started: "Patient-reported · Aug 2025",
    fills: [],
  },
  {
    id: "sertraline",
    name: "Sertraline",
    strength: "50 mg",
    form: "tablet",
    sig: "1 tab by mouth daily",
    indication: "Major depressive disorder",
    status: "stopped",
    source: "prescribed",
    started: "Apr 2023",
    stopped: {
      date: "12 Mar 2026",
      by: "Dr. R. Okafor",
      reason: "Patient preference — symptoms in remission",
      note: "PHQ-9: 4. Tapered 50 → 25 mg over 3 weeks. Revisit if mood worsens.",
    },
    restartable: true,
    fills: [
      { date: "18 Feb 2026", qty: "15 tab (25 mg)", pharmacy: "Northside #4521", prescriber: "Dr. R. Okafor" },
      { date: "20 Jan 2026", qty: "30 tab", pharmacy: "Northside #4521", prescriber: "Dr. R. Okafor" },
      { date: "19 Dec 2025", qty: "30 tab", pharmacy: "Northside #4521", prescriber: "Dr. R. Okafor" },
    ],
  },
  {
    id: "amlodipine",
    name: "Amlodipine",
    strength: "5 mg",
    form: "tablet",
    sig: "1 tab by mouth daily",
    indication: "Hypertension",
    status: "stopped",
    source: "prescribed",
    started: "Jan 2021",
    stopped: { date: "04 Aug 2026", by: "Dr. L. Brandt", reason: "Adverse effect — ankle edema" },
    restartable: true,
    fills: [{ date: "08 Jul 2026", qty: "30 tab", pharmacy: "Northside #4521", prescriber: "Dr. L. Brandt" }],
  },
  {
    id: "ibuprofen",
    name: "Ibuprofen",
    strength: "400 mg",
    form: "tablet",
    sig: "1 tab by mouth every 8h as needed",
    indication: "Knee pain",
    status: "stopped",
    source: "reported",
    started: "Patient-reported",
    stopped: { date: "15 Jun 2024", by: "Dr. R. Okafor", reason: "Contraindicated — anticoagulation + CKD" },
    restartable: false,
    fills: [],
  },
]

// ── Restart flow: options and safety checks ───────────────────────────────
export const doseOptions = ["25 mg", "50 mg", "100 mg"]
export const frequencyOptions = ["Once daily", "Once daily (morning)", "Once daily (evening)"]
export const supplyOptions = ["30 days", "60 days", "90 days"]

export type CheckSeverity = "critical" | "caution" | "ok"
export interface SafetyCheck {
  id: string
  label: string
  severity: CheckSeverity
  title: string
  detail: string
  requiresAck?: boolean
}

export function runChecks(dose: string): SafetyCheck[] {
  return [
    {
      id: "interaction",
      label: "Interactions",
      severity: "caution",
      title: "Sertraline + Apixaban — increased bleeding risk",
      detail:
        "SSRIs may add to anticoagulant bleeding risk. Patient tolerated this combination Apr 2023 – Mar 2026 with no documented bleeding events.",
      requiresAck: true,
    },
    {
      id: "allergy",
      label: "Allergies",
      severity: "ok",
      title: "No allergy conflicts",
      detail: "Checked against Penicillin, Sulfonamides.",
    },
    {
      id: "duplicate",
      label: "Duplicate therapy",
      severity: "ok",
      title: "No other antidepressants active",
      detail: "Checked active and on-hold medications.",
    },
    {
      id: "dose",
      label: "Dose range",
      severity: dose === "100 mg" ? "caution" : "ok",
      title: dose === "100 mg" ? "Higher than last tolerated dose" : "Within usual starting range",
      detail:
        dose === "100 mg"
          ? "Previous maintenance dose was 50 mg. Restarting above it after a 9‑month gap is unusual."
          : "Previous maintenance dose: 50 mg daily.",
      requiresAck: dose === "100 mg",
    },
  ]
}

export const ackReasons = ["Benefit outweighs risk", "Will monitor for bleeding", "Discussed with patient", "Previously tolerated"]
