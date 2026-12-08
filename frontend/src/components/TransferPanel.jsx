import { useState } from 'react';
import { ArrowRightLeft, Zap , RefreshCw, Send } from'lucide-react';

function generateIdempotencyKey() {
  return `idem-${crypto.randomUUID()}`;
}

export default function TransferPanel({ 
    accounts,
    isAuthenticated,
    onStressTest,
    isSubmitting,
    onTransfer 
}) {
    const [fromAccount, setFromAccount] = useState('ACC-ALICE-01');
    const [toAccount, setToAccount] = useState('ACC-BOB-02');
    const [amount, setAmount] = useState(`100.0`);
    const [idempotencyKey, setIdempotencyKey] = useState(generateIdempotencyKey());

    const handleSubmit = async (e) => {
        e.preventDefault();
        const numericAmount = parseFloat(amount);
        if( !fromAccount || !toAccount || isNaN(numericAmount) || numericAmount <= 0 ){
            return;
        }
    const ok = await onTransfer({
        fromAccountNumber: fromAccount.trim(),
        toAccountNumber: toAccount.trim(),
        amount: numericAmount,
        idempotencyKey,
    });
    if(ok) {
        setIdempotencyKey(generateIdempotencyKey());
    }
    };

     return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
            <span>Execute Transfer</span>
          </h2>
          <span className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
            @Version + Retry
          </span>
        </div>
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">From Account</label>
              <input
                type="text"
                list="account-options"
                value={fromAccount}
                onChange={(e) => setFromAccount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:border-indigo-500 outline-none"
                placeholder="ACC-ALICE-01"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">To Account</label>
              <input
                type="text"
                list="account-options"
                value={toAccount}
                onChange={(e) => setToAccount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:border-indigo-500 outline-none"
                placeholder="ACC-BOB-02"
                required
              />
            </div>
          </div>
          <datalist id="account-options">
            {accounts.map((acc) => (
              <option key={acc.id || acc.accountNumber} value={acc.accountNumber}>
                {acc.ownerName} (${Number(acc.balance).toFixed(2)})
              </option>
            ))}
          </datalist>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Amount ($)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:border-indigo-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Idempotency Key</label>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={idempotencyKey}
                  onChange={(e) => setIdempotencyKey(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-[10px] text-slate-300 font-mono focus:border-indigo-500 outline-none"
                  required
                />
                <button
                  type="button"
                  title="Generate new UUID key"
                  onClick={() => setIdempotencyKey(generateIdempotencyKey())}
                  className="px-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
          <button
            type="submit"
            disabled={!isAuthenticated || isSubmitting}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold py-2 rounded-lg transition shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'Processing...' : 'Transfer Funds'}</span>
          </button>
        </form>
      </div>
      {/* Concurrency Stress Test */}
      <div className="pt-3 border-t border-slate-800 space-y-1.5">
        <button
          type="button"
          disabled={!isAuthenticated || isSubmitting}
          onClick={() => onStressTest(fromAccount.trim(), toAccount.trim(), 5)}
          className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-bold py-2 rounded-lg transition shadow-md shadow-orange-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Fire 5 Concurrent Transfers ($10 each)</span>
        </button>
        <p className="text-[10px] text-slate-500 text-center">
          Proves @Version optimistic locking + bounded retry without lost updates.
        </p>
      </div>
    </div>
  );
}

