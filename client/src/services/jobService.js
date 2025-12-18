import api from "./api";

export const jobService = {
  // Get all jobs
  getAllJobs: async () => {
    try {
      const response = await api.get("/jobs");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Get job by ID
  getJobById: async (jobId) => {
    try {
      const response = await api.get(`/jobs/${jobId}`);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Search jobs
  searchJobs: async (keyword) => {
    try {
      const response = await api.get("/jobs/search", {
        params: { keyword },
      });
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Get jobs by type
  getJobsByType: async (jobType) => {
    try {
      const response = await api.get(`/jobs/type/${jobType}`);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Apply for job
  applyForJob: async (jobId, notes) => {
    try {
      // Ensure we always send an object with notes property, even if empty
      const requestBody = {
        notes: notes || "",
      };

      const response = await api.post(`/jobs/${jobId}/apply`, requestBody);

      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return {
        success: false,
        error: response.data.message || "Failed to apply for job",
      };
    } catch (error) {
      console.error("Apply for job error:", error);
      return {
        success: false,
        error: error.response?.data?.message || "Failed to apply for job",
      };
    }
  },

  // Get user applications
  getUserApplications: async () => {
    try {
      const response = await api.get("/jobs/applications");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Check if user applied
  checkIfApplied: async (jobId) => {
    try {
      const response = await api.get(`/jobs/${jobId}/applied`);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },
};
