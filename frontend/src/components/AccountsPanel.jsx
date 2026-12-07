import { Wallet, PlusCircle, FileSpreadsheet } from 'lucide-react';

export default function AccountsPanel({
  accounts,
  isAuthenticated,
  onSeedAccounts,
  onDeposit,
  onInspectLedger,
  selectedAccount,
  ledgerEntries,
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Wallet className="w-4 h-4 text-indigo-400" />
            <span>Live Accounts</span>
          </h2>
          <button
            onClick={onSeedAccounts}
            disabled={!isAuthenticated}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 cursor-pointer disabled:opacity-40"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Seed Demo</span>
          </button>
        </div>

        {/* Account List */}
        {!isAuthenticated ? (
          <div className="text-xs text-slate-500 text-center py-8">
            Click <strong className="text-slate-300">Connect Demo Session</strong> in the top bar to load accounts.
          </div>
        ) : accounts.length === 0 ? (
          <div className="text-xs text-slate-500 text-center py-8">
            No accounts yet. Click <strong className="text-indigo-400">Seed Demo</strong> above to create Alice &amp; Bob.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {accounts.map((acc) => {
              const isSelected = selectedAccount === acc.accountNumber;
              return (
                <div
                  key={acc.id || acc.accountNumber}
                  onClick={() => onInspectLedger(acc.accountNumber)}
                  className={`p-3 rounded-lg border transition cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-500/60'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white font-mono">
                        {acc.accountNumber}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {acc.ownerName} &bull; {acc.currency}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold font-mono text-emerald-400">
                        ${Number(acc.balance).toFixed(2)}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeposit(acc.accountNumber, 500);
                        }}
                        className="text-[10px] text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
                      >
                        + Deposit $500
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Double-Entry Ledger Preview */}
        {selectedAccount && (
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
              <span className="flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-400" />
                Journal: {selectedAccount}
              </span>
              <span className="text-slate-500">{ledgerEntries.length} entries</span>
            </div>
            {ledgerEntries.length === 0 ? (
              <div className="text-[11px] text-slate-500">No ledger entries yet for this account.</div>
            ) : (
              <div className="space-y-1 max-h-28 overflow-y-auto font-mono text-[10px]">
                {ledgerEntries.slice(0, 6).map((entry) => (
                  <div key={entry.id} className="flex justify-between items-center py-0.5 border-b border-slate-900">
                    <span
                      className={`font-bold ${
                        entry.entryType === 'CREDIT' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {entry.entryType}
                    </span>
                    <span className="text-slate-300">${Number(entry.amount).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Invariant Footer */}
      <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-0.5">
        <div className="font-semibold text-slate-300">Double-Entry Invariant</div>
        <div className="font-mono text-indigo-300">&Sigma; Debits &minus; &Sigma; Credits = 0.00</div>
      </div>
    </div>
  );
}