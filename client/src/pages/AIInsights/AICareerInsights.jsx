import React, { useState, useEffect } from "react";
import Sidebar from "../dashboard/sidebar";
import { careerService } from "../../services/careerService";
import { skillService } from "../../services/skillService";
import {
  FaRobot,
  FaBrain,
  FaChartLine,
  FaLightbulb,
  FaRoad,
  FaMoneyBillWave,
} from "react-icons/fa";

function AICareerInsights() {
  const [loading, setLoading] = useState(true);
  const [mlHealthy, setMlHealthy] = useState(false);
  const [careerPrediction, setCareerPrediction] = useState(null);
  const [skillGapAnalysis, setSkillGapAnalysis] = useState(null);
  const [salaryInsights, setSalaryInsights] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [learningResources, setLearningResources] = useState(null);
  const [skills, setSkills] = useState([]);
  const [selectedCareer, setSelectedCareer] = useState(null);

  useEffect(() => {
    loadAIInsights();
  }, []);

  const loadAIInsights = async () => {
    setLoading(true);

    // Check ML service health
    const healthy = await careerService.checkMLHealth();
    setMlHealthy(healthy);

    if (!healthy) {
      setLoading(false);
      return;
    }

    // Load user skills
    const skillsResult = await skillService.getUserSkills();
    if (skillsResult.success) {
      setSkills(skillsResult.data);
    }

    // Load career prediction from localStorage
    const prediction = localStorage.getItem("careerPrediction");
    if (prediction) {
      const parsedPrediction = JSON.parse(prediction);
      setCareerPrediction(parsedPrediction);

      if (parsedPrediction.topRecommendation) {
        const topCareer = parsedPrediction.topRecommendation;
        setSelectedCareer(topCareer.career_name);

        // Load skill gap analysis
        if (topCareer.skill_gap_analysis) {
          setSkillGapAnalysis(topCareer.skill_gap_analysis);

          // Load learning resources for missing skills
          if (topCareer.skill_gap_analysis.missing_skills?.length > 0) {
            const resourcesResult = await careerService.getLearningResources(
              topCareer.skill_gap_analysis.missing_skills.slice(0, 5)
            );
            if (resourcesResult.success) {
              setLearningResources(resourcesResult.data);
            }
          }
        }

        // Load salary prediction
        const salaryResult = await careerService.getSalaryPrediction(
          topCareer.career_name,
          skillsResult.data?.length || 0,
          0
        );
        if (salaryResult.success) {
          setSalaryInsights(salaryResult.data);
        }

        // Load career roadmap
        const currentSkills = skillsResult.data?.map((s) => s.skillName) || [];
        const roadmapResult = await careerService.getRoadmap(
          topCareer.career_name,
          currentSkills
        );
        if (roadmapResult.success) {
          setRoadmap(roadmapResult.data);
        }
      }
    }

    setLoading(false);
  };

  const handleRefreshAnalysis = async () => {
    if (!selectedCareer) return;

    setLoading(true);
    const currentSkills = skills.map((s) => s.skillName);

    // Refresh skill gap
    const skillGapResult = await careerService.getSkillGapAnalysis(
      selectedCareer,
      currentSkills
    );
    if (skillGapResult.success) {
      setSkillGapAnalysis(skillGapResult.data.skill_gap_analysis);
    }

    // Refresh salary
    const salaryResult = await careerService.getSalaryPrediction(
      selectedCareer,
      skills.length,
      0
    );
    if (salaryResult.success) {
      setSalaryInsights(salaryResult.data);
    }

    // Refresh roadmap
    const roadmapResult = await careerService.getRoadmap(
      selectedCareer,
      currentSkills
    );
    if (roadmapResult.success) {
      setRoadmap(roadmapResult.data);
    }

    setLoading(false);
    alert("AI analysis refreshed successfully!");
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <FaRobot className="text-6xl text-purple-500 mx-auto mb-4 animate-pulse" />
            <div className="text-xl">AI is analyzing your career path...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!mlHealthy) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center bg-red-50 border-2 border-red-200 rounded-lg p-8">
            <FaRobot className="text-6xl text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-800 mb-2">
              AI Service Unavailable
            </h2>
            <p className="text-red-600 mb-4">
              The AI/ML service is currently not responding. Please ensure the
              Flask server is running.
            </p>
            <button
              onClick={loadAIInsights}
              className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!careerPrediction) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center bg-yellow-50 border-2 border-yellow-200 rounded-lg p-8">
            <FaBrain className="text-6xl text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-yellow-800 mb-2">
              No Career Analysis Available
            </h2>
            <p className="text-yellow-600 mb-4">
              Complete your profile to get AI-powered career insights
            </p>
            <button
              onClick={() => (window.location.href = "/profile")}
              className="bg-yellow-500 text-white px-6 py-2 rounded-lg hover:bg-yellow-600"
            >
              Complete Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 overflow-y-auto p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <FaRobot className="text-4xl text-purple-600" />
            <h1 className="text-4xl font-bold text-gray-800">
              AI Career Insights
            </h1>
          </div>
          <p className="text-gray-600">
            Powered by Machine Learning • Real-time Analysis
          </p>
          <button
            onClick={handleRefreshAnalysis}
            className="mt-4 bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600"
          >
            🔄 Refresh AI Analysis
          </button>
        </div>

        {/* ML Status Banner */}
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 mb-8 flex items-center gap-3">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-green-800 font-semibold">
            AI/ML Service Active • Last updated:{" "}
            {new Date().toLocaleTimeString()}
          </span>
        </div>

        {/* Top Career Recommendation */}
        {careerPrediction.topRecommendation && (
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg shadow-lg p-8 mb-8 text-white">
            <div className="flex items-center gap-3 mb-4">
              <FaBrain className="text-4xl" />
              <div>
                <h2 className="text-3xl font-bold">AI Recommended Career</h2>
                <p className="text-purple-100">
                  Based on your profile and ML analysis
                </p>
              </div>
            </div>

            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-6 border border-white/30 shadow-2xl">
              <h3 className="text-3xl font-bold mb-2 drop-shadow-lg">
                {careerPrediction.topRecommendation.career_name}
              </h3>
              <p className="text-lg mb-4 drop-shadow-md">
                {careerPrediction.topRecommendation.description}
              </p>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="bg-white/40 backdrop-blur-sm rounded-lg p-4 text-center border border-white/50 shadow-lg hover:scale-105 transition-transform">
                  <p className="text-4xl font-bold drop-shadow-lg">
                    {Math.round(careerPrediction.topRecommendation.match_score)}
                    %
                  </p>
                  <p className="text-sm font-semibold mt-1 drop-shadow-md">
                    AI Match Score
                  </p>
                </div>
                <div className="bg-white/40 backdrop-blur-sm rounded-lg p-4 text-center border border-white/50 shadow-lg hover:scale-105 transition-transform">
                  <p className="text-4xl font-bold drop-shadow-lg">
                    {careerPrediction.topRecommendation.growth_potential ||
                      "High"}
                  </p>
                  <p className="text-sm font-semibold mt-1 drop-shadow-md">
                    Growth Potential
                  </p>
                </div>
                <div className="bg-white/40 backdrop-blur-sm rounded-lg p-4 text-center border border-white/50 shadow-lg hover:scale-105 transition-transform">
                  <p className="text-4xl font-bold drop-shadow-lg">
                    {careerPrediction.topRecommendation.difficulty_level ||
                      "Medium"}
                  </p>
                  <p className="text-sm font-semibold mt-1 drop-shadow-md">
                    Difficulty Level
                  </p>
                </div>
              </div>

              {/* Required Skills */}
              <div className="mt-6">
                <h4 className="font-bold text-lg mb-3 drop-shadow-md">
                  Required Skills:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {careerPrediction.topRecommendation.required_skills?.map(
                    (skill, idx) => (
                      <span
                        key={idx}
                        className="px-4 py-2 bg-white/70 text-gray-800 rounded-full text-sm font-semibold shadow-md hover:shadow-lg transition-all backdrop-blur-sm border border-white/50"
                      >
                        {skill}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Skill Gap Analysis */}
        {skillGapAnalysis && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <FaChartLine className="text-3xl text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-800">
                AI Skill Gap Analysis
              </h2>
            </div>

            {/* Progress */}
            <div className="mb-6">
              <div className="flex justify-between mb-2">
                <span className="font-semibold">Skill Completion</span>
                <span className="text-purple-600 font-bold">
                  {skillGapAnalysis.completion_percentage}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-6">
                <div
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-6 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                  style={{
                    width: `${skillGapAnalysis.completion_percentage}%`,
                  }}
                >
                  <span className="text-white text-xs font-bold">
                    {skillGapAnalysis.completion_percentage}%
                  </span>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                {skillGapAnalysis.status}
              </p>
            </div>

            {/* Skills by Priority */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Critical */}
              {skillGapAnalysis.skill_priority?.critical?.length > 0 && (
                <div className="border-2 border-red-300 rounded-lg p-4 bg-red-50">
                  <h3 className="font-bold text-red-700 mb-3 flex items-center gap-2">
                    <span className="text-2xl">🔴</span> Critical Skills
                  </h3>
                  <div className="space-y-2">
                    {skillGapAnalysis.skill_priority.critical.map(
                      (skill, idx) => (
                        <div
                          key={idx}
                          className="bg-white p-2 rounded border-l-4 border-red-500"
                        >
                          <p className="text-sm font-semibold">{skill}</p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Important */}
              {skillGapAnalysis.skill_priority?.important?.length > 0 && (
                <div className="border-2 border-yellow-300 rounded-lg p-4 bg-yellow-50">
                  <h3 className="font-bold text-yellow-700 mb-3 flex items-center gap-2">
                    <span className="text-2xl">🟡</span> Important Skills
                  </h3>
                  <div className="space-y-2">
                    {skillGapAnalysis.skill_priority.important.map(
                      (skill, idx) => (
                        <div
                          key={idx}
                          className="bg-white p-2 rounded border-l-4 border-yellow-500"
                        >
                          <p className="text-sm font-semibold">{skill}</p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Nice to Have */}
              {skillGapAnalysis.skill_priority?.nice_to_have?.length > 0 && (
                <div className="border-2 border-green-300 rounded-lg p-4 bg-green-50">
                  <h3 className="font-bold text-green-700 mb-3 flex items-center gap-2">
                    <span className="text-2xl">🟢</span> Nice to Have
                  </h3>
                  <div className="space-y-2">
                    {skillGapAnalysis.skill_priority.nice_to_have.map(
                      (skill, idx) => (
                        <div
                          key={idx}
                          className="bg-white p-2 rounded border-l-4 border-green-500"
                        >
                          <p className="text-sm font-semibold">{skill}</p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Salary Insights */}
        {salaryInsights && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <FaMoneyBillWave className="text-3xl text-green-600" />
              <h2 className="text-2xl font-bold text-gray-800">
                AI Salary Predictions
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Current Expected Range */}
              {salaryInsights.predicted_range && (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 border-2 border-green-200">
                  <h3 className="text-lg font-semibold mb-3">
                    Current Expected Range
                  </h3>
                  <p className="text-4xl font-bold text-green-600 mb-2">
                    ₹{salaryInsights.predicted_range[0]}-
                    {salaryInsights.predicted_range[1]}L
                  </p>
                  <p className="text-sm text-gray-600">
                    Per annum • Based on your current skills
                  </p>
                  {salaryInsights.skill_adjustment && (
                    <p className="text-sm text-gray-500 mt-2">
                      Skill Adjustment: {salaryInsights.skill_adjustment}
                    </p>
                  )}
                </div>
              )}

              {/* Potential with All Skills - only show if data exists */}
              {salaryInsights.potential_with_all_skills ? (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border-2 border-blue-200">
                  <h3 className="text-lg font-semibold mb-3">
                    Potential with All Skills
                  </h3>
                  <p className="text-4xl font-bold text-blue-600 mb-2">
                    ₹{salaryInsights.potential_with_all_skills[0]}-
                    {salaryInsights.potential_with_all_skills[1]}L
                  </p>
                  <p className="text-sm text-gray-600">
                    Per annum • After completing skill gap
                  </p>
                </div>
              ) : (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border-2 border-blue-200">
                  <h3 className="text-lg font-semibold mb-3">
                    Growth Potential
                  </h3>
                  <p className="text-2xl font-bold text-blue-600 mb-2">
                    Complete skill gap analysis for detailed projections
                  </p>
                  <p className="text-sm text-gray-600">
                    Add more skills to see your earning potential
                  </p>
                </div>
              )}
            </div>

            {/* Salary Growth Factors */}
            {salaryInsights.factors && (
              <div className="mt-6 bg-gray-50 rounded-lg p-4">
                <h3 className="font-bold mb-3">Factors Affecting Salary:</h3>
                <ul className="space-y-2">
                  {Object.entries(salaryInsights.factors).map(
                    ([key, value], idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <span className="text-purple-600">•</span>
                        <span className="capitalize">
                          {key.replace(/_/g, " ")}:
                        </span>
                        <span className="font-semibold">{value}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}

            {/* Base Range Info */}
            {salaryInsights.base_range && (
              <div className="mt-4 text-sm text-gray-500 italic">
                Base salary range: ₹{salaryInsights.base_range[0]}-
                {salaryInsights.base_range[1]}L • {salaryInsights.note}
              </div>
            )}
          </div>
        )}

        {/* Career Roadmap */}
        {roadmap && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <FaRoad className="text-3xl text-purple-600" />
              <h2 className="text-2xl font-bold text-gray-800">
                AI-Generated Career Roadmap
              </h2>
            </div>

            {roadmap.milestones && (
              <div className="space-y-6">
                {roadmap.milestones.map((milestone, idx) => (
                  <div
                    key={idx}
                    className="relative pl-8 pb-8 border-l-4 border-purple-300 last:border-0"
                  >
                    {/* Timeline dot */}
                    <div className="absolute left-0 top-0 transform -translate-x-1/2 w-6 h-6 bg-purple-500 rounded-full border-4 border-white"></div>

                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-bold text-purple-800">
                          {milestone.phase}
                        </h3>
                        <span className="bg-purple-200 text-purple-800 px-3 py-1 rounded-full text-sm font-semibold">
                          {milestone.timeframe}
                        </span>
                      </div>

                      {milestone.skills && (
                        <div className="mb-3">
                          <p className="text-sm font-semibold text-gray-700 mb-2">
                            Skills to Learn:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {milestone.skills.map((skill, skillIdx) => (
                              <span
                                key={skillIdx}
                                className="px-3 py-1 bg-white rounded-full text-sm border border-purple-300"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {milestone.actions && (
                        <div>
                          <p className="text-sm font-semibold text-gray-700 mb-2">
                            Action Items:
                          </p>
                          <ul className="space-y-1">
                            {milestone.actions.map((action, actionIdx) => (
                              <li
                                key={actionIdx}
                                className="text-sm text-gray-600 flex items-start gap-2"
                              >
                                <span className="text-purple-600 mt-1">✓</span>
                                {action}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* AI Learning Resources */}
        {learningResources && Object.keys(learningResources).length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <FaLightbulb className="text-3xl text-yellow-600" />
              <h2 className="text-2xl font-bold text-gray-800">
                AI-Curated Learning Resources
              </h2>
            </div>

            <div className="space-y-6">
              {Object.entries(learningResources).map(
                ([skill, courses], idx) => (
                  <div key={idx}>
                    <h3 className="text-xl font-bold text-purple-700 mb-3">
                      📚 {skill}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {courses.map((course, courseIdx) => (
                        <div
                          key={courseIdx}
                          className="border-2 border-purple-200 rounded-lg p-4 hover:shadow-md transition"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-gray-800">
                              {course.course}
                            </h4>
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-semibold">
                              {course.platform}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            by {course.provider}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                            <span>⏱️ {course.duration}</span>
                            <span>📊 {course.level}</span>
                          </div>
                          {course.link && (
                            <a
                              href={course.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block w-full bg-purple-500 text-white text-center py-2 rounded hover:bg-purple-600 transition text-sm font-semibold"
                            >
                              Start Learning →
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {/* Alternative Career Paths */}
        {careerPrediction.alternativeCareers &&
          careerPrediction.alternativeCareers.length > 0 && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                🔄 Alternative Career Paths (AI Recommended)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {careerPrediction.alternativeCareers.map((career, idx) => (
                  <div
                    key={idx}
                    className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-800">
                        {career.career_name}
                      </h3>
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                        {Math.round(career.match_score)}%
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      {career.description}
                    </p>
                    <div className="flex gap-2 text-xs">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded">
                        {career.difficulty_level}
                      </span>
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded">
                        {career.growth_potential} Growth
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
      </div>
    </div>
  );
}

export default AICareerInsights;
