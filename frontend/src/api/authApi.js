import {apiRequest} from './client';

export const authApi = {
    register: (userName, password) =>
        apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ userName, password }),
        }),

    login: (userName, password) =>
        apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ userName, password }),
        }),   
};
