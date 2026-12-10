import { createContext, useContext, useState, useEffect } from "react";
import { authApi } from "../api/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(()=>
    localStorage.getItem('lc_jwt_token') || '');

    const [username, setUsername] = useState(()=>
    localStorage.getItem('lc_username') || '');

    const logout = useCallback(() => {
        localStorage.removeItem('lc_jwt_token');
        localStorage.removeItem('lc_username');
        setToken('');
        setUsername('');
    }, []);

    useEffect(() => {
        window.addEventListener('lc:unauthorized', logout);
        return () => 
            window.removeEventListener('lc:unauthorized', logout);
    }, [logout]);

    const saveSession = (newToken, user) => {
        localStorage.setItem('lc_jwt_token', newToken);
        localStorage.setItem('lc_username', user);
        setToken(newToken);
        setUsername(user);
    };

    const login = async (userName, password) => {
        const res = await authApi.login(userName, password);
        saveSession(res.data.token, res.data.username || userName);
        return res;
    };

    const register = async (userName, password) => {
        await authApi.register(userName, password);
        return login(userName, password);
    };

    const loginDemo = async () => {
        const demoUser = 'demo_engineer';
        const demoPassword = 'demo123';
        try{
            await authApi.register(demoUser, demoPassword);
        } catch {

        }
        return login(demoUser, demoPassword);
    };

    return (
        <AuthContext.Provider
        value = {{token,username,isAuthenticated: Boolean(token),login,register,loginDemo,logout}}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if(!ctx){
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return ctx;
}