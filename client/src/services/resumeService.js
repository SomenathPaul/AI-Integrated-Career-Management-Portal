import api from "./api";

export const resumeService = {
  // Get all user resumes
  getUserResumes: async () => {
    try {
      const response = await api.get("/resume");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Get resume by ID
  getResumeById: async (resumeId) => {
    try {
      const response = await api.get(`/resume/${resumeId}`);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Create new resume
  createResume: async (resumeData) => {
    try {
      const response = await api.post("/resume", resumeData);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to create resume",
      };
    }
  },

  // Update resume
  updateResume: async (resumeId, resumeData) => {
    try {
      const response = await api.put(`/resume/${resumeId}`, resumeData);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to update resume",
      };
    }
  },

  // Delete resume
  deleteResume: async (resumeId) => {
    try {
      const response = await api.delete(`/resume/${resumeId}`);
      if (response.data.success) {
        return { success: true };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Auto-generate resume
  autoGenerateResume: async () => {
    try {
      const response = await api.get("/resume/auto-generate");
      if (response.data.success) {
        return { success: true, data: JSON.parse(response.data.data) };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },
};
