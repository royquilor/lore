"use client"

import { useEffect, useMemo, useRef, useState, type ComponentType, type RefObject, type TouchEvent } from "react"
import { Dialog } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { effects, type EffectName, type Pose } from "./lore-effects"
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, PlayIcon } from "./lore-icons"
import { safeItems, type LoreItem } from "./lore-items"
import { NoteSheet, NoteThumb, PAPER_RATIO } from "./lore-note"

export type { LoreItem, LoreImage, LorePhoto, LoreVideo, LoreNote } from "./lore-items"
export { defineLore } from "./lore-items"
export { effects, type EffectName } from "./lore-effects"

/**
 * Sizes. Everything is drawn at `xs` and scaled: `scale` multiplies the thumbnails, how far the items and letters travel
 * and the gaps; `font` is the name's size in rem (it grows more slowly than the thumbnails).
 */
export const sizes = {
  xs: { scale: 1, font: 1 },
  sm: { scale: 1.4, font: 1.25 },
  base: { scale: 2, font: 1.5 },
  lg: { scale: 3, font: 2 },
  xl: { scale: 4, font: 2.5 },
}
export type Size = keyof typeof sizes

export type Direction = "right" | "left" | "up" | "down"

// Resting tilt and nudge per item at the smallest size, set by hand so the server and the browser draw the same pile.
const rest = [
  { x: -2, y: 1, r: -9 },
  { x: 2, y: 0, r: 7 },
  { x: -1, y: -1, r: -4 },
  { x: 1, y: 1, r: -7 },
  { x: 2, y: -1, r: 6 },
]

// Hand-set "random" landing spot per letter of the name, so the server and the browser draw the same thing. `x` sets the
// order letters land in (smallest nearest the pile), `y` the sideways jumble, `r` the tilt. A longer name takes them nine
// letters at a time, each nine landing past the last.
const scatter = [
  { x: 135, y: -8, r: -22 },
  { x: 95, y: 11, r: 18 },
  { x: 142, y: 10, r: -14 },
  { x: 85, y: -12, r: 28 },
  { x: 105, y: 9, r: -26 },
  { x: 52, y: -10, r: 16 },
  { x: 76, y: 12, r: -30 },
  { x: 113, y: -11, r: 22 },
  { x: 66, y: 8, r: -18 },
]

// Every thumbnail keeps its own shape: a photo its picture's, a video 16:9, a note the paper's. A video's is a size smaller.
const ratioOf = (item: LoreItem) =>
  item.type === "video" ? 16 / 9 : item.type === "photo" ? item.image.width / item.image.height : PAPER_RATIO
const heightOf = (item: LoreItem) => (item.type === "video" ? 1.5 : 2.5)

const labelOf = (item: LoreItem) =>
  item.type === "video" ? `Watch the video: ${item.alt}` : item.type === "note" ? `Read the note: ${item.title}` : `Enlarge photo: ${item.alt}`

// Up and down are tight: the effects are drawn for a long row, and the pile is only 40px tall.
const VERTICAL = 0.55

type Placed = { x: number; y: number; rotate: number }

// Where an item goes. Effects open to the right with `y` as the lift off the line. Left mirrors that about the pile's centre;
// up and down turn it a quarter turn. `s` is the size's scale.
function placeItem(dir: Direction, p: Pose, widthPx: number, pilePx: number, s: number): Placed {
  if (dir === "right") return { x: p.x * s, y: p.y * s, rotate: p.rotate }
  if (dir === "left") return { x: pilePx - widthPx - p.x * s, y: p.y * s, rotate: -p.rotate }
  if (dir === "down") return { x: -p.y * s, y: p.x * s * VERTICAL, rotate: p.rotate }
  return { x: p.y * s, y: -p.x * s * VERTICAL, rotate: -p.rotate }
}

// Where a letter rests before it hops: `x` its left edge in px from the row's left edge, `w` its width.
type Rest = { x: number; w: number }

// Each table entry's place in the landing order.
const rankOf = scatter.map((l) => scatter.filter((m) => m.x < l.x).length)

/**
 * Where each letter of the name lands, as a move from where it rests. Every letter gets its own slot, as wide as the letter
 * is once tilted plus a gap, so no two overlap however long the name is. Right and left lay the slots out past the open
 * items; up and down lay them in a row above or below the pile. `em` is the name's font size in px, `s` the size's scale.
 */
function placeLetters(dir: Direction, rests: readonly Rest[], em: number, pilePx: number, reach: number, s: number): Placed[] {
  const n = rests.length
  const tilt = rests.map((_, j) => scatter[j % scatter.length])
  // Slot order: nine at a time, jumbled within each nine by the table.
  const slotOf = rests.map((_, j) => {
    const first = j - (j % scatter.length)
    const rank = rests.slice(first, Math.min(n, first + scatter.length)).filter((_, k) => rankOf[k] < rankOf[j % scatter.length]).length
    return first + rank
  })
  // A tilted letter's width: its own plus the slant of its ink, about 0.7em tall.
  const pitch = rests.map((r, j) => {
    const a = (Math.abs(tilt[j].r) * Math.PI) / 180
    return r.w * Math.cos(a) + 0.7 * em * Math.sin(a) + 0.15 * em
  })
  const bySlot = rests.map((_, j) => j).sort((a, b) => slotOf[a] - slotOf[b])
  const offset: number[] = []
  bySlot.reduce((at, j) => ((offset[j] = at), at + pitch[j]), 0)

  const past = (reach + 15) * s
  return rests.map((r, j) => {
    const l = tilt[j]
    const centred = (pitch[j] - r.w) / 2
    if (dir === "right") return { x: past + offset[j] + centred - r.x, y: l.y * s, rotate: l.r }
    if (dir === "left") return { x: pilePx - past - offset[j] - pitch[j] + centred - r.x, y: l.y * s, rotate: -l.r }
    const along = (20 + reach * VERTICAL + 14 + (l.y + 12) * 0.5) * s
    return { x: offset[j] + centred - r.x, y: dir === "down" ? along : -along, rotate: dir === "down" ? l.r : -l.r }
  })
}

// Before the letters are measured (on the server): a guess at where they rest, so the first frame is close.
const guessRests = (count: number, pilePx: number, em: number, s: number): Rest[] =>
  Array.from({ length: count }, (_, j) => ({ x: pilePx + 18 * s + j * 0.6 * em, w: 0.6 * em }))

export type LoreProps = {
  /** The things in the pile, bottom first: the last one is on top. Write them with `defineLore([...])`. At most 8 are drawn. */
  items: readonly LoreItem[]
  /** The person's name, shown beside the pile. Its letters hop out of the way as the pile opens. */
  name: string
  /** Which element the name is: `h1` when Lore is the top of the page. Default `p`. */
  nameAs?: "h1" | "h2" | "p" | "span"
  /** Classes for the name (font, weight, colour). Its size comes from `size`. */
  nameClassName?: string
  /** How the pile opens. One of `fan` (default), `spread`, `cascade`, `shuffle`, `peel`, `orbit`. */
  effect?: EffectName
  /** Leave the name out and show only the pile. */
  showName?: boolean
  /** Whether the name's letters hop out of the way. Off: the name stays put and the items open over it. */
  scatterName?: boolean
  /** Which way the pile opens. `auto` opens towards the first side with room for everything: right, left, down, then up. */
  direction?: Direction | "auto"
  /** How big the whole thing is: thumbnails, how far they travel, the name. Default `xs`. */
  size?: Size
  /** A soft layered shadow under each thumbnail, so the pile lifts off the page. Off: a faint one. */
  shadow?: boolean
  /** The top item stays put while the ones under it come out from behind it. Off: every item moves, the top one furthest. */
  pinTop?: boolean
  /** Change this number to play the open effect once without a pointer (for demos): it opens, holds, then closes. */
  playKey?: number
  /** Drawn behind an open note's writing. Pass `LorePaper` (from the `lore-paper` add-on) for real-looking paper. Default: flat paper. */
  notePaper?: ComponentType
  /** What `auto` keeps the pile inside. Defaults to the screen. */
  bounds?: RefObject<HTMLElement | null>
  /** Called with an item's index as a mouse moves onto it (not on touch), e.g. to play a sound. Lore makes no sound itself. */
  onHoverItem?: (index: number) => void
  className?: string
}

/**
 * Lore: a small pile of things that say who someone is (photos, a video, a note), beside their name. Hover, focus or a tap
 * opens the pile and scatters the name's letters out of the way; moving off gathers it all back. A press on an item opens
 * it full screen: arrow keys or a swipe move between items, and a press anywhere, the cross or Escape closes it.
 * On a touch screen the first tap opens the pile and the next one opens an item.
 */
export function Lore({
  items: given,
  name,
  nameAs = "p",
  nameClassName,
  effect = "fan",
  showName = true,
  scatterName = true,
  direction = "right",
  size = "xs",
  shadow = false,
  pinTop = false,
  playKey,
  notePaper,
  bounds,
  onHoverItem,
  className,
}: LoreProps) {
  // Whatever arrives is checked first: an item that fails is left out (the console says why), never drawn.
  const items = useMemo(() => safeItems(given), [given])
  const pose = (effects[effect] ?? effects.fan).open
  const { scale: s, font } = sizes[size] ?? sizes.xs
  const n = items.length
  const wide = (m: LoreItem) => ratioOf(m) * heightOf(m) * 16
  const tall = (m: LoreItem) => heightOf(m) * 16
  const widest = n ? Math.max(...items.map(wide)) : 0
  const topItem = items[n - 1]

  // Pinned, an item takes the slot for how deep it sits under the top one, pushed along by the sizes so a wide top item
  // can't hide the one under it.
  const poseOf = (i: number, dir: Direction): Pose => {
    if (!pinTop) return pose(i, n)
    const p = pose(n - 1 - i, n)
    const m = items[i]
    const push = dir === "right" ? wide(topItem) - wide(m) : dir === "left" ? widest - wide(m) : dir === "up" ? (tall(topItem) - tall(m)) / VERTICAL : 0
    return { ...p, x: p.x + push }
  }
  // How far the open items reach, so the letters land clear of them.
  const baseEnd = n ? Math.max(...items.map((m, i) => pose(i, n).x + wide(m))) : 0
  const pinnedEnd = Math.max(0, ...items.slice(0, -1).map((_, i) => pose(n - 1 - i, n).x)) + widest
  const reach = (effects[effect] ?? effects.fan).reach + (pinTop ? Math.max(0, pinnedEnd - baseEnd) : 0)
  const pileWidth = widest * s

  const [side, setSide] = useState<Direction>(direction === "auto" ? "right" : direction)
  const [rests, setRests] = useState<{ at: Rest[]; em: number } | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [fanned, setFanned] = useState(false)
  const row = useRef<HTMLDivElement>(null)
  const pile = useRef<HTMLDivElement>(null)

  // A tap outside the pile closes it again on touch screens.
  useEffect(() => {
    if (!fanned) return
    const away = (e: PointerEvent) => {
      if (!pile.current?.contains(e.target as Node)) setFanned(false)
    }
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  }, [fanned])

  // "Next" follows the open pile's order: pinned reads from the top down, and opening to the left mirrors it.
  const along = (pinTop ? -1 : 1) * (side === "left" ? -1 : 1)
  const go = (by: number) => setOpen((current) => (current === null ? null : (current + by * along + n) % n))
  const showing = open !== null
  useEffect(() => {
    if (!showing) return
    const step = (e: KeyboardEvent) => {
      const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
      if (!by) return
      e.preventDefault()
      go(by)
    }
    // Captured: the dialog stops arrow keys from bubbling up to the window.
    window.addEventListener("keydown", step, true)
    return () => window.removeEventListener("keydown", step, true)
  }, [showing]) // eslint-disable-line react-hooks/exhaustive-deps -- `go` only reads state through its setter

  // A swipe is mostly sideways and long enough to be meant. The tap that can follow it must not close the view.
  const touch = useRef<{ x: number; y: number } | null>(null)
  const swipedAt = useRef(0)
  const swipe = {
    onTouchStart: (e: TouchEvent) => {
      touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    },
    onTouchEnd: (e: TouchEvent) => {
      const from = touch.current
      touch.current = null
      if (!from) return
      const dx = e.changedTouches[0].clientX - from.x
      const dy = e.changedTouches[0].clientY - from.y
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return
      swipedAt.current = Date.now()
      go(dx < 0 ? 1 : -1)
    },
  }

  // Runs as the pointer or focus enters the pile, before it opens: notes where the letters rest and picks the side.
  const arm = () => {
    const els = [...(row.current?.querySelectorAll<HTMLElement>("[data-lore-letter]") ?? [])]
    const at = els.map((el) => ({ x: el.offsetLeft, w: el.offsetWidth }))
    const em = els.length ? parseFloat(getComputedStyle(els[0]).fontSize) : font * 16
    setRests({ at, em })
    if (direction !== "auto") return setSide(direction)
    const rect = pile.current?.getBoundingClientRect()
    if (!rect) return
    const edge = 12
    const box = bounds?.current?.getBoundingClientRect() ?? { left: 0, top: 0, right: document.documentElement.clientWidth, bottom: window.innerHeight }
    const letters = showName && scatterName
    const lands = (dir: Direction) => placeLetters(dir, at, em, pileWidth, reach, s)
    const rightEnd = Math.max(reach * s, ...(letters ? lands("right").map((l, k) => at[k].x + l.x + at[k].w + 12 * s) : [0]))
    const leftEnd = Math.min(pileWidth - reach * s, ...(letters ? lands("left").map((l, k) => at[k].x + l.x) : [0]))
    const downEnd = Math.max((40 + reach * VERTICAL) * s, ...(letters ? lands("down").map((l) => 20 * s + l.y + em / 2) : [0]))
    const upEnd = Math.min(-reach * VERTICAL * s, ...(letters ? lands("up").map((l) => 20 * s + l.y - em / 2) : [0]))
    const room: Record<Direction, number> = {
      right: box.right - edge - (rect.left + rightEnd),
      left: rect.left + leftEnd - box.left - edge,
      down: box.bottom - edge - (rect.top + downEnd),
      up: rect.top + upEnd - box.top - edge,
    }
    const order: Direction[] = ["right", "left", "down", "up"]
    setSide(order.find((d) => room[d] >= 0) ?? order.reduce((best, d) => (room[d] > room[best] ? d : best)))
  }

  const press = (i: number) => {
    arm()
    if (!fanned && window.matchMedia("(hover: none)").matches) return setFanned(true)
    setFanned(false)
    setOpen(i)
  }

  // A new `playKey` plays the effect: gather first, then open, hold, close.
  useEffect(() => {
    if (playKey === undefined) return
    const gather = setTimeout(() => setFanned(false), 0)
    const opening = setTimeout(() => {
      arm()
      setFanned(true)
    }, 350)
    const closing = setTimeout(() => setFanned(false), 2200)
    return () => {
      clearTimeout(gather)
      clearTimeout(opening)
      clearTimeout(closing)
    }
  }, [playKey]) // eslint-disable-line react-hooks/exhaustive-deps -- plays on a new key only

  const item = open === null ? null : items[open]

  return (
    <div ref={row} style={{ gap: `${Math.round(12 * Math.sqrt(s))}px` }} className={cn("group/lore relative flex items-center", className)}>
      {n > 0 && (
        <Dialog.Root open={showing} onOpenChange={(next) => !next && setOpen(null)}>
          <div
            ref={pile}
            data-lore-pile
            data-fanned={fanned || undefined}
            onPointerEnter={arm}
            onFocus={arm}
            className="group/pile relative shrink-0"
            style={{ width: `${pileWidth}px`, height: `${40 * s}px`, marginRight: `${6 * s}px` }}
          >
            {items.map((it, i) => {
              const top = i === n - 1
              const p = poseOf(i, side)
              const { x, y, rotate } = placeItem(side, p, wide(it) * s, pileWidth, s)
              const r = rest[i % rest.length]
              const resting = `translate(${r.x * s}px,${r.y * s}px) rotate(${r.r}deg)`
              return (
                <button
                  key={`${i}-${it.type}`}
                  type="button"
                  aria-label={labelOf(it)}
                  onClick={() => press(i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && onHoverItem?.(i)}
                  style={{
                    zIndex: i + 1,
                    aspectRatio: ratioOf(it),
                    height: `${heightOf(it) * 16 * s}px`,
                    borderRadius: it.type === "note" ? 0 : `${6 * Math.sqrt(s)}px`,
                    ["--lift" as string]: `${4 * s}px`,
                    ["--ring" as string]: `${Math.round(2 * Math.sqrt(s))}px`,
                    ["--rest" as string]: resting,
                    ["--open" as string]: pinTop && top ? resting : `translate(${x}px,${y}px) rotate(${rotate.toFixed(1)}deg)`,
                    transitionDelay: `${p.delay ?? 0}ms`,
                  }}
                  className={cn(
                    // Falls back to plain colours when the page has no shadcn theme variables.
                    "absolute bottom-0 left-0 origin-bottom-left cursor-zoom-in overflow-hidden bg-[var(--muted,#f4f4f5)] ring-(length:--ring) ring-[var(--background,#fff)] outline-none",
                    "[transform:var(--rest)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]",
                    // `translate` is its own property, so the lift adds to the open pose. Only where a real pointer can hover.
                    "hover:-translate-y-(--lift)",
                    shadow ? "shadow-[0_1px_2px_rgb(0_0_0/0.10),0_3px_6px_rgb(0_0_0/0.07),0_8px_16px_rgb(0_0_0/0.06)]" : "shadow-sm",
                    "group-hover/pile:[transform:var(--open)] group-data-[fanned]/pile:[transform:var(--open)] group-focus-within/pile:[transform:var(--open)] focus-visible:ring-[var(--ring-color,#3b82f6)]"
                  )}
                >
                  {it.type === "note" ? (
                    <NoteThumb />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- plain <img> so Lore works outside Next.js too
                    <img
                      src={it.image.src}
                      width={it.image.width}
                      height={it.image.height}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className={cn("size-full object-cover", it.type === "video" && "object-[50%_85%]")}
                    />
                  )}
                  {it.type === "video" && (
                    <span
                      aria-hidden
                      style={{ width: `${14 * s}px`, height: `${14 * s}px` }}
                      className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/70 text-white"
                    >
                      <PlayIcon style={{ width: `${8 * s}px`, height: `${8 * s}px` }} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
            <Dialog.Popup
              onClick={() => Date.now() - swipedAt.current > 400 && setOpen(null)}
              {...swipe}
              className="fixed inset-0 z-50 grid cursor-zoom-out place-items-center p-2 outline-none transition-[opacity,scale] duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:p-6"
            >
              <Dialog.Title className="sr-only">{item ? (item.type === "note" ? item.title : item.alt) : ""}</Dialog.Title>
              {item?.type === "note" ? (
                <NoteSheet note={item} Paper={notePaper} />
              ) : item?.type === "video" ? (
                // A press on the player stays on the player (it is another document); a press anywhere else closes.
                <iframe
                  title={item.alt}
                  src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.youtube)}?autoplay=1&rel=0`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                  className="aspect-video w-[min(calc(100vw-1rem),calc((100dvh-1rem)*16/9))] cursor-auto rounded-lg border-0 bg-black sm:w-[min(calc(100vw-3rem),calc((100dvh-3rem)*16/9))]"
                />
              ) : (
                item?.type === "photo" && (
                  // As large as the screen allows at the photo's own shape.
                  // eslint-disable-next-line @next/next/no-img-element -- plain <img> so Lore works outside Next.js too
                  <img
                    src={item.image.src}
                    width={item.image.width}
                    height={item.image.height}
                    alt={item.alt}
                    style={{ ["--ratio" as string]: item.image.width / item.image.height }}
                    className="h-auto w-[min(calc(100vw-1rem),calc((100dvh-1rem)*var(--ratio)))] rounded-lg sm:w-[min(calc(100vw-3rem),calc((100dvh-3rem)*var(--ratio)))]"
                  />
                )
              )}
              <Dialog.Close
                aria-label="Close"
                className="absolute top-3 right-3 inline-flex size-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              >
                <CloseIcon className="size-5" />
              </Dialog.Close>
              {n > 1 &&
                ([-1, 1] as const).map((by) => {
                  const Chevron = by < 0 ? ChevronLeftIcon : ChevronRightIcon
                  return (
                    <button
                      key={by}
                      type="button"
                      aria-label={by < 0 ? "Previous item" : "Next item"}
                      // A press here steps on; it must not reach the popup, where a press anywhere closes.
                      onClick={(e) => {
                        e.stopPropagation()
                        go(by)
                      }}
                      className={cn(
                        "absolute top-1/2 inline-flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none",
                        by < 0 ? "left-3" : "right-3"
                      )}
                    >
                      <Chevron className="size-5" />
                    </button>
                  )
                })}
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
      )}
      {showName && (
        <ScatterName
          name={name}
          as={nameAs}
          className={nameClassName}
          scatter={scatterName && n > 0}
          side={side}
          pileWidth={pileWidth}
          rests={rests}
          reach={reach}
          scale={s}
          font={font}
        />
      )}
    </div>
  )
}

/**
 * The name, one inline-block per letter. While the pile is hovered, focused or tapped open, each letter hops to its own spot
 * like a loose brick, then snaps back. Screen readers hear the whole name once. Transform only, so it runs on the compositor.
 */
function ScatterName({
  name,
  as: Tag,
  className,
  scatter: on,
  side,
  pileWidth,
  rests,
  reach,
  scale,
  font,
}: {
  name: string
  as: "h1" | "h2" | "p" | "span"
  className?: string
  scatter: boolean
  side: Direction
  pileWidth: number
  rests: { at: Rest[]; em: number } | null
  reach: number
  scale: number
  font: number
}) {
  const count = [...name].filter((char) => char !== " ").length
  const em = rests?.em ?? font * 16
  const at = rests?.at.length === count ? rests.at : guessRests(count, pileWidth, em, scale)
  const lands = placeLetters(side, at, em, pileWidth, reach, scale)
  let k = 0
  return (
    <Tag style={{ fontSize: `${font}rem` }} className={cn("whitespace-pre", className)}>
      <span className="sr-only">{name}</span>
      <span aria-hidden>
        {[...name].map((char, i) => {
          if (char === " ") return " "
          const j = k++
          const { x, y, rotate } = lands[j]
          return (
            <span
              key={i}
              data-lore-letter
              style={{ ["--scatter" as string]: `translate(${x}px,${y}px) rotate(${rotate}deg)`, transitionDelay: `${j * 12}ms` }}
              className={cn(
                "inline-block",
                on && [
                  "will-change-transform",
                  // Overshoots its spot and settles, so a letter seems to bounce into place.
                  "motion-safe:transition-transform motion-safe:duration-400 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                  "group-has-[[data-lore-pile]:hover]/lore:[transform:var(--scatter)]",
                  "group-has-[[data-lore-pile][data-fanned]]/lore:[transform:var(--scatter)]",
                  "group-has-[[data-lore-pile]:focus-within]/lore:[transform:var(--scatter)]",
                ]
              )}
            >
              {char}
            </span>
          )
        })}
      </span>
    </Tag>
  )
}
