const STYLES = {
  COMPLETED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  MATCHED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  CLOSED: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  CREDIT: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  PENDING: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  HALF_OPEN: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  FAILED: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  DISCREPANCY_DETECTED: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  OPEN: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  DEBIT: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const style = STYLES[key] || 'bg-slate-800 text-slate-300 border-slate-700';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold font-mono border ${style}`}
>
      {key || 'UNKNOWN'}
    </span>
  );
}