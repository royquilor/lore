# Lore: working on this repo

This repo is a shadcn registry for the Lore component, plus a small Next.js app to try it locally. People install from it
with `npx shadcn@latest add royquilor/lore/<item>`; the CLI reads `registry.json` at the root.

**Using Lore in a project** (not changing it)? Read `registry/lore-skill/SKILL.md` instead.

## Layout

| path | what |
|---|---|
| `registry.json` | the items people can install: `lore`, `lore-paper`, `lore-example`, `lore-skill` |
| `registry/lore/` | the component. `lore.tsx` (installs as `components/lore/index.tsx`), `lore-items.ts` (types + checks), `lore-effects.ts`, `lore-note.tsx`, `lore-icons.tsx` |
| `registry/lore-paper/` | add-on: Paper Shaders paper behind an open note, passed in as `notePaper` |
| `registry/lore-example/` | Ada Lovelace's Lore, pictures in `public/demo/ada/` (sources in `CREDITS.md`) |
| `registry/lore-skill/SKILL.md` | the guide installed into a user's project for their agent. Keep it in step with the props |
| `docs/prompts.md` | copy-paste prompts for designers |
| `app/`, `components/ui/` | local playground (`npm run dev`, port 3477) built from shadcn/ui. Not installed by anyone |

## Two kinds of code, two sets of rules

**`registry/` (what people install)** must work in any React + Tailwind v4 project, with or without shadcn:

- No `next/*` imports. Plain `<img>`, plain SVG icons (`lore-icons.tsx`).
- Imports between Lore's files are relative (`./lore-items`). The only alias is `@/lib/utils` (shadcn rewrites it).
- Built on **Base UI** directly (`@base-ui/react`), the same primitives shadcn/ui's Base style uses. Not on `components/ui/*`: a user's shadcn Dialog may be the Radix version, with a different API, and Lore's full-screen view would break.
- Dependencies: React and `@base-ui/react` in core; each add-on may bring one (`lore-paper` brings `@paper-design/shaders-react`). Ask before adding one.
- Theme colours fall back when shadcn variables are missing (`bg-[var(--muted,#f4f4f5)]`). The note's paper colours are fixed hex on purpose: it's a sheet of paper in both themes.

**`app/` (the playground)** follows the studio's shadcn rules, like royquilor:

- Search `components/ui` before writing markup. Add primitives with `npx shadcn@latest add <name>` (style `base-nova`). Do not rebuild them.
- Semantic tokens (`bg-background`, `text-muted-foreground`), no raw palettes. Layout with `flex` / `grid` and `gap-*`, not `space-y-*`. No new `.css` files.
- After UI changes, list any new `components/ui` files, hex colours and arbitrary classes.

## Rules for both

- **Security:** every item goes through `safeItems` before it's drawn. Never render item text as HTML. Don't widen `isSafeSrc` or the YouTube id check without a reason written in the code.
- **Accessibility:** every item is a labelled button; opening works on focus; the name is read once (`sr-only` + `aria-hidden` letters); motion sits behind `motion-safe:`.
- A new prop means: its doc comment, the README props table, and SKILL.md's props table.
- Licence is CC0. Only add pictures that are CC0, public domain or made for this repo, with a row in `CREDITS.md`. Not Unsplash or Pexels.

## Before you commit

```bash
npx tsc --noEmit && npx eslint registry app && npm run build && npx shadcn@latest build
```

Then try an install into a fresh project from the built file: `npx shadcn@latest add <path>/public/r/lore.json`.
`public/r/` is build output and isn't committed.
