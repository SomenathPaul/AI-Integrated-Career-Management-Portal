import api from "./api";

export const profileService = {
  // Get user profile
  getProfile: async () => {
    try {
      const response = await api.get("/profile");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to fetch profile",
      };
    }
  },

  // Update profile
  updateProfile: async (profileData) => {
    try {
      const response = await api.put("/profile", profileData);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to update profile",
      };
    }
  },

  // Get profile strength
  getProfileStrength: async () => {
    try {
      const response = await api.get("/profile/strength");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },
};
