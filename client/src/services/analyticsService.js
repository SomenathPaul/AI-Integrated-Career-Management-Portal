import api from "./api";

export const analyticsService = {
  // Get user analytics
  getUserAnalytics: async () => {
    try {
      const response = await api.get("/analytics");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to fetch analytics",
      };
    }
  },
};
