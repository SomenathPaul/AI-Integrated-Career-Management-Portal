import api from "./api";

export const resumeAnalyzeService = {
  /**
   * Analyze resume against job description
   * @param {string} jobDescription - Full job description text
   * @param {File} resumeFile - PDF file object
   * @returns {Promise<{success: boolean, data: object}>}
   */
  analyzeResume: async (jobDescription, resumeFile) => {
    try {
      // Convert PDF to base64
      const base64Resume = await fileToBase64(resumeFile);

      const response = await api.post("/career/resume/analyze", {
        job_description: jobDescription,
        resume_pdf: base64Resume,
      });

      return response.data;
    } catch (error) {
      console.error("Resume analysis error:", error);
      return { success: false, error: error.message };
    }
  },
};

/**
 * Convert File to base64 string
 */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // Remove data:application/pdf;base64, prefix
      const base64 = reader.result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
}
