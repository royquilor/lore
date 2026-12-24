---
name: lore
description: Add, change or style Lore, the component that shows a small pile of personal things (photos, a YouTube video, a note) beside a person's name on their portfolio. Use when the user mentions Lore, wants to add personality to their portfolio or hero, or asks to add, remove or reorder their photos, video or note.
---

# Lore

Lore is a React component in `components/lore/`. It draws a small pile of things that say who someone is, next to their
name. Hover, focus or a tap fans the pile open and scatters the name's letters out of the way. A click opens an item full
screen. The person you're helping is often a designer who isn't technical: make the change, then tell them in plain words
what you did and where to look.

## Install (if `components/lore/` doesn't exist yet)

```bash
npx shadcn@latest add royquilor/lore/lore
```

It needs React 18+ and Tailwind CSS v4. If the project has no `components.json`, run `npx shadcn@latest init` first.

## Use it

```tsx
import { Lore, defineLore } from "@/components/lore"

const myLore = defineLore([
  // Bottom of the pile first. The LAST item is on top, so it's what people see first.
  { type: "note", title: "Why I design", body: ["I like making hard things feel easy."] },
  { type: "photo", image: { src: "/me/cornwall.jpg", width: 1200, height: 900 }, alt: "Me on a beach in Cornwall" },
  { type: "video", image: { src: "/me/talk.jpg", width: 1280, height: 720 }, alt: "My talk at Config", youtube: "dQw4w9WgXcQ" },
])

<Lore items={myLore} name="Ada Lovelace" nameAs="h1" direction="auto" />
```

Put item lists in their own file (e.g. `lib/lore.ts`) when there are more than two or three.

## Items

| type | fields | opens as |
|---|---|---|
| `photo` | `image`, `alt` | the photo, as large as the screen allows |
| `video` | `image` (thumbnail), `alt`, `youtube` (11-character id) | the YouTube video, played from youtube-nocookie.com |
| `note` | `title`, `body` (one string per paragraph), `paper?` (`"a5"` default, or `"a4"`) | a sheet of paper with the writing on it |

- `image` is `{ src, width, height }` in pixels. Get the real size of the file (e.g. `sips -g pixelWidth -g pixelHeight file.jpg` on a Mac, or `file file.png`); a wrong ratio squashes the thumbnail. In Next.js an imported image (`import me from "@/public/me.jpg"`) already has this shape: pass it as `image: me`.
- Put the user's pictures in `public/` (e.g. `public/me/`) and use `/me/name.jpg` as `src`. Resize big photos to about 1600px on the long side first.
- `youtube` is only the id: for `https://www.youtube.com/watch?v=dQw4w9WgXcQ` it is `dQw4w9WgXcQ`; for `https://youtu.be/dQw4w9WgXcQ` the same.
- 3 to 5 items reads best. At most 8 are drawn (the top 8).

## Props

| prop | default | what it does |
|---|---|---|
| `items` | required | the list above |
| `name` | required | the name beside the pile |
| `nameAs` | `"p"` | `"h1"` when Lore is the top of the page |
| `nameClassName` | | font, weight, colour of the name (size comes from `size`) |
| `effect` | `"fan"` | `fan`, `spread`, `cascade`, `shuffle`, `peel`, `orbit` |
| `direction` | `"right"` | `right`, `left`, `up`, `down`, or `auto` (opens where there's room; best on phones) |
| `size` | `"xs"` | `xs`, `sm`, `base`, `lg`, `xl` |
| `pinTop` | `false` | the top item stays put and the others come out from behind it |
| `shadow` | `false` | a soft shadow under each thumbnail |
| `showName` / `scatterName` | `true` | hide the name / keep its letters still |
| `notePaper` | flat paper | a component drawn behind an open note: `LorePaper` from the `lore-paper` add-on |
| `playKey` | | change the number to play the opening once (for demos) |
| `onHoverItem` | | `(index) => void` as a mouse moves onto an item |
| `className` | | classes for the outer row |

## Add-ons

- **Real-looking paper for notes:** `npx shadcn@latest add royquilor/lore/lore-paper`, then `import { LorePaper } from "@/components/lore/lore-paper"` and `<Lore notePaper={LorePaper} … />`. Needs WebGL2; without it the note stays flat paper.
- **An example to copy:** `npx shadcn@latest add royquilor/lore/lore-example` adds `components/lore-example.tsx` (Ada Lovelace's Lore). Its pictures load from jsDelivr (this repo, pinned to a tag), because a shadcn registry only carries text files. Replace them with the user's own, in `public/`, before going live.

## Rules

- **Always write items with `defineLore([...])`.** It throws a clear message for a wrong item while you build. Lore also checks every item itself and leaves out (with a console warning) any that fails, so if an item is missing, read the console.
- **Alt text is required** for photos and videos. Write what is actually in the picture, in the user's words if they gave any. Ask if you can't tell.
- **Never** put HTML in a note, add `dangerouslySetInnerHTML`, or loosen the checks in `lore-items.ts` (allowed `src`: `/…`, `./…`, `https://…`, `data:image/…`, `blob:`). Don't swap the YouTube player for another site's embed.
- Don't edit the files in `components/lore/` to change content or looks: use props and `nameClassName`. Edit them only when the user asks for new behaviour.
- To add an effect, add an entry to `effects` in `lore-effects.ts` (a `reach` and an `open(i, n)` that returns `{ x, y, rotate, delay? }`), then pass its key as `effect`.
- Lore is a client component (`"use client"`). It can sit inside a Server Component page.

## Check your work

1. Run the project and open the page. Hover the pile: it fans open and the letters scatter. Click each item: it opens full screen; arrow keys move between them; Escape closes.
2. The console has no "Lore item …" warnings.
3. On a narrow screen (or `direction="auto"`), the pile and letters stay on screen.
4. Tell the user what you added, and that the last item in the list is the one on top.

Made by Roy Quilor (https://royquilor.com). Public domain (CC0). Source: https://github.com/royquilor/lore
