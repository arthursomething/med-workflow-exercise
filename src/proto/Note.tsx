import { useEffect, useRef } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Popover, PopoverContent, PopoverAnchor } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { annotations, annotationIndex, categoryMeta } from "@/annotations"
import { useProto } from "./store"
import { cn } from "@/lib/utils"
import { ArrowLeft, ArrowRight } from "lucide-react"

/**
 * Numbered annotation pin. Place inside a `relative` parent and position with className.
 */
export function Note({
  id,
  className,
  side = "bottom",
  align = "start",
}: {
  id: string
  className?: string
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
}) {
  const { notesOn, categories, activeNote, setActiveNote, tour, setTour } = useProto()
  const a = annotations.find((x) => x.id === id)
  const ref = useRef<HTMLButtonElement>(null)
  const open = activeNote === id
  const n = annotationIndex[id]

  useEffect(() => {
    if (open && ref.current) {
      const t = setTimeout(() => ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 360)
      return () => clearTimeout(t)
    }
  }, [open])

  if (!a) return null
  const meta = categoryMeta[a.category]
  const visible = notesOn && (categories.has(a.category) || open)

  return (
    <Popover open={open} onOpenChange={(o) => (o ? setActiveNote(id) : tour === null && setActiveNote(null))}>
      <AnimatePresence>
        {visible && (
          <PopoverAnchor asChild>
            <motion.button
              ref={ref}
              type="button"
              aria-label={`Annotation ${n}: ${a.title}`}
              onClick={() => (open ? setActiveNote(null) : setActiveNote(id))}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.12 } }}
              transition={{ type: "spring", stiffness: 520, damping: 30 }}
              className={cn(
                "absolute z-30 grid size-5 place-items-center rounded-full font-mono text-[10px] font-semibold text-white shadow-sm ring-2 ring-background outline-none focus-visible:ring-4 focus-visible:ring-ring",
                className,
              )}
              style={{ backgroundColor: meta.color }}
            >
              {open && (
                <span
                  aria-hidden
                  className="absolute inset-0 animate-ping rounded-full opacity-40 motion-reduce:hidden"
                  style={{ backgroundColor: meta.color, animationIterationCount: 2 }}
                />
              )}
              <span className="relative">{n}</span>
            </motion.button>
          </PopoverAnchor>
        )}
      </AnimatePresence>
      <PopoverContent
        side={side}
        align={align}
        sideOffset={10}
        className="w-[340px] p-0"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (tour !== null) e.preventDefault()
        }}
      >
        <div className="h-1 rounded-t-[inherit]" style={{ backgroundColor: meta.color }} />
        <div className="space-y-3 p-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-muted-foreground tabular">{String(n).padStart(2, "0")}</span>
            <span className="text-[11px] font-medium tracking-wide uppercase" style={{ color: meta.color }}>
              {meta.label}
            </span>
          </div>
          <h4 className="text-[15px] leading-snug font-semibold text-balance">{a.title}</h4>
          {a.body.map((p, i) => (
            <p key={i} className="text-[13px] leading-relaxed text-muted-foreground">
              {p}
            </p>
          ))}
          {a.spec && (
            <div className="rounded-md bg-muted px-2.5 py-2 font-mono text-[11px] leading-relaxed text-foreground/80">{a.spec}</div>
          )}
          {a.uses && (
            <div className="flex flex-wrap gap-1">
              {a.uses.map((u) => (
                <Badge key={u} variant="outline" className="font-mono text-[10px] font-normal">
                  {u}
                </Badge>
              ))}
            </div>
          )}
        </div>
        {tour !== null && (
          <div className="flex items-center justify-between border-t px-3 py-2">
            <span className="font-mono text-[11px] text-muted-foreground tabular">
              {tour + 1} / {annotations.length}
            </span>
            <div className="flex gap-1">
              <Button size="xs" variant="ghost" disabled={tour === 0} onClick={() => setTour(tour - 1)}>
                <ArrowLeft /> Back
              </Button>
              {tour < annotations.length - 1 ? (
                <Button size="xs" onClick={() => setTour(tour + 1)}>
                  Next <ArrowRight />
                </Button>
              ) : (
                <Button size="xs" onClick={() => setTour(null)}>
                  Finish
                </Button>
              )}
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
