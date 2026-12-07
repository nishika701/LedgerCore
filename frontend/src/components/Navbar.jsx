import { ShieldCheck, ShieldAlert, KeyRound, RefreshCw, BookOpen, Vault } from 'lucide-react';

export default function Navbar({
  username,
  isAuthenticated,
  circuitState,
  onConnectDemo,
  onRefresh,
  isLoading,
}) {
  const isClosed = circuitState === 'CLOSED';

  return (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
            <Vault className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white">LedgerCore</h1>
              <span className="text-[11px] bg-indigo-500/20 text-indigo-300 font-semibold px-2 py-0.5 rounded border border-indigo-500/30">
                FinTech Console
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Double-Entry Processing Engine &bull; Optimistic Locking &bull; Outbox Relay
            </p>
          </div>
        </div>

        {/* Status Badges & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Circuit Breaker Badge */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              isClosed
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
            }`}
          >
            {isClosed ? (
              <ShieldCheck className="w-3.5 h-3.5" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
            )}
            <span>Circuit: {circuitState || 'UNKNOWN'}</span>
          </div>

          {/* Auth Button */}
          <button
            onClick={onConnectDemo}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              isAuthenticated
                ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/30'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{isAuthenticated ? `Connected: ${username}` : 'Connect Demo Session'}</span>
          </button>

          {/* Refresh */}
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-3 py-1.5 rounded-lg border border-slate-700 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {/* Swagger Link */}
          <a
            href="http://localhost:8080/swagger-ui.html"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-3 py-1.5 rounded-lg border border-slate-700 transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span>Swagger API</span>
          </a>
        </div>
      </div>
    </header>
  );
}