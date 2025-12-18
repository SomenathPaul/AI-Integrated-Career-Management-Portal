import api from "./api";

export const dashboardService = {
  // Get dashboard overview
  getDashboardData: async () => {
    try {
      // Fetch multiple endpoints in parallel
      const [profileResult, skillsResult] = await Promise.all([
        api.get("/profile"),
        api.get("/skills"),
      ]);

      return {
        success: true,
        profile: profileResult.data.data,
        skills: skillsResult.data.data,
      };
    } catch (error) {
      return { success: false };
    }
  },
};
