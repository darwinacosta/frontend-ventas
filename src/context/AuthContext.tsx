import {
  createContext,
  useState,
  useContext,
  useEffect,
  type ReactNode
} from 'react'
import authService from '../services/authService';
import type { LoginResponse } from '../types'


interface AuthContextType {
    user: LoginResponse | null;
    login: (username: string, password: string) => Promise<LoginResponse>;
    logout: () => void;
    isAuthenticated: boolean;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<LoginResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const currentUser = authService.getCurrentUser();
        setUser(currentUser);
        setLoading(false);
    }, []);

    const login = async (username: string, password: string): Promise<LoginResponse> => {
        const userData = await authService.login(username, password);
        setUser(userData);
        return userData;
    };

    const logout = (): void => {
        authService.logout();
        setUser(null);
    };

    const value: AuthContextType = {
        user,
        login,
        logout,
        isAuthenticated: !!user,
        loading
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
};