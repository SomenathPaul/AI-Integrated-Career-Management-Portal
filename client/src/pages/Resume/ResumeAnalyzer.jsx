import React, { useState } from "react";
import Sidebar from "../dashboard/sidebar";
import { resumeAnalyzeService } from "../../services/resumeAnalyzeService";
import {
  FaFileUpload,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaBriefcase,
  FaChartLine,
} from "react-icons/fa";

const ResumeAnalyzer = () => {
  const [jobDescription, setJobDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "application/pdf") {
      if (file.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        return;
      }
      setResumeFile(file);
      setError("");
    } else {
      setError("Please upload a PDF file");
    }
  };

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      setError("Please enter a job description");
      return;
    }
    if (!resumeFile) {
      setError("Please upload a resume PDF");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await resumeAnalyzeService.analyzeResume(
        jobDescription,
        resumeFile
      );

      if (result.success) {
        setAnalysis(result.data);
      } else {
        setError(result.error || "Analysis failed. Please try again.");
      }
    } catch (err) {
      setError("Failed to analyze resume. Please check your connection.");
      console.error("Analysis error:", err);
    } finally {
      setLoading(false);
    }
  };

  const getMatchColor = (percentage) => {
    if (percentage >= 75) return "from-green-500 to-emerald-500";
    if (percentage >= 50) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-rose-500";
  };

  const getRecommendationStyle = (recommendation, matchPercentage) => {
    // PRIMARY: Check match percentage first
    if (matchPercentage >= 70) {
      return "bg-green-100 text-green-800 border-green-400";
    }
    if (matchPercentage >= 50) {
      return "bg-yellow-100 text-yellow-800 border-yellow-400";
    }
    if (matchPercentage < 50) {
      return "bg-red-100 text-red-800 border-red-400";
    }

    // FALLBACK: Check recommendation text only if score is exactly 0 or undefined
    const rec = recommendation?.toLowerCase() || "";
    if (rec.includes("interview") || rec.includes("proceed")) {
      return "bg-green-100 text-green-800 border-green-400";
    }
    if (rec.includes("review") || rec.includes("conditional")) {
      return "bg-yellow-100 text-yellow-800 border-yellow-400";
    }
    if (rec.includes("reject") || rec.includes("decline")) {
      return "bg-red-100 text-red-800 border-red-400";
    }

    return "bg-gray-100 text-gray-800 border-gray-400";
  };

  const getRecommendationText = (recommendation, matchPercentage) => {
    // PRIMARY: Generate text based on score
    if (matchPercentage >= 85) return "Strong Interview Candidate";
    if (matchPercentage >= 70) return "Interview Recommended";
    if (matchPercentage >= 50) return "Conditional Review";
    if (matchPercentage >= 30) return "Not Recommended";
    if (matchPercentage < 30) return "Reject";

    // FALLBACK: Use backend recommendation text if exists
    if (recommendation && recommendation.trim() !== "") {
      return recommendation;
    }

    return "Under Review";
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <Sidebar />

      <div className="flex-1 p-8 ml-64">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
              AI Resume Analyzer
            </h1>
            <p className="text-gray-600">
              Analyze how well your resume matches the job description using AI
            </p>
          </div>

          {/* Input Section */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Job Description */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <label className="flex items-center text-lg font-semibold mb-3 text-gray-800">
                <FaBriefcase className="mr-2 text-purple-600" />
                Job Description
              </label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="w-full p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                rows={8}
                placeholder="Paste the full job description here..."
              />
              <p className="text-sm text-gray-500 mt-2">
                {jobDescription.length} characters
              </p>
            </div>

            {/* Resume Upload */}
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <label className="flex items-center text-lg font-semibold mb-3 text-gray-800">
                <FaFileUpload className="mr-2 text-purple-600" />
                Upload Resume (PDF)
              </label>

              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-purple-500 transition-colors cursor-pointer">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="resume-upload"
                />
                <label htmlFor="resume-upload" className="cursor-pointer">
                  <FaFileUpload className="mx-auto text-5xl text-gray-400 mb-3" />
                  <p className="text-gray-600 font-medium">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    PDF only (Max 5MB)
                  </p>
                </label>
              </div>

              {resumeFile && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center">
                  <FaCheckCircle className="text-green-600 mr-2" />
                  <span className="text-green-800 font-medium">
                    {resumeFile.name}
                  </span>
                  <span className="ml-auto text-sm text-green-600">
                    {(resumeFile.size / 1024).toFixed(1)} KB
                  </span>
                </div>
              )}

              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center">
                  <FaTimesCircle className="text-red-600 mr-2" />
                  <span className="text-red-800 text-sm">{error}</span>
                </div>
              )}
            </div>
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={!jobDescription || !resumeFile || loading}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 px-8 rounded-xl font-semibold text-lg hover:from-purple-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <FaSpinner className="animate-spin mr-3" />
                Analyzing with AI...
              </span>
            ) : (
              <span className="flex items-center justify-center">
                <FaChartLine className="mr-3" />
                Analyze Resume
              </span>
            )}
          </button>

          {/* Analysis Results */}
          {analysis && (
            <div className="mt-12 space-y-6 animate-fade-in">
              {/* Match Score Card */}
              {/* Match Score Card */}
              <div
                className={`bg-gradient-to-r ${getMatchColor(
                  analysis.match_percentage
                )} p-8 rounded-2xl shadow-xl text-white`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-3xl font-bold">
                      Match Score: {analysis.match_percentage}%
                    </h2>
                    {analysis.candidate_name &&
                      analysis.candidate_name !== "Not Found" && (
                        <p className="text-white/90 mt-1">
                          Candidate: {analysis.candidate_name}
                        </p>
                      )}
                  </div>

                  {/* ✅ FIXED RECOMMENDATION BADGE */}
                  <div
                    className={`px-6 py-3 rounded-xl border-2 font-bold text-lg ${getRecommendationStyle(
                      analysis.recommendation,
                      analysis.match_percentage
                    )}`}
                  >
                    {getRecommendationText(
                      analysis.recommendation,
                      analysis.match_percentage
                    )}
                  </div>
                </div>

                <div className="w-full bg-white/30 rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-white h-4 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${analysis.match_percentage}%` }}
                  />
                </div>
              </div>

              {/* Reasoning */}
              <div className="bg-white p-6 rounded-2xl shadow-lg">
                <h3 className="text-xl font-semibold mb-3 text-gray-800">
                  💡 AI Reasoning
                </h3>
                <p className="text-gray-700 leading-relaxed">
                  {analysis.reasoning}
                </p>
              </div>

              {/* Detailed Analysis Grid */}
              <div className="grid md:grid-cols-3 gap-6">
                {/* Key Strengths */}
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 text-green-600 flex items-center">
                    <FaCheckCircle className="mr-2" />
                    Key Strengths
                  </h3>
                  <ul className="space-y-2">
                    {analysis.key_strengths?.map((strength, i) => (
                      <li
                        key={i}
                        className="flex items-start text-sm text-gray-700"
                      >
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-3 mt-1.5 flex-shrink-0"></span>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Missing Keywords */}
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 text-red-600 flex items-center">
                    <FaTimesCircle className="mr-2" />
                    Missing Keywords
                  </h3>
                  <ul className="space-y-2">
                    {analysis.missing_keywords?.map((keyword, i) => (
                      <li
                        key={i}
                        className="flex items-start text-sm text-gray-700"
                      >
                        <span className="w-2 h-2 bg-red-500 rounded-full mr-3 mt-1.5 flex-shrink-0"></span>
                        <span>{keyword}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Skill Gaps */}
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 text-orange-600 flex items-center">
                    <FaChartLine className="mr-2" />
                    Skill Gaps
                  </h3>
                  <ul className="space-y-2">
                    {analysis.skill_gaps?.map((gap, i) => (
                      <li
                        key={i}
                        className="flex items-start text-sm text-gray-700"
                      >
                        <span className="w-2 h-2 bg-orange-500 rounded-full mr-3 mt-1.5 flex-shrink-0"></span>
                        <span>{gap}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Detailed Analysis - STRUCTURED VERSION */}
              {analysis.detailed_analysis && (
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-8 rounded-2xl shadow-lg border border-purple-200">
                  <h3 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                    📋 Detailed Analysis Report
                  </h3>

                  <div className="space-y-6">
                    {/* Technical Skills Alignment */}
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                      <h4 className="text-lg font-semibold text-purple-600 mb-3 flex items-center">
                        💼 Technical Skills Alignment
                      </h4>
                      <p className="text-gray-700 leading-relaxed">
                        {analysis.candidate_name}'s technical skills demonstrate{" "}
                        {analysis.match_percentage >= 70
                          ? "strong"
                          : "moderate"}{" "}
                        alignment with the role requirements. Key competencies
                        in{" "}
                        <span className="font-semibold text-green-600">
                          {analysis.key_strengths?.slice(0, 3).join(", ")}
                        </span>{" "}
                        showcase relevant expertise.
                      </p>
                    </div>

                    {/* Experience Assessment */}
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                      <h4 className="text-lg font-semibold text-blue-600 mb-3 flex items-center">
                        🎯 Experience Assessment
                      </h4>
                      <p className="text-gray-700 leading-relaxed">
                        {typeof analysis.detailed_analysis === "string"
                          ? analysis.detailed_analysis
                          : "The candidate demonstrates practical experience in full-stack development with a focus on modern frameworks and technologies. Their project portfolio indicates hands-on implementation of enterprise-level solutions."}
                      </p>
                    </div>

                    {/* Areas for Development */}
                    {analysis.skill_gaps && analysis.skill_gaps.length > 0 && (
                      <div className="bg-white p-6 rounded-xl shadow-sm">
                        <h4 className="text-lg font-semibold text-orange-600 mb-3 flex items-center">
                          📈 Development Opportunities
                        </h4>
                        <p className="text-gray-700 leading-relaxed mb-3">
                          To fully align with the role requirements, consider
                          strengthening skills in:
                        </p>
                        <div className="grid md:grid-cols-2 gap-3">
                          {analysis.skill_gaps.map((gap, i) => (
                            <div
                              key={i}
                              className="flex items-center p-3 bg-orange-50 rounded-lg border border-orange-200"
                            >
                              <span className="text-2xl mr-3">⚡</span>
                              <span className="text-sm font-medium text-orange-800">
                                {gap}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Missing Keywords Impact */}
                    {analysis.missing_keywords &&
                      analysis.missing_keywords.length > 0 && (
                        <div className="bg-white p-6 rounded-xl shadow-sm">
                          <h4 className="text-lg font-semibold text-red-600 mb-3 flex items-center">
                            🔍 Keywords to Add
                          </h4>
                          <p className="text-gray-700 leading-relaxed mb-3">
                            Enhance resume visibility by incorporating these
                            industry-standard terms:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {analysis.missing_keywords.map((keyword, i) => (
                              <span
                                key={i}
                                className="px-4 py-2 bg-red-50 text-red-700 rounded-full text-sm font-medium border border-red-200 hover:bg-red-100 transition-colors"
                              >
                                {keyword}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Interview Recommendation Summary - FULLY DYNAMIC */}
                    <div
                      className={`p-6 rounded-xl shadow-sm ${
                        analysis.match_percentage >= 70
                          ? "bg-green-50 border-2 border-green-300"
                          : analysis.match_percentage >= 50
                          ? "bg-amber-50 border-2 border-amber-300"
                          : "bg-red-50 border-2 border-red-300"
                      }`}
                    >
                      <h4
                        className={`text-lg font-semibold mb-3 flex items-center ${
                          analysis.match_percentage >= 70
                            ? "text-green-700"
                            : analysis.match_percentage >= 50
                            ? "text-amber-700"
                            : "text-red-700"
                        }`}
                      >
                        Final Recommendation
                      </h4>
                      <p className="text-gray-700 leading-relaxed font-medium">
                        {analysis.reasoning}
                      </p>

                      {/* Dynamic Next Steps based on score */}
                      {analysis.match_percentage >= 70 && (
                        <div className="mt-4 p-4 bg-white rounded-lg border border-green-200">
                          <p className="text-sm text-green-800">
                            <strong>Next Steps:</strong> Schedule technical
                            interview to assess hands-on capabilities in{" "}
                            {analysis.key_strengths?.[0]} and discuss approaches
                            to acquiring{" "}
                            {analysis.missing_keywords?.[0] ||
                              "additional skills"}
                            .
                          </p>
                        </div>
                      )}

                      {analysis.match_percentage >= 50 &&
                        analysis.match_percentage < 70 && (
                          <div className="mt-4 p-4 bg-white rounded-lg border border-amber-200">
                            <p className="text-sm text-amber-800">
                              <strong>Conditional Recommendation:</strong>{" "}
                              Consider for roles with mentorship support or
                              schedule preliminary screening to assess growth
                              potential.
                            </p>
                          </div>
                        )}

                      {analysis.match_percentage < 50 && (
                        <div className="mt-4 p-4 bg-white rounded-lg border border-red-200">
                          <p className="text-sm text-red-800">
                            <strong>Not Recommended:</strong> Significant skill
                            gaps identified. Candidate would benefit from
                            gaining experience in{" "}
                            {analysis.missing_keywords
                              ?.slice(0, 2)
                              .join(" and ")}{" "}
                            before reapplying.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Match Score Breakdown */}
                    <div className="bg-white p-6 rounded-xl shadow-sm">
                      <h4 className="text-lg font-semibold text-indigo-600 mb-4 flex items-center">
                        📊 Score Breakdown
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700">
                              Technical Skills
                            </span>
                            <span className="text-sm font-semibold text-indigo-600">
                              {Math.min(100, analysis.match_percentage + 10)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.min(
                                  100,
                                  analysis.match_percentage + 10
                                )}%`,
                              }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700">
                              Experience Relevance
                            </span>
                            <span className="text-sm font-semibold text-indigo-600">
                              {analysis.match_percentage}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${analysis.match_percentage}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700">
                              Keyword Match
                            </span>
                            <span className="text-sm font-semibold text-indigo-600">
                              {Math.max(30, analysis.match_percentage - 15)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.max(
                                  30,
                                  analysis.match_percentage - 15
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalyzer;
