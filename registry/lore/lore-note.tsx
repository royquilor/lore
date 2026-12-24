import type { ComponentType } from "react"

import { cn } from "@/lib/utils"
import type { LoreNote } from "./lore-items"

/** A4 and A5 share one shape (1 : √2), so a note is always this wide for its height. */
export const PAPER_RATIO = 1 / Math.SQRT2

// Warm off-white paper and soft dark ink, the same in light and dark mode: it is a sheet of paper.
const paper = { backgroundColor: "#fbf8f1", color: "#2a2620" }

// How long each ruled line is, as a share of the sheet: a heading, then a short paragraph that trails off. 0 is a gap.
const lines = [62, 100, 94, 100, 48, 0, 100, 88, 70]

/** The note's thumbnail: a sheet with still grey bars where the writing would be. It fills its box, so it scales with the pile. */
export function NoteThumb() {
  return (
    <span aria-hidden style={paper} className="flex size-full flex-col gap-[6%] p-[14%]">
      {lines.map((w, i) =>
        w === 0 ? (
          <span key={i} className="h-[4%]" />
        ) : (
          <span key={i} style={{ width: `${w}%` }} className={cn("rounded-full bg-black/10", i === 0 ? "h-[9%]" : "h-[5%]")} />
        )
      )}
    </span>
  )
}

/**
 * The note full screen: a sheet as tall as the screen allows (A4) or a little under (A5), with the writing on it. A long note
 * scrolls inside the sheet. A press inside the sheet stays there; a press anywhere else closes the view.
 * The writing is rendered as plain text, never as HTML. `Paper`, when given, is drawn behind the writing (e.g. `LorePaper`).
 */
export function NoteSheet({ note, Paper }: { note: LoreNote; Paper?: ComponentType }) {
  const a4 = note.paper === "a4"
  return (
    <article
      onClick={(e) => e.stopPropagation()}
      style={{ ...paper, ["--h" as string]: a4 ? "calc(100dvh - 1rem)" : "min(calc(100dvh - 1rem), 40rem)" }}
      className="relative isolate aspect-[1/1.4142] h-(--h) max-w-[calc(100vw-1rem)] cursor-auto overflow-hidden shadow-2xl sm:h-[min(var(--h),calc(100dvh-3rem))]"
    >
      {Paper && <Paper />}
      <div className="relative size-full overflow-y-auto p-8 font-serif text-base leading-relaxed sm:p-10">
        <h2 className="font-semibold text-balance">{note.title}</h2>
        <div className="mt-4 flex flex-col gap-3 text-pretty">
          {note.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </article>
  )
}
