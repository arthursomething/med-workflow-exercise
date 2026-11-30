import { Badge } from "@/components/ui/badge"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { patient } from "@/data"
import { OctagonAlert, TriangleAlert, Droplets, Store } from "lucide-react"
import { Note } from "./Note"

export function Banner() {
  return (
    <div className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3">
        <div className="flex items-center gap-3">
          <Avatar className="size-9">
            <AvatarFallback className="bg-brand-soft text-xs font-semibold text-brand">DW</AvatarFallback>
          </Avatar>
          <div className="leading-tight">
            <div className="text-[15px] font-semibold">{patient.name}</div>
            <div className="text-xs text-muted-foreground tabular">
              {patient.age} {patient.sex} · DOB {patient.dob} · {patient.mrn}
            </div>
          </div>
        </div>

        <Separator orientation="vertical" className="hidden h-8 md:block" />

        <div className="relative flex flex-wrap items-center gap-1.5">
          <Note id="banner" className="-top-3 -left-3" />
          <span className="mr-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Allergies</span>
          {patient.allergies.map((a) => (
            <HoverCard key={a.agent} openDelay={150}>
              <HoverCardTrigger asChild>
                <button
                  className={
                    a.severity === "severe"
                      ? "inline-flex items-center gap-1 rounded-md border border-critical/30 bg-critical-soft px-2 py-0.5 text-xs font-semibold text-critical"
                      : "inline-flex items-center gap-1 rounded-md border border-caution/40 bg-caution-soft px-2 py-0.5 text-xs font-medium text-foreground"
                  }
                >
                  {a.severity === "severe" ? <OctagonAlert className="size-3.5" /> : <TriangleAlert className="size-3.5 text-caution" />}
                  {a.agent}
                  <span className="sr-only">, {a.severity}</span>
                </button>
              </HoverCardTrigger>
              <HoverCardContent className="w-60 text-sm">
                <div className="font-semibold">{a.agent}</div>
                <div className="text-muted-foreground">
                  Reaction: {a.reaction} · <span className="capitalize">{a.severity}</span>
                </div>
              </HoverCardContent>
            </HoverCard>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className="gap-1 font-normal tabular">
            <Droplets className="text-brand" /> eGFR {patient.egfr.value}
            <span className="text-muted-foreground">· {patient.egfr.date}</span>
          </Badge>
          <Badge variant="outline" className="gap-1 font-normal">
            <Store className="text-brand" /> {patient.pharmacy}
          </Badge>
        </div>

        <div className="ml-auto hidden text-xs text-muted-foreground xl:block">{patient.visit}</div>
      </div>
    </div>
  )
}
