"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

const repo = "https://github.com/royquilor/lore"
const whyPost = "https://x.com/RoyQuilor/status/2135382897074819184"

const agentPrompt = `Add Lore to my portfolio, next to my name at the top of the home page.
Install it with \`npx shadcn@latest add royquilor/lore/lore royquilor/lore/lore-skill\`, then read
\`.claude/skills/lore/SKILL.md\` and follow it. Use the photos in public/me. My name is [Your Name].`

const installCommand = "npx shadcn@latest add royquilor/lore/lore"

const usage = `import { Lore, defineLore } from "@/components/lore"

const myLore = defineLore([
  { type: "note", title: "Why I design", body: ["I like making hard things feel easy."] },
  { type: "photo", image: { src: "/me/beach.jpg", width: 1200, height: 900 }, alt: "Me on a beach" },
])

<Lore items={myLore} name="Your Name" nameAs="h1" />`

/** A block of text to paste somewhere, with a button that copies it. */
function Snippet({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="relative rounded-lg bg-muted">
      <pre className="overflow-x-auto p-3 pr-10 font-mono text-xs leading-relaxed whitespace-pre-wrap">{text}</pre>
      <Button
        variant="ghost"
        size="icon-xs"
        className="absolute top-2 right-2"
        aria-label={copied ? `${label} copied` : `Copy ${label}`}
        onClick={async () => {
          await navigator.clipboard.writeText(text)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
    </div>
  )
}

function HowSheet() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="ghost" size="sm" className="text-muted-foreground" />}>How</SheetTrigger>
      <SheetContent side="left" className="overflow-y-auto data-[side=left]:sm:max-w-md">
        <SheetHeader>
          <SheetTitle>How to add Lore</SheetTitle>
          <SheetDescription>
            The feedback designers keep hearing about their portfolio is &ldquo;add some personality&rdquo;. Lore is a
            small pile of things that say who you are (photos, a talk, a note) beside your name. It fans open as people
            move close, and each item opens full screen.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-6 px-4 pb-6">
          <section className="flex flex-col gap-2">
            <h3 className="font-medium">With your agent</h3>
            <p className="text-muted-foreground">
              No code needed. Paste this into Claude Code, Cursor, Codex or any coding agent working in your project.
            </p>
            <Snippet label="prompt" text={agentPrompt} />
          </section>
          <section className="flex flex-col gap-2">
            <h3 className="font-medium">Yourself</h3>
            <p className="text-muted-foreground">
              Needs React 18+ and Tailwind CSS v4, in a project set up for shadcn.
            </p>
            <Snippet label="install command" text={installCommand} />
            <Snippet label="example" text={usage} />
          </section>
          <p className="text-muted-foreground">
            Every prop, the add-ons and more prompts are in the{" "}
            <a
              href={repo}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline underline-offset-4"
            >
              README on GitHub
            </a>
            . Free to use, CC0.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function ThemeMenu() {
  const { theme, setTheme } = useTheme()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" className="text-muted-foreground" />}>
        <SunIcon className="dark:hidden" />
        <MoonIcon className="hidden dark:block" />
        <span className="sr-only">Theme</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={theme} onValueChange={(v) => setTheme(String(v))}>
          <DropdownMenuRadioItem value="light">
            <SunIcon /> Light
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">
            <MoonIcon /> Dark
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">
            <MonitorIcon /> System
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-1.96c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.8 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

/** The site's name, why Lore exists and how to add it top left; the theme and the repo top right. */
export function SiteNav() {
  return (
    <>
      <header className="fixed top-4 left-4 z-10 flex items-center gap-1">
        <h1 className="px-2.5 text-sm font-medium">Lore</h1>
        <nav aria-label="About Lore" className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            nativeButton={false}
            render={<a href={whyPost} target="_blank" rel="noopener noreferrer" />}
          >
            Why
            <span className="sr-only"> (opens the post on X in a new tab)</span>
          </Button>
          <HowSheet />
        </nav>
      </header>
      <div className="fixed top-4 right-4 z-10 flex items-center gap-1">
        <ThemeMenu />
        <Button
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground"
          nativeButton={false}
          render={<a href={repo} target="_blank" rel="noopener noreferrer" />}
        >
          <GitHubMark />
          <span className="sr-only">Lore on GitHub (opens in a new tab)</span>
        </Button>
      </div>
    </>
  )
}
