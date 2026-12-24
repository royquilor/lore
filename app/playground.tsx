"use client"

import { useState } from "react"

import { Lore, effects, sizes, type EffectName, type Size } from "@/components/lore"
import { LorePaper } from "@/components/lore/lore-paper"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { exampleLore } from "@/registry/lore-example/lore-example"

const directions = ["auto", "right", "left", "up", "down"] as const
type Dir = (typeof directions)[number]
const effectItems = Object.entries(effects).map(([value, fx]) => ({ value, label: fx.name }))

/** One choice from a row of buttons. A press on the chosen one does nothing (a toggle group would clear it). */
function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <ToggleGroup
        variant="outline"
        size="sm"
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
    <div className="flex items-center gap-2">
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id}>{label}</Label>
    </div>
  )
}

/** The local test page's controls. Not part of what people install. */
export function Playground() {
  const [effect, setEffect] = useState<EffectName>("fan")
  const [size, setSize] = useState<Size>("base")
  const [direction, setDirection] = useState<Dir>("auto")
  const [pinTop, setPinTop] = useState(true)
  const [shadow, setShadow] = useState(true)
  const [paper, setPaper] = useState(true)
  const [playKey, setPlayKey] = useState<number>()

  return (
    <div className="flex flex-col gap-12">
      <div className="flex min-h-64 items-center">
        <Lore
          items={exampleLore}
          name="Ada Lovelace"
          nameAs="h1"
          effect={effect}
          size={size}
          direction={direction}
          pinTop={pinTop}
          shadow={shadow}
          playKey={playKey}
          notePaper={paper ? LorePaper : undefined}
        />
      </div>
      <Separator />
      <div className="flex flex-wrap items-end gap-6">
        <div className="flex flex-col gap-2">
          <span className="text-xs text-muted-foreground">Effect</span>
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
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <SwitchRow id="pin" label="Keep top in place" checked={pinTop} onChange={setPinTop} />
        <SwitchRow id="shadow" label="Shadow" checked={shadow} onChange={setShadow} />
        <SwitchRow id="paper" label="Paper shader (lore-paper)" checked={paper} onChange={setPaper} />
        <Button variant="outline" size="sm" onClick={() => setPlayKey(Date.now())}>
          Play
        </Button>
      </div>
    </div>
  )
}
