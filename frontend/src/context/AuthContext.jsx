import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const hydrateUser = async (token, role, pin_code) => {
        try {
            const profileRes = await api.get('/auth/me');
            const profile = profileRes.data?.data || {};
            setUser({ token, role, pin_code, ...profile });
        } catch (err) {
            setUser({ token, role, pin_code });
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        const pin_code = localStorage.getItem('pin_code');
        if (token) {
            hydrateUser(token, role, pin_code);
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        const params = new URLSearchParams();
        params.append('username', username);
        params.append('password', password);

        const response = await api.post('/auth/login', params, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
        if (response.data.success) {
            const { access_token, role, pin_code } = response.data.data;
            localStorage.setItem('token', access_token);
            localStorage.setItem('role', role);
            localStorage.setItem('pin_code', pin_code);
            await hydrateUser(access_token, role, pin_code);
            return true;
        }
        return false;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        setUser(null);
    };

    const register = async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data.success;
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, register, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
