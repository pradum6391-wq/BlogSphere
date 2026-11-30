
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api, {
  setAccessToken,
  refreshAccessToken,
} from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing session
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await refreshAccessToken();
        setUser(data.user);
      } catch (error) {
        setAccessToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Register
  const register = async (formData) => {
    const response = await api.post(
      "/auth/register",
      formData
    );

    setAccessToken(response.data.accessToken);
    setUser(response.data.user);

    return response.data;
  };

  // Login
  const login = async (formData) => {
    const response = await api.post(
      "/auth/login",
      formData
    );

    setAccessToken(response.data.accessToken);
    setUser(response.data.user);

    return response.data;
  };

  // Update Profile
  const updateProfile = async (profileData) => {
    const response = await api.put(
      "/auth/profile",
      profileData
    );

    setUser(response.data.user);

    return response.data;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    register,
    login,
    logout,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};
