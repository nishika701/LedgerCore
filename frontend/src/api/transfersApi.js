import {apiRequest} from './client';

export const transfersApi = {
    execute: (payload) =>
        apiRequest('/api/v1/transfers', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    getAll: () => apiRequest('/api/v1/transfers'),
    
    getByAccount: (accountNumber) =>
        apiRequest(`/api/v1/accounts/${accountNumber}/transfers`),

    getAccountLedger: (accountNumber) =>
        apiRequest(`/api/v1/accounts/${accountNumber}/ledger`), 

    getTransferLedger: (transferId) =>
        apiRequest(`/api/v1/transfers/${transferId}/ledger`),
};