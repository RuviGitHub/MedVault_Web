import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { message } from "antd";
import { jwtDecode } from "jwt-decode";
import { authAPI, userAPI, masterDataAPI } from "../api/auth";
import axiosInstance from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [refreshToken, setRefreshToken] = useState(
    localStorage.getItem("refresh_token"),
  );
  const [isInitialized, setIsInitialized] = useState(false);
  const [masterData, setMasterData] = useState({});

  // Check if token is expired
  const isTokenExpired = useCallback((token) => {
    if (!token) return true;
    try {
      const decoded = jwtDecode(token);
      return decoded.exp * 1000 < Date.now();
    } catch (error) {
      return true;
    }
  }, []);

  // Fetch master data in background
  const fetchMasterData = useCallback(async () => {
    try {
      const cachedData = localStorage.getItem("masterData");
      const cachedTimestamp = localStorage.getItem("masterDataTimestamp");

      // Use cached data if less than 24 hours old
      if (cachedData && cachedTimestamp) {
        const timestamp = parseInt(cachedTimestamp);
        if (Date.now() - timestamp < 24 * 60 * 60 * 1000) {
          setMasterData(JSON.parse(cachedData));
          return;
        }
      }

      const response = await masterDataAPI.getAllMasterData();
      if (response.success && response.data) {
        setMasterData(response.data);
        localStorage.setItem("masterData", JSON.stringify(response.data));
        localStorage.setItem("masterDataTimestamp", Date.now().toString());
      }
    } catch (error) {
      console.warn("Failed to fetch master data:", error);
      // Use cached data if API fails
      const cachedData = localStorage.getItem("masterData");
      if (cachedData) {
        setMasterData(JSON.parse(cachedData));
      }
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem("token");
      const storedRefreshToken = localStorage.getItem("refresh_token");
      const storedUser = localStorage.getItem("user");

      if (storedToken && !isTokenExpired(storedToken)) {
        try {
          // Verify token with server
          const { data } = await authAPI.getMe();
          setUser(data);
          setToken(storedToken);
          setRefreshToken(storedRefreshToken);

          // Fetch master data after successful login verification
          fetchMasterData();
        } catch (error) {
          // Token invalid, clear storage
          localStorage.removeItem("token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          setToken(null);
          setRefreshToken(null);
          setUser(null);
        }
      } else if (storedRefreshToken && storedUser) {
        // Token expired but user data exists, try to refresh
        try {
          const { data } = await authAPI.refreshToken(storedRefreshToken);
          localStorage.setItem("token", data.access_token);
          if (data.refresh_token) {
            localStorage.setItem("refresh_token", data.refresh_token);
          }
          setToken(data.access_token);
          setRefreshToken(data.refresh_token || storedRefreshToken);

          // Get fresh user data
          const userData = await authAPI.getMe();
          setUser(userData.data);
          localStorage.setItem("user", JSON.stringify(userData.data));

          // Fetch master data
          fetchMasterData();
        } catch (error) {
          // Clear everything if refresh fails
          localStorage.removeItem("token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          setToken(null);
          setRefreshToken(null);
          setUser(null);
        }
      }

      setLoading(false);
      setIsInitialized(true);
    };

    initializeAuth();
  }, [isTokenExpired, fetchMasterData]);

  // Register new user
  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await authAPI.register(userData);

      message.success(
        response.message ||
          "Account created successfully! Please verify your email.",
      );
      return response;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Registration failed. Please try again.";
      message.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Login user
  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await authAPI.login(credentials);

      const {
        access_token,
        refresh_token,
        user: userData,
      } = response.data || response;

      // Store tokens and user data
      localStorage.setItem("token", access_token);
      if (refresh_token) {
        localStorage.setItem("refresh_token", refresh_token);
      }
      localStorage.setItem("user", JSON.stringify(userData));

      setToken(access_token);
      setRefreshToken(refresh_token);
      setUser(userData);

      // Set default authorization header
      axiosInstance.defaults.headers.common["Authorization"] =
        `Bearer ${access_token}`;

      // Fetch master data in background after login
      fetchMasterData();

      message.success(
        `Welcome back, ${userData.first_name || userData.email}!`,
      );
      return response;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Login failed. Please check your credentials.";
      message.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Request OTP
  const requestOTP = async (data) => {
    try {
      setLoading(true);
      const response = await authAPI.requestOTP(data);
      message.success(response.message || "Verification code sent!");
      return response;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to send verification code.";
      message.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const verifyOTP = async (data) => {
    try {
      setLoading(true);
      const response = await authAPI.verifyOTP(data);

      // If this is for registration verification and returns tokens
      if (response.data?.access_token) {
        const { access_token, refresh_token, user: userData } = response.data;

        localStorage.setItem("token", access_token);
        if (refresh_token) {
          localStorage.setItem("refresh_token", refresh_token);
        }
        localStorage.setItem("user", JSON.stringify(userData));

        setToken(access_token);
        setRefreshToken(refresh_token);
        setUser(userData);

        axiosInstance.defaults.headers.common["Authorization"] =
          `Bearer ${access_token}`;

        // Fetch master data
        fetchMasterData();
      }

      message.success(response.message || "Verification successful!");
      return response;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Verification failed. Please check your code.";
      message.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update user profile
  const updateProfile = async (profileData) => {
    try {
      setLoading(true);
      const response = await userAPI.updateProfile(profileData);

      const updatedUser = { ...user, ...response.data };
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      message.success("Profile updated successfully!");
      return response;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to update profile.";
      message.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Update health information
  const updateHealth = async (healthData) => {
    try {
      setLoading(true);
      const response = await userAPI.updateHealth(healthData);

      message.success("Health information updated successfully!");
      return response;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to update health information.";
      message.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Change password
  const changePassword = async (passwordData) => {
    try {
      setLoading(true);
      const response = await userAPI.changePassword(passwordData);
      message.success("Password changed successfully!");
      return response;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to change password.";
      message.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout user
  const logout = async (showMessage = true) => {
    try {
      // Call logout API to invalidate token on server
      if (token) {
        await authAPI.logout();
      }
    } catch (error) {
      // Even if API call fails, clear local storage
      console.error("Logout API call failed:", error);
    } finally {
      // Clear local storage
      localStorage.removeItem("token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");

      // Clear state
      setToken(null);
      setRefreshToken(null);
      setUser(null);

      // Clear axios header
      delete axiosInstance.defaults.headers.common["Authorization"];

      if (showMessage) {
        message.success("Logged out successfully");
      }
    }
  };

  // Check if user is authenticated
  const isAuthenticated = Boolean(token && user && !isTokenExpired(token));

  // Check if user has specific role or permission
  const hasPermission = (permission) => {
    if (!user || !user.permissions) return false;
    return user.permissions.includes(permission);
  };

  const hasRole = (role) => {
    if (!user || !user.roles) return false;
    return user.roles.includes(role);
  };

  // Get master data helper functions
  const getMasterDataOptions = (
    type,
    valueField = "id",
    labelField = "name",
  ) => {
    const data = masterData[type] || [];
    return data.map((item) => ({
      value: item[valueField],
      label: item[labelField],
      ...item,
    }));
  };

  const getMasterDataLabel = (
    type,
    value,
    valueField = "id",
    labelField = "name",
  ) => {
    const data = masterData[type] || [];
    const item = data.find((item) => item[valueField] === value);
    return item ? item[labelField] : value;
  };

  const value = {
    // State
    user,
    loading,
    token,
    refreshToken,
    isAuthenticated,
    isInitialized,
    masterData,

    // Actions
    register,
    login,
    requestOTP,
    verifyOTP,
    updateProfile,
    updateHealth,
    changePassword,
    logout,
    fetchMasterData,

    // Utilities
    hasPermission,
    hasRole,
    isTokenExpired,
    getMasterDataOptions,
    getMasterDataLabel,

    // Master data helpers
    getGenderOptions: () => getMasterDataOptions("genders"),
    getBloodTypeOptions: () => getMasterDataOptions("blood_types"),
    getExerciseLevelOptions: () => getMasterDataOptions("exercise_levels"),
    getSmokingStatusOptions: () => getMasterDataOptions("smoking_statuses"),
    getAlcoholConsumptionOptions: () =>
      getMasterDataOptions("alcohol_consumptions"),
    getCountryOptions: () => getMasterDataOptions("countries"),
    getStateOptions: () => getMasterDataOptions("states"),
    getCityOptions: () => getMasterDataOptions("cities"),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export default AuthContext;
