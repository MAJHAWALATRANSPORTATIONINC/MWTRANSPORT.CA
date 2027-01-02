import { FAQ_ITEMS } from "@/data/faqPage";

export default function Faq() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6" data-testid="faq-page">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">MW Transport</p>
      <h1 className="font-condensed mt-3 text-4xl font-extrabold uppercase text-white">Frequently asked questions</h1>
      <p className="mt-4 text-slate-300">Answers below use the carrier details already published on this site.</p>
      <div className="mt-8 space-y-4">
        {FAQ_ITEMS.map((item) => (
          <section key={item.q} className="rounded-lg border border-slate-800 bg-[#111827] p-5">
            <h2 className="text-lg font-semibold text-white">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.a}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
