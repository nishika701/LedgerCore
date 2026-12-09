import { apiRequest } from './client';

export const labApi = {
    getGatewayStatus: () => apiRequest('/api/v1/gateway/status'),

    setOutage: (enabled) =>
        apiRequest(`/api/v1/gateway/simulate-outage?enabled=${enabled}`, {
            method: 'POST',
        }),

    setTimeoutSimulation: (enabled) =>
        apiRequest(`/api/v1/gateway/simulate-timeout?enabled=${enabled}`, {
            method: 'POST',
        }),
        
    resetCircuitBreaker: () =>
        apiRequest('/api/v1/gateway/reset-circuit-breaker', {
            method: 'POST',
        }),
    
    runFullAudit: () => 
        apiRequest('/api/v1/reconciliation/run', {
            method: 'POST',
        }),    
};