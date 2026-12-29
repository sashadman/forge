export default function StyleTestPage() {
  return (
    <main className="page-shell p-10">
      <div className="mx-auto max-w-4xl rounded-[2rem] feature-panel p-10">
        <p className="rounded-full bg-ara-orange-fill px-5 py-2 text-sm font-bold uppercase tracking-wide text-ara-primary">
          Tailwind test
        </p>

        <h1 className="mt-8 text-6xl font-black tracking-tight">
          Blue and orange surfaces with navy text.
        </h1>

        <p className="mt-6 text-2xl text-ara-secondary">
          Check the button label, focus ring and hover state.
        </p>

        <button className="btn-primary mt-10">
          Primary button
        </button>
      </div>
    </main>
  )
}
