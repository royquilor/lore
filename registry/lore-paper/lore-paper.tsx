"use client"

import { useEffect, useState } from "react"
import { PaperTexture } from "@paper-design/shaders-react"

/**
 * Real-looking paper for an open Lore note: a still frame of Paper Shaders' `PaperTexture` on a canvas, drawn only while
 * the note is open. Where WebGL2 is missing it draws nothing and the note keeps its flat paper colour.
 *
 *     import { LorePaper } from "@/components/lore/lore-paper"
 *     <Lore items={myLore} name="Ada Lovelace" notePaper={LorePaper} />
 */
export function LorePaper() {
  // Until WebGL2 is known to work (and where it doesn't), draw nothing.
  const [webgl, setWebgl] = useState(false)
  useEffect(() => {
    const probe = document.createElement("canvas")
    const gl = probe.getContext("webgl2")
    // Give the context back at once: a page may only hold a few.
    gl?.getExtension("WEBGL_lose_context")?.loseContext()
    const ok = !!gl
    const id = requestAnimationFrame(() => setWebgl(ok))
    return () => cancelAnimationFrame(id)
  }, [])
  if (!webgl) return null
  return (
    <PaperTexture
      aria-hidden
      colorBack="#fbf8f1"
      colorPaper="#fbf8f1"
      colorShadow="#d9d0bd"
      folds={0}
      roughness={0}
      fiber={0}
      drops={0}
      speed={0}
      minPixelRatio={1}
      maxPixelCount={1_200_000}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    />
  )
}
