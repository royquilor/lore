// What can go in a Lore, and the checks every item passes before it is drawn.
//
// An item is one small thing that says something about the person: a photo, a video, a note. Each has a `type`, so an agent
// (or a person) can tell at a glance what it is and which fields it needs. Bottom of the pile first: the LAST item is on top.

/**
 * A picture: its address and its size in pixels. The size keeps the thumbnail at the picture's own shape, so nothing is
 * stretched. In Next.js an imported image (`import me from "./me.jpg"`) already has this shape and can be passed as is.
 */
export type LoreImage = { src: string; width: number; height: number }

/** A photo. Opens full screen. */
export type LorePhoto = { type: "photo"; image: LoreImage; alt: string }

/**
 * A YouTube video. The picture is its thumbnail (shown 16:9); it opens the video full screen, played from
 * youtube-nocookie.com. `youtube` is the video's 11-character id (the part after `v=`), never a whole URL.
 */
export type LoreVideo = { type: "video"; image: LoreImage; alt: string; youtube: string }

/** A page of writing: a paper thumbnail that opens as an A5 (default) or A4 sheet. Plain text only, one string per paragraph. */
export type LoreNote = { type: "note"; title: string; body: string[]; paper?: "a4" | "a5"; alt?: string }

export type LoreItem = LorePhoto | LoreVideo | LoreNote

/** The most items a Lore draws. A pile of more than this stops reading as a pile. */
export const MAX_ITEMS = 8

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/

/**
 * Only addresses a picture can safely come from: a path on the same site (`/me.jpg`, `./me.jpg`), `http(s)://`, or a picture
 * made in the browser (`data:image/…`, `blob:`). Anything else (`javascript:`, `file:` …) is refused.
 */
export function isSafeSrc(src: unknown): src is string {
  if (typeof src !== "string" || src.trim() === "") return false
  const s = src.trim().toLowerCase()
  if (s.startsWith("/") && !s.startsWith("//")) return true
  if (s.startsWith("./") || s.startsWith("../")) return true
  return s.startsWith("https://") || s.startsWith("http://") || s.startsWith("data:image/") || s.startsWith("blob:")
}

const isImage = (v: unknown): v is LoreImage => {
  const i = v as LoreImage
  return !!i && isSafeSrc(i.src) && Number.isFinite(i.width) && Number.isFinite(i.height) && i.width > 0 && i.height > 0
}

const text = (v: unknown) => typeof v === "string" && v.trim() !== ""

/** What is wrong with one item, in words a person can act on, or `null` when it is fine. */
export function problemWith(item: unknown, index = 0): string | null {
  const at = `Lore item ${index + 1}`
  const it = item as LoreItem
  if (!it || typeof it !== "object") return `${at}: not an object.`
  switch (it.type) {
    case "photo":
      if (!isImage(it.image)) return `${at} (photo): \`image\` needs a safe \`src\` and a \`width\` and \`height\` in pixels.`
      if (!text(it.alt)) return `${at} (photo): \`alt\` is required. Describe the photo for people who can't see it.`
      return null
    case "video":
      if (!isImage(it.image)) return `${at} (video): \`image\` (the thumbnail) needs a safe \`src\`, \`width\` and \`height\`.`
      if (!text(it.alt)) return `${at} (video): \`alt\` is required. Say what the video is.`
      if (typeof it.youtube !== "string" || !YOUTUBE_ID.test(it.youtube))
        return `${at} (video): \`youtube\` must be the 11-character video id (e.g. "dQw4w9WgXcQ"), not a URL.`
      return null
    case "note":
      if (!text(it.title)) return `${at} (note): \`title\` is required.`
      if (!Array.isArray(it.body) || !it.body.every((p) => typeof p === "string"))
        return `${at} (note): \`body\` must be a list of paragraphs (strings).`
      if (it.paper && it.paper !== "a4" && it.paper !== "a5") return `${at} (note): \`paper\` is "a4" or "a5".`
      return null
    default:
      return `${at}: unknown \`type\` "${String((it as { type?: unknown }).type)}". Use "photo", "video" or "note".`
  }
}

/**
 * Keeps the items that pass the checks, in order, and at most `MAX_ITEMS` of them (the top of the pile is kept). The
 * component runs this on whatever it is given, so a bad item is left out rather than drawn, and the console says why.
 */
export function safeItems(items: readonly unknown[]): LoreItem[] {
  const ok: LoreItem[] = []
  items.forEach((item, i) => {
    const problem = problemWith(item, i)
    if (problem) console.warn(problem)
    else ok.push(item as LoreItem)
  })
  return ok.slice(-MAX_ITEMS)
}

/**
 * Write your items with this: it checks them as you go and throws a clear message for the first one that is wrong, so a
 * mistake shows up while you build instead of as a missing item on the live site.
 *
 *     export const myLore = defineLore([
 *       { type: "photo", image: { src: "/me/beach.jpg", width: 1200, height: 900 }, alt: "Me on a beach in Cornwall" },
 *       { type: "note", title: "Why I design", body: ["I like making hard things feel easy."] },
 *     ])
 */
export function defineLore<const T extends readonly LoreItem[]>(items: T): T {
  items.forEach((item, i) => {
    const problem = problemWith(item, i)
    if (problem) throw new Error(problem)
  })
  return items
}
