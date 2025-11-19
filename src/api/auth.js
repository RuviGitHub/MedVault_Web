import axiosInstance from "./axios";

export const authAPI = {
  // Register new user
  register: async (userData) => {
    const response = await axiosInstance.post("/user/register", {
      email: userData.email,
      password: userData.password,
      confirm_password: userData.confirm_password,
      full_name: userData.full_name,
      nic: userData.nic,
    });
    return response.data;
  },

  // Login user
  login: async (credentials) => {
    const response = await axiosInstance.post("/user/login", {
      email: credentials.email,
      password: credentials.password,
    });
    return response.data;
  },

  // Request OTP (for email or phone verification)
  requestOTP: async (data) => {
    const response = await axiosInstance.post("/otp/request", {
      email: data.email,
      otp_type: 1, // 1: Email Verification 2: Phone Verification
    });
    return response.data;
  },

  // Verify OTP
  verifyOTP: async (data) => {
    const response = await axiosInstance.post("/otp/verify", {
      email: data.email,
      otp_code: data.code || "123456",
      otp_reference: data.otp_reference || "abcdef",
      otp_type: 1, // 1: Email Verification 2: Phone Verification
    });
    return response.data;
  },

  // Get current user info (requires authentication)
  getMe: async () => {
    const response = await axiosInstance.get("/user/me");
    return response.data;
  },

  // Logout user
  logout: async () => {
    const response = await axiosInstance.post("/user/logout");
    return response.data;
  },

  // Refresh token
  refreshToken: async (refreshToken) => {
    const response = await axiosInstance.post("/user/refresh", {
      refresh_token: refreshToken,
    });
    return response.data;
  },
};

export const userAPI = {
  // Get user profile
  getProfile: async () => {
    const response = await axiosInstance.get("/user/profile");
    return response.data;
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await axiosInstance.put("/user/profile", {
      first_name: profileData.firstName,
      last_name: profileData.lastName,
      email: profileData.email,
      phone: profileData.phone,
      date_of_birth: profileData.dateOfBirth,
      gender: profileData.gender,
      address: profileData.address,
      emergency_contact: profileData.emergencyContact,
      bio: profileData.bio,
    });
    return response.data;
  },

  // Update health information
  updateHealth: async (healthData) => {
    const response = await axiosInstance.put("/user/health", {
      height: healthData.height,
      weight: healthData.weight,
      blood_type: healthData.bloodType,
      allergies: healthData.allergies,
      medical_conditions: healthData.medicalConditions,
      medications: healthData.medications,
      exercise_level: healthData.exerciseLevel,
      smoking_status: healthData.smokingStatus,
      alcohol_consumption: healthData.alcoholConsumption,
    });
    return response.data;
  },

  // Change password
  changePassword: async (passwordData) => {
    const response = await axiosInstance.put("/user/password", {
      current_password: passwordData.currentPassword,
      new_password: passwordData.newPassword,
    });
    return response.data;
  },
};

export const masterDataAPI = {
  // Get all master data
  getAllMasterData: async () => {
    const response = await axiosInstance.get("/master/data/all");
    return response.data;
  },

  // Get specific master data type
  getMasterData: async (type) => {
    const response = await axiosInstance.get(`/master/data/${type}`);
    return response.data;
  },
};

// Health check endpoint
export const healthAPI = {
  check: async () => {
    const response = await axiosInstance.get("/health");
    return response.data;
  },
};

// Combined export for convenience
export default {
  auth: authAPI,
  user: userAPI,
  masterData: masterDataAPI,
  health: healthAPI,
};
