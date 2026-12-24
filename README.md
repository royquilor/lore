# Lore

Your backstory, next to your name.

The portfolio feedback designers keep hearing is "add some personality". Lore is a small pile of things that say who you
are (photos, a talk, a note) beside your name. It fans open as someone moves close, your name's letters scatter out of the
way, and each item opens full screen.

<!-- TODO: demo GIF -->

## Add it with your agent

You don't need to write code. Paste this into Claude Code, Cursor, Codex or any coding agent working in your project:

> Add Lore to my portfolio, next to my name at the top of the home page.
> Install it with `npx shadcn@latest add royquilor/lore/lore royquilor/lore/lore-skill`, then read
> `.claude/skills/lore/SKILL.md` and follow it. Use the photos in public/me. My name is [Your Name].

More prompts (add a video, write a note, change the effect, fix a missing item): [docs/prompts.md](docs/prompts.md).

## Add it yourself

Needs React 18+ and Tailwind CSS v4, in a project set up for shadcn (`npx shadcn@latest init`). Works with Next.js, Vite and
others.

```bash
npx shadcn@latest add royquilor/lore/lore
```

```tsx
import { Lore, defineLore } from "@/components/lore"

const myLore = defineLore([
  // Bottom of the pile first: the last item is on top.
  { type: "note", title: "Why I design", body: ["I like making hard things feel easy."] },
  { type: "photo", image: { src: "/me/cornwall.jpg", width: 1200, height: 900 }, alt: "Me on a beach in Cornwall" },
  { type: "video", image: { src: "/me/talk.jpg", width: 1280, height: 720 }, alt: "My talk at Config", youtube: "dQw4w9WgXcQ" },
])

export function Hero() {
  return <Lore items={myLore} name="Ada Lovelace" nameAs="h1" direction="auto" />
}
```

### Items

| type | fields |
|---|---|
| `photo` | `image: { src, width, height }`, `alt` |
| `video` | `image` (thumbnail), `alt`, `youtube` (the 11-character video id) |
| `note` | `title`, `body` (one string per paragraph), `paper?: "a5" \| "a4"` |

### Props

| prop | default | |
|---|---|---|
| `items`, `name` | required | |
| `effect` | `"fan"` | `fan`, `spread`, `cascade`, `shuffle`, `peel`, `orbit` |
| `direction` | `"right"` | `right`, `left`, `up`, `down`, `auto` |
| `size` | `"xs"` | `xs`, `sm`, `base`, `lg`, `xl` |
| `pinTop` | `false` | the top item stays put, the rest come out from behind it |
| `shadow` | `false` | soft shadow under each thumbnail |
| `nameAs` | `"p"` | `h1` when it's the top of the page |
| `nameClassName`, `className` | | styling |
| `showName`, `scatterName` | `true` | |
| `notePaper` | flat paper | pass `LorePaper` from the `lore-paper` add-on for real-looking paper |
| `playKey`, `onHoverItem` | | demos, sounds |

### Add-ons

| item | adds |
|---|---|
| `royquilor/lore/lore-paper` | Real-looking paper behind an open note (Paper Shaders, WebGL2, falls back to flat). Then `<Lore notePaper={LorePaper} />` |
| `royquilor/lore/lore-example` | Ada Lovelace's Lore, made of public-domain pictures and her own words, to copy from |
| `royquilor/lore/lore-skill` | A guide for your coding agent, in `.claude/skills/lore/` |

Full reference: [registry/lore-skill/SKILL.md](registry/lore-skill/SKILL.md) (written for agents, readable by people).

## Safe by default

- Every item is checked before it's drawn. A wrong one is left out and the console says why; `defineLore` throws while you build.
- Pictures only load from your site, `https://`, or the browser itself. No `javascript:` or other odd addresses.
- A video is only a YouTube id, played from youtube-nocookie.com in a sandboxed frame. Notes are plain text, never HTML.
- No tracking, no network calls except the pictures and video you give it. One dependency besides React: Base UI, the same primitives shadcn/ui's Base style is built on, for the accessible full-screen dialog.

## Accessible

Every item is a button with a label. It opens on keyboard focus as well as hover. Arrow keys move between items full
screen, Escape closes, screen readers hear your name once, and movement is switched off for people who ask for reduced
motion.

## Licence

[CC0 1.0](LICENSE): public domain. Use it, change it, sell it, no credit needed. If you like it, a mention is lovely.
The example's pictures are public domain too: sources in [CREDITS.md](CREDITS.md).

Made by [Roy Quilor](https://royquilor.com) ([@RoyQuilor](https://x.com/RoyQuilor)).
