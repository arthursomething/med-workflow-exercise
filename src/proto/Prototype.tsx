import { useEffect, useState } from "react"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { annotations, categoryMeta, type NoteCategory } from "@/annotations"
import { useProto } from "./store"
import { Banner } from "./Banner"
import { MedList } from "./MedList"
import { Composer } from "./Composer"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Pill, FlaskConical, NotebookPen, ClipboardCheck, Play, RotateCcw, Square } from "lucide-react"

export function Prototype({ tourSignal }: { tourSignal: number }) {
  const { state, notesOn, setNotesOn, categories, toggleCategory, tour, setTour, reset } = useProto()

  const [handled, setHandled] = useState(0)
  useEffect(() => {
    if (tourSignal > handled) {
      setHandled(tourSignal)
      reset()
      // wait for the page transition before anchoring the first popover
      const t = setTimeout(() => setTour(0), 350)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tourSignal])

  useEffect(() => {
    if (tour === null) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest("input,textarea,[role=combobox]")) return
      if (e.key === "ArrowRight" && tour < annotations.length - 1) setTour(tour + 1)
      if (e.key === "ArrowLeft" && tour > 0) setTour(tour - 1)
      if (e.key === "Escape") setTour(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [tour, setTour])

  return (
    <div className="space-y-3">
      {/* annotation toolbar: belongs to the presentation, not the product */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-dashed bg-muted/30 px-3 py-2">
        <div className="flex items-center gap-2">
          <Switch id="notes" checked={notesOn} onCheckedChange={setNotesOn} />
          <Label htmlFor="notes" className="text-sm">
            Annotations
          </Label>
        </div>
        <Separator orientation="vertical" className="h-5" />
        <div className={cn("flex flex-wrap items-center gap-1.5 transition-opacity", !notesOn && "pointer-events-none opacity-40")}>
          {(Object.keys(categoryMeta) as NoteCategory[]).map((c) => {
            const on = categories.has(c)
            const count = annotations.filter((a) => a.category === c).length
            return (
              <button
                key={c}
                onClick={() => toggleCategory(c)}
                aria-pressed={on}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs transition-colors",
                  on ? "bg-background text-foreground" : "text-muted-foreground line-through decoration-1",
                )}
              >
                <span className="size-2 rounded-full" style={{ backgroundColor: categoryMeta[c].color, opacity: on ? 1 : 0.35 }} />
                {categoryMeta[c].label}
                <span className="font-mono text-[10px] text-muted-foreground">{count}</span>
              </button>
            )
          })}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setTour(null)
                  reset()
                }}
              >
                <RotateCcw /> Reset
              </Button>
            </TooltipTrigger>
            <TooltipContent>Reset the prototype to its starting state</TooltipContent>
          </Tooltip>
          {tour === null ? (
            <Button
              size="sm"
              onClick={() => {
                reset()
                setTour(0)
              }}
            >
              <Play /> Guided tour
            </Button>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setTour(null)}>
              <Square /> End tour · {tour + 1}/{annotations.length}
            </Button>
          )}
        </div>
      </div>

      {/* the product */}
      <div className="flex overflow-hidden rounded-2xl border bg-background shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-24px_rgb(0_0_0/0.16)]">
        <nav aria-label="Chart sections" className="hidden w-14 shrink-0 flex-col items-center gap-1 border-r bg-muted/30 py-3 sm:flex">
          {[
            [LayoutDashboard, "Summary"],
            [Pill, "Medications"],
            [FlaskConical, "Labs"],
            [NotebookPen, "Notes"],
            [ClipboardCheck, "Orders"],
          ].map(([Icon, label], i) => {
            const I = Icon as typeof Pill
            return (
              <Tooltip key={label as string}>
                <TooltipTrigger asChild>
                  <button
                    aria-label={label as string}
                    aria-current={i === 1 ? "page" : undefined}
                    className={cn(
                      "grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                      i === 1 && "bg-background text-brand shadow-sm ring-1 ring-border",
                    )}
                  >
                    <I className="size-4.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">{label as string}</TooltipContent>
              </Tooltip>
            )
          })}
        </nav>
        <div className="min-w-0 flex-1">
          <Banner />
          <LayoutGroup>
            <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-start">
              <motion.div layout transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }} className="min-w-0 flex-1">
                <MedList />
              </motion.div>
              <AnimatePresence mode="popLayout">{state.composer && <Composer key="composer" />}</AnimatePresence>
            </div>
          </LayoutGroup>
        </div>
      </div>
      <p className="px-1 text-xs text-muted-foreground">
        Fictional patient. Clinical content is illustrative. Only the <strong>Sertraline restart</strong> path is fully wired. Try{" "}
        <span className="font-mono">⌘K</span>, <span className="font-mono">⌘↵</span>, <span className="font-mono">Esc</span>. During the tour, use ← →.
      </p>
    </div>
  )
}
