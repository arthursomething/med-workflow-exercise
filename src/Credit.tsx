export const AUTHOR = "Arturo Cuevas"
export const YEAR = 2026

/** Fixed attribution bar. Height is mirrored by CREDIT_HEIGHT so content and toasts clear it. */
export const CREDIT_HEIGHT = 40

export function Credit() {
  return (
    <div
      role="contentinfo"
      className="fixed inset-x-0 bottom-0 z-50 border-t bg-background/90 backdrop-blur"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div
        className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 text-xs sm:px-6"
        style={{ height: CREDIT_HEIGHT }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-foreground text-[9px] font-semibold text-background">AC</span>
          <span className="truncate">
            Designed & built by <strong className="font-semibold">{AUTHOR}</strong>
          </span>
        </div>
        <span className="shrink-0 text-muted-foreground">
          © {YEAR}<span className="hidden sm:inline"> {AUTHOR}. All rights reserved.</span>
        </span>
      </div>
    </div>
  )
}
