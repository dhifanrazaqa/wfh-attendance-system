import { createContext, useContext, useState, type ReactNode } from "react";
import type { ApiResponse, Employee } from "../../types";
import { api } from "../../services/api";

interface AuhtContextValue {
    user: Employee | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<Employee>;
    logout: () => void;
}

const AuthContext = createContext<AuhtContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(() =>
        localStorage.getItem("accessToken")
    );

    const [user, setUser] = useState<Employee | null>(() => {
        const raw = localStorage.getItem('user');
        return raw ? JSON.parse(raw) : null;
    });

    const login = async (email: string, password: string) => {
        const res = await api.post<ApiResponse<{ accessToken: string; user: Employee }>>(
            '/auth/login',
            { email, password }
        );

        const { accessToken, user: loggedInUser } = res.data.data;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('user', JSON.stringify(loggedInUser));
        setToken(accessToken);
        setUser(loggedInUser);
        return loggedInUser;
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated: Boolean(token && user),
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider')
    return ctx;
}