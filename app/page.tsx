import { Playground } from "./playground"

/** Local test page for Lore: the example, with menus for the props. Not part of what people install. */
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 pt-6 pb-44">
      <Playground />
    </main>
  )
}
