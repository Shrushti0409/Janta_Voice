import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('userInfo');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('userInfo', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('userInfo');
    };

    const getDashboardRoute = () => {
        if (!user) return '/login';
        return user.role === 'admin' ? '/admin' : '/dashboard';
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, getDashboardRoute }}>
            {children}
        </AuthContext.Provider>
    );
};
