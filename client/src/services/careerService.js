import api from "./api";

export const careerService = {
  // Check ML service health
  checkMLHealth: async () => {
    try {
      const response = await api.get("/career/health");
      return response.data.success && response.data.data.ml_service_healthy;
    } catch (error) {
      return false;
    }
  },

  // Get all available careers
  getAllCareers: async () => {
    try {
      const response = await api.get("/career/list");
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Get career prediction
  predictCareer: async (userData) => {
    try {
      console.log("Raw userData:", userData); // Debug log

      const requestData = {
        age: parseInt(userData.age) || 20,
        gender: userData.gender || "Other",
        location: userData.location || "Unknown",
        educationLevel: userData.educationLevel || "Bachelor's",
        stream: userData.stream || "Science",
        academicPercentage: parseFloat(
          userData.academicPercentage || userData.performance || 75
        ),
        careerInterest:
          userData.careerInterest ||
          userData.careerInterests?.[0] ||
          "Technology",
        learningStyle: userData.learningStyle || "Visual",
        futureGoal: userData.futureGoal || "Career Growth",
        techDomain:
          userData.techDomain ||
          userData.domains?.[0] ||
          "Software Development",
        currentSkills:
          userData.currentSkills ||
          (userData.skillsHobbies
            ? userData.skillsHobbies
                .split(",")
                .map((skill) => skill.trim())
                .filter((skill) => skill.length > 0)
            : []),
        experienceYears: parseInt(userData.experienceYears) || 0,
      };

      console.log("Request data being sent:", requestData); // Debug log

      const response = await api.post("/career/predict", requestData);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false, error: response.data.message };
    } catch (error) {
      console.error("Career prediction error:", error.response?.data);
      return {
        success: false,
        error: error.response?.data?.message || "Career prediction failed",
      };
    }
  },

  // Get skill gap analysis (with current skills from backend)
  getSkillGapAnalysis: async (careerName, currentSkills) => {
    try {
      const response = await api.post("/career/skill-gap", {
        career_name: careerName,
        current_skills: currentSkills,
      });

      // ✅ FLEXIBLE PATH HANDLING:
      const skillGapData =
        response.data.data?.skill_gap_analysis ||
        response.data.data?.skillgapanalysis ||
        response.data.data;

      if (response.data.success) {
        return {
          success: true,
          data: { skill_gap_analysis: skillGapData },
        };
      }
      return { success: false };
    } catch (error) {
      console.error("Skill gap error:", error);
      return { success: false };
    }
  },

  // Get learning resources for skills
  getLearningResources: async (skills) => {
    try {
      const response = await api.post("/career/learning-resources", {
        skills: skills,
      });
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      return { success: false };
    }
  },

  // Get salary prediction
  getSalaryPrediction: async (careerName, skillsCount, experienceYears) => {
    try {
      const response = await api.post("/career/salary", {
        career_name: careerName, // ✅ Snake case
        skills_count: skillsCount, // ✅ Snake case
        experience_years: experienceYears, // ✅ Snake case
      });
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      console.error("Salary error:", error.response?.data || error.message);
      return { success: false };
    }
  },

  // Get career roadmap visualization
  // ✅ FIXED:
  getRoadmap: async (careerName, currentSkills) => {
    try {
      const response = await api.post("/career/roadmap", {
        career_name: careerName, // ✅ Snake case
        current_skills: currentSkills, // ✅ Snake case
      });
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
      return { success: false };
    } catch (error) {
      console.error("Roadmap error:", error.response?.data || error.message);
      return { success: false };
    }
  },
};

export const getAlternativeCareerAnalysis = async (
  careerName,
  currentSkills
) => {
  try {
    const response = await fetch("/api/career/alternative-career-analysis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        career_name: careerName,
        current_skills: currentSkills,
      }),
    });
    const result = await response.json();
    return {
      success: response.ok,
      data: result.data,
      error: result.error,
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
