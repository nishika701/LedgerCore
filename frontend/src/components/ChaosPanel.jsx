import { Flame, RotateCcw, Clock } from 'lucide-react';

export default function ChaosPanel({
  gatewayStatus,
  onToggleOutage,
  onToggleTimeout,
  onResetCircuitBreaker,
}) {
  const {
    simulateFailure = false,
    simulateTimeout = false,
    circuitBreakerState = 'CLOSED',
    failureRate = '0.0%',
  } = gatewayStatus || {};

  const isClosed = circuitBreakerState === 'CLOSED';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-400" />
            <span>Chaos Engineering</span>
          </h2>
          <span className="text-[11px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded border border-rose-500/20">
            Resilience4j
          </span>
        </div>

        {/* 503 Outage Toggle */}
        <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-300 font-medium">Gateway 503 Outage</span>
            <span
              className={`text-[11px] font-mono font-bold ${
                simulateFailure ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {simulateFailure ? 'OUTAGE ACTIVE' : 'NORMAL'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onToggleOutage(true)}
              className="bg-rose-600/80 hover:bg-rose-500 text-white text-xs py-1.5 rounded-lg transition font-medium cursor-pointer"
            >
              Simulate 503
            </button>
            <button
              onClick={() => onToggleOutage(false)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs py-1.5 rounded-lg transition border border-slate-700 cursor-pointer"
            >
              Restore Healthy
            </button>
          </div>
        </div>

        {/* 3s Latency Timeout Toggle */}
        <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-300 font-medium flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              3s Network Latency
            </span>
            <span
              className={`text-[11px] font-mono font-bold ${
                simulateTimeout ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {simulateTimeout ? 'SLOW (3s)' : 'FAST'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onToggleTimeout(true)}
              className="bg-amber-600/80 hover:bg-amber-500 text-white text-xs py-1.5 rounded-lg transition font-medium cursor-pointer"
            >
              Inject Delay
            </button>
            <button
              onClick={() => onToggleTimeout(false)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs py-1.5 rounded-lg transition border border-slate-700 cursor-pointer"
            >
              Clear Delay
            </button>
          </div>
        </div>

        <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 font-medium">Circuit State</span>
            <span
              className={`font-mono font-bold ${
                isClosed ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {circuitBreakerState} ({failureRate})
            </span>
          </div>
          <button
            onClick={onResetCircuitBreaker}
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs py-1.5 rounded-lg transition border border-slate-700 font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Circuit Breaker</span>
          </button>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 leading-relaxed">
        Trips open automatically when external gateway failures exceed threshold, activating graceful fallback.
      </p>
    </div>
  );
}