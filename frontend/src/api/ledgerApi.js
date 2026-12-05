const BASE_URL = "http://localhost:8080";

async function request(path, options = {}, token = null){
const headers = {
    'Content-Type': 'application/json',
    ...options(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
};

const start = performance.now();
const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
});

const latencyMs = Math.round(performance.now() - start);
let data = null;
try{
    data = text ? JSON.parse(text) : null;
}
catch{
    data = {message: text};
}

if(!response.ok){
    const errorMsg = data?.message || data?.error || `HTTP ${response.status}`;
    const err = new Error(errorMsg);
    err.status = response.status;
    err.latencyMs = latencyMs;
    throw err;
}

return { data, latencyMs, status : response.status };

}

export const lederApi = {
    register: (userName, password) => 
        request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ userName, password }),
        }),

    login: (userName, password) => 
        request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ userName, password }),
        }),

    getAccounts: (token) => request('/accounts', {}, token),
    
    createAccount: (token, payload) =>
        request('/accounts', {
            method: 'POST',
            body: JSON.stringify(payload),
        }, token),

    deposit: (token, accountNumber, amount) => 
        request(`/accounts/deposit/${accountNumber}`,{
            method:'PATCH',
            body: JSON.stringify({ amount }),
        }, token),
    
    executeTransfer: (token, payload) => 
        request('api/v1/transfers', {
            method: 'POST',
            body: JSON.stringify(payload),
        }, token),
        
    getTransfers: (token) => request('api/v1/transfers', {}, token),
    
    getAccountLedger: (token, accountNumber) => 
        request(`/api/v1/accounts/${accountNumber}/ledger`, {}, token),

    getGatewayStatus: () => request('/api/v1/gateway/status'),

    setOutage: (enabled) => 
        request('api/v1/gateway/simulate-outage?enabled=${enabled}',{
            method: 'POST',
        }),

    setTimeoutSimulation: (enabled) => 
        request('api/v1/gateway/simulate-timeout?enabled=${enabled}',{
            method: 'POST',
        }),
        
    resetCircuitBreaker: () => 
        request('api/v1/gateway/reset-circuit-breaker',{
            method: 'POST',
        }),
        
    runAudit: (token) => 
        request('api/v1/audit', {
            method: 'POST',
        }, token),    
};