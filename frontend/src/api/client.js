export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export async function apiRequest(path, options = {}){
    const token = localStorage.getItem('lc_jwt_token');

    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const start = performance.now();
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers,
    });

    const latencyMs = Math.round(performance.now() - start);
    
    const text = await response.text();
    let data = null;

    try{
        data = text ? JSON.parse(text) : null;
    } catch{
        data = { message: text };
    }

    if(!response.ok){
        if(response.status === 401 && token){
            window.dispatchEvent(new CustomEvent('lc:unauthorized'));
        }
        const err = new Error(data?.message || data?.error || `HTTP ${response.status}`);
        err.status = response.status;
        err.latencyMs = latencyMs;
        throw err;
    }

    return { data, latencyMs, status: response.status };
}