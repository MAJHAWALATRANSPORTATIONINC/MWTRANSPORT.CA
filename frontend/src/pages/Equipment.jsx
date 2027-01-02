import { Link } from "react-router-dom";

const FACTS = [
  "53-foot dry van trailers for palletized, boxed, and floor-loaded general freight.",
  "Power-only and drop-and-hook capability.",
  "ELD-equipped power units.",
  "CTPAT-approved Canada–USA cross-border carrier.",
  "$750,000 BIPD insurance.",
  "USDOT 4163476 and MC 1600290.",
  "Temperature-controlled capacity is available on selected loads.",
];

export default function Equipment() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6" data-testid="equipment-page">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">MW Transport</p>
      <h1 className="font-condensed mt-3 text-4xl font-extrabold uppercase text-white">53-foot dry van equipment</h1>
      <p className="mt-4 text-slate-300">
        Majha Wala Transportation Inc. runs a 53-foot dry van fleet for general freight across Canada and the United States.
      </p>
      <section className="mt-8 rounded-lg border border-slate-800 bg-[#111827] p-5">
        <h2 className="text-lg font-semibold text-white">Standard 53-foot dry van dimensions</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          These are standard published dimensions for a typical 53-foot dry van, not a custom measurement of every trailer.
        </p>
        <ul className="mt-4 space-y-2 text-sm text-slate-300">
          <li>Interior length: about 52 ft 6 in</li>
          <li>Interior width: about 98 to 100 in</li>
          <li>Interior height: about 108 to 110 in</li>
          <li>Typical capacity: about 26 standard pallets, roughly 3,800 cubic feet</li>
        </ul>
      </section>
      <ul className="mt-6 space-y-3">
        {FACTS.map((fact) => (
          <li key={fact} className="rounded-lg border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-200">{fact}</li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-slate-400">
        <Link to="/services" className="text-orange-400">Back to services</Link>
        {" · "}
        <Link to="/lanes" className="text-orange-400">View lanes</Link>
      </p>
    </div>
  );
}
