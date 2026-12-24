# Prompts for your agent

Copy one of these into Claude Code, Cursor, Codex, v0, Lovable or any coding agent that can run commands in your project.
Change the parts in [brackets].

## 1. Add Lore to my portfolio

> Add Lore to my portfolio, next to my name at the top of the home page.
> Install it with `npx shadcn@latest add royquilor/lore/lore#v0.1.0 royquilor/lore/lore-skill#v0.1.0`, then read
> `.claude/skills/lore/SKILL.md` (or https://github.com/royquilor/lore/blob/v0.1.0/registry/lore-skill/SKILL.md) and follow it.
> Use the photos in [public/me]. Write the alt text from what's in each photo and show it to me before you finish.
> My name is [Your Name].

## 2. Add my things

> In my Lore, add:
> - a photo: [public/me/kyoto.jpg], "[me under an umbrella in Kyoto]"
> - my talk: [https://www.youtube.com/watch?v=XXXXXXXXXXX], thumbnail [public/me/talk.jpg]
> - a note titled "[Why I design]" that says: "[a few sentences]"
>
> Put [the talk] on top.

## 3. Change how it looks

> Make my Lore [bigger / open with the "spread" effect / keep the top photo in place / add a soft shadow].
> On phones it should open wherever there's room.

## 4. Something's missing

> One of my Lore items doesn't show. Check the browser console for a "Lore item" warning and fix the item it names.

## 5. Try it before using my own photos

> Add the Lore example to a new page at /lore-test so I can see how it works:
> `npx shadcn@latest add royquilor/lore/lore-example#v0.1.0`. Then show me the page.

## Tips

- The last item in the list is the one on top: it's what people see first. Put your best one there.
- 3 to 5 items reads best.
- Your agent should never need to edit the files in `components/lore/` to add your content. If it does, ask it why.
