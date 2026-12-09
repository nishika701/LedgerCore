import {apiRequest} from './client';

export const accountsApi = {
    getAll: () => apiRequest('/accounts'),

    getByNumber: (accountNumber) =>
        apiRequest(`/accounts/${accountNumber}`),

    create: (payload) => 
        apiRequest('/accounts', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    
    deposit: (accountNumber, amount) =>
        apiRequest(`/accounts/deposit/${accountNumber}`, {
            method: 'PATCH',
            body: JSON.stringify({ amount }),
        }),
        
    withdraw: (accountNumber, amount) =>
        apiRequest(`/accounts/withdraw/${accountNumber}`, {
            method: 'PATCH',
            body: JSON.stringify({ amount }),
        }),
        
    remove: (accountNumber) =>
        apiRequest(`/accounts/${accountNumber}`, {
            method: 'DELETE',
        }),
        
    getNotifications: (accountNumber) =>
        apiRequest(`/accounts/${accountNumber}/notifications`),    
};