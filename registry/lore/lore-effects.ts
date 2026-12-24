// How the pile opens while it is hovered, focused or tapped. An effect only says where each item goes (a move, a tilt, an
// optional delay); the pile at rest, the name and the full-screen view are the same for every effect.
// To add one: add an entry below, then pass its key as `effect`.

/** `x` and `y` in px from the item's resting spot, as for a pile opening to the right (negative `y` is up); `rotate` in degrees. */
export type Pose = { x: number; y: number; rotate: number; delay?: number }

export type Effect = {
  name: string
  /** One line on how it looks, for menus and for agents choosing one. */
  note: string
  /** How far right of the pile's left edge the open items reach, in px at size `xs`. The name's letters land past it. */
  reach: number
  /** Where item `i` of `n` goes, opening to the right. It pivots on its bottom-left corner. Other directions are worked out from this. */
  open: (i: number, n: number) => Pose
}

const at = (x: number, y: number, rotate = 0, delay?: number): Pose => ({ x: Math.round(x), y: Math.round(y), rotate, delay })
// -1 .. 1 across the items, 0 in the middle.
const across = (i: number, n: number) => (n < 2 ? 0 : (i - (n - 1) / 2) / ((n - 1) / 2))

export const effects = {
  fan: {
    name: "Fan",
    note: "A hand of cards: spreads into an arc from the bottom-left corner, the middle card highest.",
    reach: 150,
    open: (i, n) => {
      const a = across(i, n)
      return at(i * 26, -6 - 4 * (1 - a * a), a * 12)
    },
  },
  spread: {
    name: "Spread",
    note: "Laid flat in a row, straight and even, like prints on a table. The widest reach.",
    reach: 235,
    open: (i) => at(i * 46, -4, 0, i * 20),
  },
  cascade: {
    name: "Cascade",
    note: "A staircase that climbs to the right; each item lands a beat after the one before.",
    reach: 170,
    open: (i) => at(i * 30, -4 - i * 5, 0, i * 55),
  },
  shuffle: {
    name: "Shuffle",
    note: "Stays a pile but riffles: items hop alternately up and tilted, as if thumbed through.",
    reach: 90,
    open: (i) => at(i * 9, i % 2 ? -16 : -2, i % 2 ? 9 : -9, i * 30),
  },
  peel: {
    name: "Peel",
    note: "The top item slides off first, then the next, like dealing from a deck. Ends nearly flat.",
    reach: 145,
    open: (i, n) => at(14 + i * 20, -3, 3 + i * 1.5, (n - 1 - i) * 50),
  },
  orbit: {
    name: "Orbit",
    note: "The items swing round a small ellipse, each on its own point of the loop.",
    reach: 150,
    open: (i, n) => {
      const angle = -Math.PI / 2 + (i / n) * Math.PI * 2
      return at(52 + 52 * Math.cos(angle), -8 + 12 * Math.sin(angle))
    },
  },
} satisfies Record<string, Effect>

export type EffectName = keyof typeof effects
