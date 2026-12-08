import { useState, useEffect, useCallback } from 'react';
import { Terminal } from 'lucide-react';
import { ledgerApi } from './api/ledgerApi';
import Navbar from './components/Navbar';
import AccountsPanel from './components/AccountsPanel';
import TransferPanel from './components/TransferPanel';
import ChaosPanel from './components/ChaosPanel';
import AuditPanel from './components/AuditPanel';

const DEMO_USER = 'demo_engineer';
const DEMO_PASS = 'password123';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('lc_jwt_token') || '');
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [gatewayStatus, setGatewayStatus] = useState({
    simulateFailure: false,
    simulateTimeout: false,
    circuitBreakerState: 'CLOSED',
    failureRate: '0.0%',
  });
  const [auditRecords, setAuditRecords] = useState([]);
  const [logs, setLogs] = useState([
    {
      id: 1,
      time: new Date().toLocaleTimeString(),
      text: 'LedgerCore FinTech Console initialized. Click "Connect Demo Session" to start.',
      type: 'info',
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);

  const addLog = useCallback((text, type = 'info') => {
    setLogs((prev) => [
      ...prev.slice(-49),
      {
        id: `${Date.now()}-${Math.random()}`,
        time: new Date().toLocaleTimeString(),
        text,
        type,
      },
    ]);
  }, []);

  const refreshGateway = useCallback(async () => {
    try {
      const { data } = await ledgerApi.getGatewayStatus();
      setGatewayStatus(data);
    } catch {
      // Backend may not be running yet
    }
  }, []);

  const refreshAccounts = useCallback(
    async (activeToken = token) => {
      if (!activeToken) return;
      try {
        const { data } = await ledgerApi.getAccounts(activeToken);
        setAccounts(data || []);
      } catch (err) {
        if (err.status === 401) {
          localStorage.removeItem('lc_jwt_token');
          setToken('');
          setAccounts([]);
          addLog('JWT session expired. Click "Connect Demo Session" to re-authenticate.', 'warn');
        } else {
          addLog(`Failed to load accounts: ${err.message}`, 'error');
        }
      }
    },
    [token, addLog]
  );

  const inspectLedger = useCallback(
    async (accountNumber, activeToken = token) => {
      if (!activeToken || !accountNumber) return;
      setSelectedAccount(accountNumber);
      try {
        const { data } = await ledgerApi.getAccountLedger(activeToken, accountNumber);
        setLedgerEntries(data || []);
      } catch (err) {
        addLog(`Could not load ledger for ${accountNumber}: ${err.message}`, 'error');
      }
    },
    [token, addLog]
  );

  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([refreshGateway(), refreshAccounts()]);
    if (selectedAccount) {
      await inspectLedger(selectedAccount);
    }
    setIsLoading(false);
  }, [refreshGateway, refreshAccounts, inspectLedger, selectedAccount]);

  useEffect(() => {
    refreshGateway();
    if (token) {
      refreshAccounts(token);
    }
  }, [token, refreshGateway, refreshAccounts]);

  const handleConnectDemo = async () => {
    setIsLoading(true);
    addLog(`Authenticating as "${DEMO_USER}"...`);
    try {
      await ledgerApi.register(DEMO_USER, DEMO_PASS).catch(() => {});
      const { data, latencyMs } = await ledgerApi.login(DEMO_USER, DEMO_PASS);
      localStorage.setItem('lc_jwt_token', data.token);
      setToken(data.token);
      addLog(`Authenticated successfully in ${latencyMs}ms.`, 'success');
      await refreshAccounts(data.token);
      await refreshGateway();
    } catch (err) {
      addLog(`Auth failed: ${err.message}. Is Spring Boot running on :8080?`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSeedAccounts = async () => {
    if (!token) return;
    setIsLoading(true);
    addLog('Seeding demo accounts ACC-ALICE-01 and ACC-BOB-02...');
    try {
      const hasAlice = accounts.some((a) => a.accountNumber === 'ACC-ALICE-01');
      const hasBob = accounts.some((a) => a.accountNumber === 'ACC-BOB-02');

      if (!hasAlice) {
        await ledgerApi.createAccount(token, {
          accountNumber: 'ACC-ALICE-01',
          ownerName: 'Alice Springs',
          currency: 'USD',
        });
        await ledgerApi.deposit(token, 'ACC-ALICE-01', 1000.0);
      }

      if (!hasBob) {
        await ledgerApi.createAccount(token, {
          accountNumber: 'ACC-BOB-02',
          ownerName: 'Bob Vance',
          currency: 'USD',
        });
      }

      addLog('Demo accounts ready (ACC-ALICE-01 funded with $1,000.00).', 'success');
      await refreshAccounts(token);
    } catch (err) {
      addLog(`Seed failed: ${err.message}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeposit = async (accountNumber, amount) => {
    if (!token) return;
    try {
      const { data, latencyMs } = await ledgerApi.deposit(token, accountNumber, amount);
      addLog(
        `Deposited $${amount.toFixed(2)} into ${accountNumber} -> Balance: $${Number(data.balance).toFixed(2)} (${latencyMs}ms)`,
        'success'
      );
      await refreshAccounts(token);
      if (selectedAccount === accountNumber) {
        await inspectLedger(accountNumber);
      }
    } catch (err) {
      addLog(`Deposit error: ${err.message}`, 'error');
    }
  };

  const handleTransfer = async (payload) => {
    if (!token) return false;
    setIsSubmitting(true);
    addLog(
      `Transferring $${payload.amount.toFixed(2)} from ${payload.fromAccountNumber} -> ${payload.toAccountNumber} [key: ${payload.idempotencyKey.slice(0, 14)}...]...`
    );
    try {
      const { data, latencyMs } = await ledgerApi.executeTransfer(token, payload);
      addLog(
        `Transfer ${data.status}: $${Number(data.amount).toFixed(2)} (${latencyMs}ms) — ${data.message || data.id}`,
        data.status === 'COMPLETED' ? 'success' : 'warn'
      );
      await refreshAll();
      return true;
    } catch (err) {
      addLog(`Transfer failed (${err.status || 'ERR'}): ${err.message}`, 'error');
      await refreshGateway();
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStressTest = async (fromAccountNumber, toAccountNumber, count = 5) => {
    if (!token) return;
    setIsSubmitting(true);
    addLog(
      `Firing ${count} concurrent $10.00 transfers (${fromAccountNumber} -> ${toAccountNumber})...`,
      'warn'
    );
    const start = performance.now();

    const batch = Array.from({ length: count }, (_, idx) =>
      ledgerApi.executeTransfer(token, {
        fromAccountNumber,
        toAccountNumber,
        amount: 10.0,
        idempotencyKey: `stress-${Date.now()}-${idx}-${crypto.randomUUID().slice(0, 6)}`,
      })
    );

    const results = await Promise.allSettled(batch);
    const totalMs = Math.round(performance.now() - start);
    const succeeded = results.filter((r) => r.status === 'fulfilled').length;
    const failed = count - succeeded;

    addLog(
      `Concurrency batch complete in ${totalMs}ms: ${succeeded}/${count} succeeded, ${failed} failed.`,
      failed === 0 ? 'success' : 'warn'
    );

    await refreshAll();
    setIsSubmitting(false);
  };

  const handleToggleOutage = async (enabled) => {
    try {
      const { data } = await ledgerApi.setOutage(enabled);
      addLog(data.message, enabled ? 'warn' : 'success');
      await refreshGateway();
    } catch (err) {
      addLog(`Chaos toggle failed: ${err.message}`, 'error');
    }
  };

  const handleToggleTimeout = async (enabled) => {
    try {
      const { data } = await ledgerApi.setTimeoutSimulation(enabled);
      addLog(data.message, enabled ? 'warn' : 'success');
      await refreshGateway();
    } catch (err) {
      addLog(`Timeout toggle failed: ${err.message}`, 'error');
    }
  };

  const handleResetCircuitBreaker = async () => {
    try {
      const { data } = await ledgerApi.resetCircuitBreaker();
      addLog(data.message, 'success');
      await refreshGateway();
    } catch (err) {
      addLog(`Reset failed: ${err.message}`, 'error');
    }
  };

  const handleRunAudit = async () => {
    if (!token) return;
    setIsAuditing(true);
    addLog('Running automated double-entry reconciliation across all accounts...');
    try {
      const { data, latencyMs } = await ledgerApi.runAudit(token);
      setAuditRecords(data || []);
      const discrepancies = (data || []).filter((r) => r.status !== 'MATCHED').length;
      addLog(
        `Audit finished in ${latencyMs}ms: ${data.length} account(s) checked, ${discrepancies} discrepancy(s).`,
        discrepancies === 0 ? 'success' : 'error'
      );
    } catch (err) {
      addLog(`Audit failed: ${err.message}`, 'error');
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased">
      <Navbar
        username={DEMO_USER}
        isAuthenticated={Boolean(token)}
        circuitState={gatewayStatus.circuitBreakerState}
        onConnectDemo={handleConnectDemo}
        onRefresh={refreshAll}
        isLoading={isLoading}
      />

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Top 3-Column Operations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <AccountsPanel
            accounts={accounts}
            isAuthenticated={Boolean(token)}
            onSeedAccounts={handleSeedAccounts}
            onDeposit={handleDeposit}
            onInspectLedger={(accNum) => inspectLedger(accNum)}
            selectedAccount={selectedAccount}
            ledgerEntries={ledgerEntries}
          />

          <TransferPanel
            accounts={accounts}
            isAuthenticated={Boolean(token)}
            onTransfer={handleTransfer}
            onStressTest={handleStressTest}
            isSubmitting={isSubmitting}
          />

          <ChaosPanel
            gatewayStatus={gatewayStatus}
            onToggleOutage={handleToggleOutage}
            onToggleTimeout={handleToggleTimeout}
            onResetCircuitBreaker={handleResetCircuitBreaker}
          />
        </div>

        {/* Reconciliation Table */}
        <AuditPanel
          auditRecords={auditRecords}
          isAuthenticated={Boolean(token)}
          onRunAudit={handleRunAudit}
          isAuditing={isAuditing}
        />

        {/* Engine Event Log */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-indigo-400" />
              <span>Engine Event Log</span>
            </h2>
            <button
              onClick={() => setLogs([])}
              className="text-xs text-slate-500 hover:text-slate-300 cursor-pointer"
            >
              Clear Logs
            </button>
          </div>
          <div className="h-44 bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-xs overflow-y-auto space-y-1.5">
            {logs.length === 0 ? (
              <div className="text-slate-600">No events logged yet.</div>
            ) : (
              logs.map((entry) => {
                const colorClass =
                  entry.type === 'success'
                    ? 'text-emerald-400'
                    : entry.type === 'error'
                    ? 'text-rose-400'
                    : entry.type === 'warn'
                    ? 'text-amber-400'
                    : 'text-slate-300';
                return (
                  <div key={entry.id} className={colorClass}>
                    <span className="text-slate-500">[{entry.time}]</span> {entry.text}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
}