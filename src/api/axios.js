import axios from "axios";
import { message } from "antd";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    app_type: import.meta.env.VITE_APP_TYPE || "web",
    build_number: import.meta.env.VITE_BUILD_NUMBER || "1",
  },
  withCredentials: false,
});

// Flag to prevent multiple refresh attempts
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Ensure headers are always set
    config.headers.app_type = import.meta.env.VITE_APP_TYPE || "web";
    config.headers.build_number = import.meta.env.VITE_BUILD_NUMBER || "1";

    // Add request timestamp for debugging
    config.metadata = { startTime: new Date() };

    // Log request for debugging
    if (import.meta.env.DEV) {
      console.log(
        `🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`,
        {
          headers: {
            app_type: config.headers.app_type,
            build_number: config.headers.build_number,
            Authorization: config.headers.Authorization ? "Bearer ***" : "none",
          },
        },
      );
    }

    return config;
  },
  (error) => {
    console.error("Request interceptor error:", error);
    return Promise.reject(error);
  },
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // Add response time for debugging
    if (response.config.metadata) {
      const endTime = new Date();
      const duration = endTime - response.config.metadata.startTime;
      if (import.meta.env.DEV) {
        console.log(
          `✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url} - ${duration}ms`,
        );
      }
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle network errors (CORS, server down, etc.)
    if (!error.response) {
      if (error.code === "ERR_NETWORK") {
        message.error(
          "Unable to connect to server. Please check if the backend is running and CORS is configured properly.",
        );
      } else if (error.code === "ECONNABORTED") {
        message.error("Request timeout. Please try again.");
      } else {
        message.error(
          "Network error. Please check your connection and server status.",
        );
      }
      console.error("Network Error:", {
        message: error.message,
        code: error.code,
        config: {
          method: originalRequest?.method,
          url: originalRequest?.url,
          baseURL: originalRequest?.baseURL,
        },
      });
      return Promise.reject(error);
    }

    const { status, data } = error.response;

    // Log error for debugging
    if (import.meta.env.DEV) {
      console.error(
        `❌ API Error: ${originalRequest?.method?.toUpperCase()} ${originalRequest?.url} - ${status}`,
      );
      console.error("Error details:", error.response.data);
    }

    // Handle token refresh for 401 errors
    if (status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return axiosInstance(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem("refresh_token");

      if (refreshToken) {
        try {
          const response = await axios.post(
            `${axiosInstance.defaults.baseURL}/auth/refresh`,
            {
              refresh_token: refreshToken,
            },
            {
              headers: {
                app_type: import.meta.env.VITE_APP_TYPE || "web",
                build_number: import.meta.env.VITE_BUILD_NUMBER || "1",
              },
            },
          );

          const { access_token: newToken, refresh_token: newRefreshToken } =
            response.data;

          localStorage.setItem("token", newToken);
          if (newRefreshToken) {
            localStorage.setItem("refresh_token", newRefreshToken);
          }

          axiosInstance.defaults.headers.common["Authorization"] =
            `Bearer ${newToken}`;
          processQueue(null, newToken);

          return axiosInstance(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          localStorage.removeItem("token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");

          // Only redirect to login if not already on login/signup pages
          const currentPath = window.location.pathname;
          if (
            !currentPath.includes("/login") &&
            !currentPath.includes("/signup") &&
            !currentPath.includes("/verify")
          ) {
            message.error("Session expired. Please login again.");
            setTimeout(() => {
              window.location.href = "/login";
            }, 1500);
          }

          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      } else {
        // No refresh token, redirect to login
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        const currentPath = window.location.pathname;
        if (
          !currentPath.includes("/login") &&
          !currentPath.includes("/signup") &&
          !currentPath.includes("/verify")
        ) {
          message.error("Please login to continue.");
          setTimeout(() => {
            window.location.href = "/login";
          }, 1500);
        }

        return Promise.reject(error);
      }
    }

    // Handle different error status codes
    switch (status) {
      case 400:
        // Bad Request - show validation errors
        if (data.errors) {
          Object.values(data.errors)
            .flat()
            .forEach((err) => {
              message.error(err);
            });
        } else if (data.message) {
          message.error(data.message);
        } else {
          message.error("Invalid request. Please check your input.");
        }
        break;

      case 403:
        message.error(
          "Access denied. You don't have permission to perform this action.",
        );
        break;

      case 404:
        message.error("The requested resource was not found.");
        break;

      case 422:
        // Validation errors
        if (data.errors) {
          Object.values(data.errors)
            .flat()
            .forEach((err) => {
              message.error(err);
            });
        } else if (data.detail && Array.isArray(data.detail)) {
          data.detail.forEach((err) => {
            message.error(`${err.loc?.join(" → ") || "Field"}: ${err.msg}`);
          });
        } else {
          message.error(data.message || "Validation failed.");
        }
        break;

      case 429:
        message.error(
          "Too many requests. Please slow down and try again later.",
        );
        break;

      case 500:
        message.error("Server error. Please try again later.");
        break;

      case 502:
      case 503:
      case 504:
        message.error(
          "Service temporarily unavailable. Please try again later.",
        );
        break;

      default:
        if (data?.message) {
          message.error(data.message);
        } else {
          message.error("An unexpected error occurred.");
        }
    }

    return Promise.reject(error);
  },
);

// Helper function to create form data
export const createFormData = (data, fileField = "file") => {
  const formData = new FormData();

  Object.keys(data).forEach((key) => {
    if (key === fileField && data[key]) {
      if (Array.isArray(data[key])) {
        data[key].forEach((file) => {
          formData.append(`${fileField}[]`, file);
        });
      } else {
        formData.append(fileField, data[key]);
      }
    } else if (data[key] !== null && data[key] !== undefined) {
      if (typeof data[key] === "object" && !(data[key] instanceof File)) {
        formData.append(key, JSON.stringify(data[key]));
      } else {
        formData.append(key, data[key]);
      }
    }
  });

  return formData;
};

// Helper function to download files
export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// Helper function to check if API is reachable
export const checkApiHealth = async () => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}/health`,
      {
        timeout: 5000,
        headers: {
          app_type: import.meta.env.VITE_APP_TYPE || "web",
          build_number: import.meta.env.VITE_BUILD_NUMBER || "1",
        },
      },
    );
    return { status: "ok", data: response.data };
  } catch (error) {
    console.error("API Health Check Failed:", error.message);
    return { status: "error", error: error.message };
  }
};

export default axiosInstance;
