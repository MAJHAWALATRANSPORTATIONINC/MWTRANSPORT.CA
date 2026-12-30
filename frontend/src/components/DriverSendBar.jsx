export default function DriverSendBar({
  labels,
  busy,
  message,
  error,
  onSave,
  onSend,
  onShare,
  testid,
}) {
  return (
    <div className="mt-8 space-y-3" data-testid={testid}>
      <button
        type="button"
        onClick={onSave}
        disabled={busy}
        data-testid={`${testid}-save`}
        className="font-condensed w-full rounded-md border border-slate-600 py-3 text-sm font-bold uppercase tracking-wider text-slate-100 disabled:opacity-60"
      >
        {labels.savePdf}
      </button>
      <button
        type="button"
        onClick={onSend}
        disabled={busy}
        data-testid={`${testid}-send`}
        className="font-condensed w-full rounded-md bg-orange-600 py-4 text-sm font-bold uppercase tracking-wider text-white disabled:opacity-60"
      >
        {labels.sendDispatch}
      </button>
      {error && (
        <button
          type="button"
          onClick={onShare}
          data-testid={`${testid}-share-fallback`}
          className="font-condensed w-full rounded-md border border-orange-700 py-3 text-sm font-bold uppercase tracking-wider text-orange-400"
        >
          {labels.shareFallback}
        </button>
      )}
      {message && <p className="text-sm text-emerald-300" data-testid={`${testid}-message`}>{message}</p>}
      {error && <p className="text-sm text-orange-400" data-testid={`${testid}-error`}>{error}</p>}
    </div>
  );
}
