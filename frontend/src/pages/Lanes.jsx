import { Link } from "react-router-dom";

const LANES = [
  {
    title: "Ontario ↔ Pennsylvania",
    text: "Cross-border freight between Ontario and Pennsylvania.",
  },
  {
    title: "Ontario ↔ US Midwest",
    text: "Ontario freight to and from Ohio, Indiana, Illinois, Minnesota, Nebraska, and Missouri.",
  },
  {
    title: "Ontario and Quebec ↔ Alberta",
    text: "GTA and Vaughan, and Montreal, to and from Calgary and Edmonton.",
  },
  {
    title: "Ontario ↔ Atlantic Canada and Quebec",
    text: "Ontario freight to and from New Brunswick, Nova Scotia, and Quebec, including cross-border connections.",
  },
];

export default function Lanes() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6" data-testid="lanes-page">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">MW Transport</p>
      <h1 className="font-condensed mt-3 text-4xl font-extrabold uppercase text-white">Freight lanes</h1>
      <p className="mt-4 text-slate-300">
        Recurring corridors for Majha Wala Transportation Inc. Call dispatch at (269) 325-1241 to confirm capacity on a lane.
      </p>
      <div className="mt-8 space-y-4">
        {LANES.map((lane) => (
          <section key={lane.title} className="rounded-lg border border-slate-800 bg-[#111827] p-5">
            <h2 className="text-lg font-semibold text-white">{lane.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{lane.text}</p>
          </section>
        ))}
      </div>
      <p className="mt-8 text-sm text-slate-400">
        <Link to="/services" className="text-orange-400">Back to services</Link>
        {" · "}
        <Link to="/equipment" className="text-orange-400">View equipment</Link>
      </p>
    </div>
  );
}
