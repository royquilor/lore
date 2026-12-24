"use client"

import { useEffect, useRef, useState } from "react"

import { Lore, effects, sizes, type EffectName, type Size } from "@/components/lore"
import { LorePaper } from "@/components/lore/lore-paper"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { exampleLore } from "@/registry/lore-example/lore-example"

const directions = ["auto", "right", "left", "up", "down"] as const
type Dir = (typeof directions)[number]
const effectItems = Object.entries(effects).map(([value, fx]) => ({ value, label: fx.name }))

/** One choice from a row of buttons. A press on the chosen one does nothing (a toggle group would clear it). */
function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <ToggleGroup
        variant="outline"
        spacing={0}
        aria-label={label}
        value={[value]}
        onValueChange={(next) => {
          const picked = options.find((o) => next.includes(o) && o !== value)
          if (picked) onChange(picked)
        }}
      >
        {options.map((o) => (
          <ToggleGroupItem key={o} value={o} className="capitalize">
            {o}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

function SwitchRow({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex h-8 items-center gap-2">
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id}>{label}</Label>
    </div>
  )
}

/** True while a horizontal scroller has more to show on its right, to fade that edge. */
function useMoreToRight<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [more, setMore] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
    check()
    el.addEventListener("scroll", check, { passive: true })
    const resize = new ResizeObserver(check)
    resize.observe(el)
    return () => {
      el.removeEventListener("scroll", check)
      resize.disconnect()
    }
  }, [])
  return [ref, more] as const
}

/** The local test page's controls. Not part of what people install. */
export function Playground() {
  const [effect, setEffect] = useState<EffectName>("fan")
  const [size, setSize] = useState<Size>("base")
  const [direction, setDirection] = useState<Dir>("auto")
  const [pinTop, setPinTop] = useState(true)
  const [shadow, setShadow] = useState(true)
  const [paper, setPaper] = useState(true)
  const [dockRef, moreToRight] = useMoreToRight<HTMLDivElement>()

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex min-h-64 flex-1 items-center justify-center">
        <Lore
          items={exampleLore}
          name="Ada Lovelace"
          nameAs="h1"
          effect={effect}
          size={size}
          direction={direction}
          pinTop={pinTop}
          shadow={shadow}
          notePaper={paper ? LorePaper : undefined}
        />
      </div>
      {/* Controls docked to the bottom of the window: one row that scrolls sideways when the window is too narrow,
          with the right edge faded while there's more to see. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-10 flex justify-center px-4">
        <div
          ref={dockRef}
          className={cn(
            "pointer-events-auto flex max-w-full items-center gap-x-8 overflow-x-auto rounded-xl bg-popover/90 p-4 text-popover-foreground backdrop-blur [scrollbar-width:none] *:shrink-0",
            moreToRight && "mask-r-from-80%",
          )}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Effect</span>
            <Select items={effectItems} value={effect} onValueChange={(v) => v && setEffect(v as EffectName)}>
              <SelectTrigger className="w-36" aria-label="Effect">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {effectItems.map((fx) => (
                  <SelectItem key={fx.value} value={fx.value}>
                    {fx.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Choice label="Size" options={Object.keys(sizes) as Size[]} value={size} onChange={setSize} />
          <Choice label="Direction" options={directions} value={direction} onChange={setDirection} />
          <SwitchRow id="pin" label="Keep top in place" checked={pinTop} onChange={setPinTop} />
          <SwitchRow id="shadow" label="Shadow" checked={shadow} onChange={setShadow} />
          <SwitchRow id="paper" label="Paper" checked={paper} onChange={setPaper} />
        </div>
      </div>
    </div>
  )
}
