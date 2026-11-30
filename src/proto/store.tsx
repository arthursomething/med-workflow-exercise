import { createContext, useContext, useReducer, useState, type ReactNode } from "react"
import { annotations, type NoteCategory } from "@/annotations"

export type Filter = "active" | "stopped" | "all"

export interface ProtoState {
  filter: Filter
  expanded: string | null
  composer: boolean
  composerMed: string
  step: number
  plan: "previous" | "lower" | "manual"
  dose: string
  frequency: string
  supply: string
  refills: string
  note: string
  acks: Record<string, string>
  restarted: boolean
  sent: boolean
}
export type ProtoScene = Partial<ProtoState>

export const initialState: ProtoState = {
  filter: "active",
  expanded: null,
  composer: false,
  composerMed: "sertraline",
  step: 0,
  plan: "previous",
  dose: "50 mg",
  frequency: "Once daily",
  supply: "30 days",
  refills: "2",
  note: "",
  acks: {},
  restarted: false,
  sent: false,
}

type Action = { type: "patch"; patch: ProtoScene } | { type: "reset" }

function reducer(state: ProtoState, action: Action): ProtoState {
  if (action.type === "reset") return initialState
  const next = { ...state, ...action.patch }
  // if a tour scene jumps past the safety step, fill in plausible acks so the screen is coherent
  if (action.patch.step === 3 && Object.keys(next.acks).length === 0) next.acks = { interaction: "Previously tolerated" }
  // opening the composer from a scene means "draft state": nothing signed yet
  if (action.patch.composer === true && action.patch.restarted === undefined && action.patch.step !== undefined) {
    next.restarted = false
    next.sent = false
  }
  return next
}

interface Ctx {
  state: ProtoState
  set: (patch: ProtoScene) => void
  reset: () => void
  // annotation layer
  notesOn: boolean
  setNotesOn: (v: boolean) => void
  categories: Set<NoteCategory>
  toggleCategory: (c: NoteCategory) => void
  activeNote: string | null
  setActiveNote: (id: string | null) => void
  tour: number | null
  setTour: (i: number | null) => void
}

const ProtoCtx = createContext<Ctx | null>(null)

export function ProtoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [notesOn, setNotesOn] = useState(true)
  const [categories, setCategories] = useState<Set<NoteCategory>>(new Set(["ux", "component", "motion", "clinical", "a11y"]))
  const [activeNote, setActiveNote] = useState<string | null>(null)
  const [tour, setTourRaw] = useState<number | null>(null)

  const setTour = (i: number | null) => {
    setTourRaw(i)
    if (i === null) {
      setActiveNote(null)
      return
    }
    const a = annotations[i]
    setNotesOn(true)
    if (a.scene) dispatch({ type: "patch", patch: a.scene })
    setActiveNote(a.id)
  }

  return (
    <ProtoCtx.Provider
      value={{
        state,
        set: (patch) => dispatch({ type: "patch", patch }),
        reset: () => dispatch({ type: "reset" }),
        notesOn,
        setNotesOn,
        categories,
        toggleCategory: (c) =>
          setCategories((prev) => {
            const n = new Set(prev)
            if (n.has(c)) n.delete(c)
            else n.add(c)
            return n
          }),
        activeNote,
        setActiveNote,
        tour,
        setTour,
      }}
    >
      {children}
    </ProtoCtx.Provider>
  )
}

export function useProto() {
  const c = useContext(ProtoCtx)
  if (!c) throw new Error("useProto outside provider")
  return c
}
