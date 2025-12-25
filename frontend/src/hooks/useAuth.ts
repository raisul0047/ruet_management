import { useAuthStore } from '../store/authStore.ts';
import type { User } from '../types/index.ts';

interface UseAuthReturn {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  isStudent: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (userData: { user: User; token: string }) => void;
  logout: () => void;
}

export const useAuth = (): UseAuthReturn => {
  const { user, token, setUser, setToken, login, logout } = useAuthStore();

  const isAuthenticated = !!token;
  const isAdmin = user?.role === 'admin';
  const isTeacher = user?.role === 'teacher';
  const isStudent = user?.role === 'student';

  return {
    user,
    token,
    isAuthenticated,
    isAdmin,
    isTeacher,
    isStudent,
    setUser,
    setToken,
    login,
    logout
  };
};
