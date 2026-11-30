import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import { ProtoProvider } from "@/proto/store"
import { Prototype } from "@/proto/Prototype"
import { Walkthrough } from "@/walkthrough/Walkthrough"
import { Specs } from "@/walkthrough/Specs"
import { Moon, Sun } from "lucide-react"

type View = "walkthrough" | "prototype" | "specs"

function getInitialDark() {
  const host = document.documentElement.dataset.theme
  if (host === "dark" || host === "light") return host === "dark"
  try {
    const s = localStorage.getItem("theme")
    if (s) return s === "dark"
  } catch {
    /* storage unavailable */
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false
}

export default function App() {
  const [view, setView] = useState<View>("walkthrough")
  const [tourSignal, setTourSignal] = useState(0)
  const [dark, setDark] = useState(getInitialDark)

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    document.documentElement.dataset.theme = dark ? "dark" : "light"
    try {
      localStorage.setItem("theme", dark ? "dark" : "light")
    } catch {
      /* ignore */
    }
  }, [dark])

  const go = (v: View) => {
    setView(v)
    window.scrollTo({ top: 0 })
  }

  return (
    <TooltipProvider delayDuration={300}>
      <ProtoProvider>
        <div className="min-h-screen bg-background">
          <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
            <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
              <div className="flex items-center gap-2.5">
                <div className="grid size-7 place-items-center rounded-lg bg-brand text-white">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-45 12 12)" />
                    <path d="M9.2 9.2l5.6 5.6" />
                  </svg>
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-semibold">Medication workflow</div>
                  <div className="text-[11px] text-muted-foreground">Design assessment & proposal</div>
                </div>
              </div>
              <Tabs value={view} onValueChange={(v) => go(v as View)} className="order-3 w-full sm:order-none sm:w-auto">
                <TabsList className="w-full sm:w-auto">
                  <TabsTrigger value="walkthrough">Walkthrough</TabsTrigger>
                  <TabsTrigger value="prototype">Prototype</TabsTrigger>
                  <TabsTrigger value="specs">Motion & system</TabsTrigger>
                </TabsList>
              </Tabs>
              <Button size="icon-sm" variant="ghost" aria-label="Toggle dark mode" onClick={() => setDark((d) => !d)}>
                {dark ? <Sun /> : <Moon />}
              </Button>
            </div>
          </header>

          <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: [0.2, 0, 0, 1] } }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
              >
                {view === "walkthrough" && (
                  <Walkthrough
                    onTour={() => {
                      setTourSignal((n) => n + 1)
                      go("prototype")
                    }}
                    onExplore={() => go("prototype")}
                  />
                )}
                {view === "prototype" && <Prototype tourSignal={tourSignal} />}
                {view === "specs" && <Specs />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
        <Toaster position="bottom-left" theme={dark ? "dark" : "light"} />
      </ProtoProvider>
    </TooltipProvider>
  )
}
