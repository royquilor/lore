import { Lore, defineLore } from "@/components/lore"

// An example to copy from: Ada Lovelace's Lore, made only of public-domain pictures and her own words (sources in CREDITS.md).
// Swap the pictures for your own (put them in /public), the alt text for what is really in them, and the name for yours.
// The pictures load from this repo through jsDelivr, so the example works as soon as it's installed. Yours go in /public
// with paths like "/me/photo.jpg". (A shadcn registry only carries text, so it can't copy pictures into your project.)
const pictures = "https://cdn.jsdelivr.net/gh/royquilor/lore@v0.1.0/public/demo/ada"

// Bottom of the pile first: the last item is on top, so it's what people see first.
export const exampleLore = defineLore([
  {
    type: "note",
    title: "From my Notes on the Analytical Engine (1843)",
    paper: "a4",
    body: [
      "The Analytical Engine weaves algebraical patterns just as the Jacquard-loom weaves flowers and leaves.",
      "Supposing, for instance, that the fundamental relations of pitched sounds in the science of harmony and of musical composition were susceptible of such expression and adaptations, the engine might compose elaborate and scientific pieces of music of any degree of complexity or extent.",
      "The Analytical Engine has no pretensions whatever to originate anything. It can do whatever we know how to order it to perform.",
    ],
  },
  {
    type: "photo",
    image: { src: `${pictures}/bernoulli.jpg`, width: 1200, height: 840 },
    alt: "My table of steps for the engine to compute Bernoulli numbers, from Note G (1843)",
  },
  {
    type: "photo",
    image: { src: `${pictures}/jacquard.jpg`, width: 795, height: 1200 },
    alt: "A portrait of Joseph Marie Jacquard woven in silk on a Jacquard loom from punched cards",
  },
  {
    type: "video",
    image: { src: `${pictures}/daguerreotype.jpg`, width: 740, height: 1018 },
    alt: "The Story of Ada Lovelace, a short film by the IET",
    youtube: "J7ITqnEmf-g",
  },
  {
    type: "photo",
    image: { src: `${pictures}/portrait.jpg`, width: 835, height: 1200 },
    alt: "My portrait, a watercolour by Alfred Edward Chalon, around 1840",
  },
])

export function LoreExample() {
  return <Lore items={exampleLore} name="Ada Lovelace" nameAs="h1" direction="auto" shadow pinTop />
}
