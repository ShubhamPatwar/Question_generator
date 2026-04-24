import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MathMint — Generate CBSE Maths Questions in Seconds" },
      {
        name: "description",
        content:
          "An AI-assisted question authoring tool for CBSE Mathematics teachers (Grades 6–9). Generate, review, approve and export.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-20">
      <div className="text-center">
        <span className="inline-block rounded-full bg-secondary text-secondary-foreground px-3 py-1 text-xs font-medium">
          For CBSE Mathematics teachers · Grades 6–9
        </span>
        <h1 className="mt-6 text-4xl md:text-5xl font-bold tracking-tight text-foreground">
          Build a better question bank,{" "}
          <span className="text-primary">faster</span>.
        </h1>
        <p className="mt-5 text-lg text-muted-foreground max-w-2xl mx-auto">
          Generate curriculum-aligned questions targeted at common student
          errors. Review, edit and approve — then export your bank whenever you
          need it.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Teacher Login →
          </Link>
          <Link
            to="/bank"
            className="inline-flex items-center justify-center rounded-md border border-border bg-card px-5 py-2.5 text-sm font-medium hover:bg-secondary transition-colors"
          >
            View Question Bank
          </Link>
        </div>
      </div>

      <div className="mt-16 grid md:grid-cols-3 gap-4">
        {[
          {
            t: "Targeted to errors",
            d: "Each question highlights the typical mistake students make on that sub-topic.",
          },
          {
            t: "Review-first workflow",
            d: "Approve, reject, regenerate or edit — nothing reaches your bank without your nod.",
          },
          {
            t: "Export anytime",
            d: "Download your approved bank as JSON or CSV for printing or LMS upload.",
          },
        ].map((c) => (
          <div
            key={c.t}
            className="rounded-xl border border-border bg-card p-5"
          >
            <h3 className="font-semibold text-foreground">{c.t}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{c.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
