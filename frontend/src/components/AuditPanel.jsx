import { Scale, Play } from 'lucide-react';

export default function AuditPanel({
  auditRecords,
  isAuthenticated,
  onRunAudit,
  isAuditing,
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-3">
          <div className="h-9 w-9 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">
              Automated Reconciliation &amp; Audit Engine
            </h2>
            <p className="text-xs text-slate-400">
              Verifies initial balance + &Sigma; credits &minus; &Sigma; debits = recorded balance
            </p>
          </div>
        </div>

        <button
          onClick={onRunAudit}
          disabled={!isAuthenticated || isAuditing}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition shadow-md shadow-indigo-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-40"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{isAuditing ? 'Auditing...' : 'Trigger Full System Audit'}</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
            <tr>
              <th className="py-2.5 px-3">Account</th>
              <th className="py-2.5 px-3">Recorded Balance</th>
              <th className="py-2.5 px-3">Calculated Balance</th>
              <th className="py-2.5 px-3">Discrepancy</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Audited At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 font-mono">
            {auditRecords.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="text-center py-6 text-slate-500 font-sans text-xs"
                >
                  Click &ldquo;Trigger Full System Audit&rdquo; to reconcile all ledger accounts.
                </td>
              </tr>
            ) : (
              auditRecords.map((r) => {
                const accountLabel =
                  r.account?.accountNumber ||
                  (r.account?.id ? `${r.account.id.slice(0, 8)}...` : null) ||
                  (r.accountId ? `${r.accountId.slice(0, 8)}...` : r.id?.slice(0, 8));

                const matched = r.status === 'MATCHED';

                return (
                  <tr key={r.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 px-3 text-slate-200 font-semibold">
                      {accountLabel}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">
                      ${Number(r.recordedBalance).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">
                      ${Number(r.calculatedBalance).toFixed(2)}
                    </td>
                    <td
                      className={`py-2.5 px-3 font-bold ${
                        Number(r.discrepancyAmount) === 0
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      ${Number(r.discrepancyAmount).toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          matched
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 text-[10px]">
                      {r.reconciledAt
                        ? new Date(r.reconciledAt).toLocaleTimeString()
                        : '—'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}