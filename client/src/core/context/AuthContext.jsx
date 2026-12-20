"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { loginRequest, getMeRequest } from "../api/auth.api";
import { getStoredToken, setStoredToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [loadingAuth, setLoadingAuth] = useState(true);

    const loadCurrentUser = useCallback(async (activeToken) => {
        if (!activeToken) {
            setUser(null);
            setLoadingAuth(false);
            return;
        }

        try {
            const data = await getMeRequest();
            setUser(data?.user || data?.data || data || null);
        } catch (error) {
            setStoredToken(null);
            setToken(null);
            setUser(null);
            toast.error(error.message || "Session expired");
        } finally {
            setLoadingAuth(false);
        }
    }, []);

    useEffect(() => {
        const savedToken = getStoredToken();
        setToken(savedToken);
        loadCurrentUser(savedToken);
    }, [loadCurrentUser]);

    const login = async (credentials) => {
        try {
            const data = await loginRequest(credentials);
            const receivedToken = data?.token || data?.accessToken || data?.data?.token;

            if (!receivedToken) {
                throw new Error("Token not received from /auth/login");
            }

            setStoredToken(receivedToken);
            setToken(receivedToken);

            const resolvedUser = data?.user || data?.data?.user || null;
            if (resolvedUser) {
                setUser(resolvedUser);
            } else {
                await loadCurrentUser(receivedToken);
            }

            toast.success(data?.message || "Logged in successfully");
            return data;
        } catch (error) {
            toast.error(error.message || "Login failed");
            throw error;
        }
    };

    const logout = () => {
        setStoredToken(null);
        setToken(null);
        setUser(null);
        toast.success("Logged out");
    };

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                loadingAuth,
                isAuthenticated: Boolean(token),
                login,
                logout,
                refreshUser: () => loadCurrentUser(token),
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used inside AuthProvider");
    }
    return ctx;
}