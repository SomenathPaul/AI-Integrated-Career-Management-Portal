import api from "./api";

export const skillService = {
  // Get all user skills
  getUserSkills: async () => {
    try {
      const response = await api.get("/skills");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to fetch skills",
      };
    }
  },

  // Add new skill
  addSkill: async (skillData) => {
    try {
      const response = await api.post("/skills", {
        skillName: skillData.skillName,
        proficiencyLevel: skillData.proficiencyLevel,
        yearsOfExperience: parseInt(skillData.yearsOfExperience) || 0,
      });
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to add skill",
      };
    }
  },

  // Update skill
  updateSkill: async (skillId, skillData) => {
    try {
      const response = await api.put(`/skills/${skillId}`, {
        skillName: skillData.skillName,
        proficiencyLevel: skillData.proficiencyLevel,
        yearsOfExperience: parseInt(skillData.yearsOfExperience) || 0,
      });
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data.message };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to update skill",
      };
    }
  },

  // Delete skill
  deleteSkill: async (skillId) => {
    try {
      const response = await api.delete(`/skills/${skillId}`);
      if (response.data.success) {
        return { success: true };
      }
      return { success: false };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || "Failed to delete skill",
      };
    }
  },
};
