export const Field = ({ label, children, required }) => (
  <label className="block">
    <span className="font-mono-accent mb-2 block text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-400">
      {label} {required && <span className="text-orange-500">*</span>}
    </span>
    {children}
  </label>
);

export const inputCls = "mw-input";
