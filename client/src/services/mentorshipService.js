import api from "./api";

export const mentorshipService = {
  // Get all mentors
  getAllMentors: async () => {
    try {
      const response = await api.get("/mentorship/mentors");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Get mentor by ID
  getMentorById: async (mentorId) => {
    try {
      const response = await api.get(`/mentorship/mentors/${mentorId}`);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Search mentors by expertise
  searchMentors: async (expertise) => {
    try {
      const response = await api.get("/mentorship/mentors/search", {
        params: { expertise },
      });
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Get top-rated mentors
  getTopRatedMentors: async () => {
    try {
      const response = await api.get("/mentorship/mentors/top-rated");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Request mentorship
  requestMentorship: async (mentorId, requestData) => {
    try {
      console.log("Sending mentorship request:", { mentorId, requestData });

      const response = await api.post(
        `/mentorship/request/${mentorId}`,
        requestData
      );

      console.log("Mentorship response:", response.data);

      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data.message };
    } catch (error) {
      console.error("Mentorship request error:", error);
      return {
        success: false,
        error: error.response?.data?.message || "Failed to send request",
      };
    }
  },

  // Get user's mentorship requests
  getUserRequests: async () => {
    try {
      const response = await api.get("/mentorship/my-requests");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Check if requested
  checkIfRequested: async (mentorId) => {
    try {
      const response = await api.get(
        `/mentorship/mentors/${mentorId}/requested`
      );
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },
};
