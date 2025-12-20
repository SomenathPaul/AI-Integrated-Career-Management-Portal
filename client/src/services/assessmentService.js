import axios from "axios";

const API_BASE_URL = "/api";

// Get or create user ID from localStorage
const getUserId = () => {
  let userId = localStorage.getItem("user_id");
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem("user_id", userId);
  }
  return userId;
};

// Set user ID header for all requests
axios.interceptors.request.use((config) => {
  config.headers["X-User-ID"] = getUserId();
  return config;
});

export const assessmentService = {
  // Generate dynamic questions based on career
  async generateQuestions(
    careerName,
    skillLevel = "intermediate",
    numQuestions = 10
  ) {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/assessment/generate-questions`,
        {
          career_name: careerName,
          skill_level: skillLevel,
          num_questions: numQuestions,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error generating questions:", error);
      throw error;
    }
  },

  // Submit assessment and get analytics
  async submitAssessment(
    questions,
    userAnswers,
    timeTaken,
    careerName,
    skillLevel
  ) {
    try {
      const response = await axios.post(`${API_BASE_URL}/assessment/submit`, {
        questions,
        user_answers: userAnswers,
        time_taken: timeTaken,
        career_name: careerName,
        skill_level: skillLevel,
      });
      return response.data;
    } catch (error) {
      console.error("Error submitting assessment:", error);
      throw error;
    }
  },

  // ✅ NEW: Get assessment history
  async getHistory(limit = 50) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/assessment/history?limit=${limit}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching history:", error);
      throw error;
    }
  },

  // ✅ NEW: Get single assessment
  async getAssessmentById(assessmentId) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/assessment/${assessmentId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching assessment:", error);
      throw error;
    }
  },

  // ✅ NEW: Get career-specific analytics
  async getCareerAnalytics(careerName) {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/assessment/career-analytics/${careerName}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching career analytics:", error);
      throw error;
    }
  },

  // ✅ NEW: Get overall statistics
  async getOverallStats() {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/assessment/overall-stats`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching overall stats:", error);
      throw error;
    }
  },
};
