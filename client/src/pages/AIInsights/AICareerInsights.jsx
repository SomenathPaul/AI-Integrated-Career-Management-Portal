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
  FaClock,
  FaGraduationCap,
} from "react-icons/fa";
import { useSidebar } from "../../contexts/SidebarContext";

function AICareerInsights() {
  const { isOpen } = useSidebar();
  const [loading, setLoading] = useState(true);
  const [mlHealthy, setMlHealthy] = useState(false);
  const [careerPrediction, setCareerPrediction] = useState(null);
  const [skillGapAnalysis, setSkillGapAnalysis] = useState(null);
  const [salaryInsights, setSalaryInsights] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [learningResources, setLearningResources] = useState(null);
  const [skills, setSkills] = useState([]);
  const [selectedCareer, setSelectedCareer] = useState(null);

  const CACHE_VERSION = "v2.1";
  const CACHE_KEY = `careerPrediction_${CACHE_VERSION}`;

  useEffect(() => {
    loadAIInsights();
  }, []);

  const loadAIInsights = async () => {
    setLoading(true);

    const skillsResult = await skillService.getUserSkills();
    const currentSkillHash = skillsResult.data
      ?.map((s) => s.skillName)
      .sort()
      .join(",");
    const cachedSkillsHash = localStorage.getItem("skillsHash");

    // CLEAR CACHE if skills changed
    if (cachedSkillsHash !== currentSkillHash) {
      console.log("🔄 Skills changed! Clearing career cache...");
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem("skillsHash");
    }

    // Check ML service health
    const healthy = await careerService.checkMLHealth();
    setMlHealthy(healthy);

    if (!healthy) {
      setLoading(false);
      return;
    }

    let currentSkillNames = [];
    if (skillsResult.success) {
      setSkills(skillsResult.data);
      currentSkillNames = skillsResult.data.map((s) => s.skillName);
      console.log("📊 Loaded user skills:", currentSkillNames);
    }

    // Load career prediction from localStorage
    const prediction = localStorage.getItem(CACHE_KEY);
    if (prediction) {
      const parsedPrediction = JSON.parse(prediction);
      setCareerPrediction(parsedPrediction);
      console.log("🔍 FULL ML Response:", parsedPrediction);

      const topCareer = parsedPrediction.topRecommendation;
      if (topCareer) {
        setSelectedCareer(topCareer.career_name);

        // SAFE RECALCULATION:
        console.log(
          "🔄 Recalculating skill gap with current skills",
          currentSkillNames
        );
        const skillGapResult = await careerService.getSkillGapAnalysis(
          topCareer.career_name,
          currentSkillNames
        );

        if (skillGapResult.success && skillGapResult.data?.skill_gap_analysis) {
          const updatedSkillGap = skillGapResult.data.skill_gap_analysis;
          setSkillGapAnalysis(updatedSkillGap);
          console.log(" Updated skill gap:", updatedSkillGap);

          const missingSkills = updatedSkillGap.missing_skills || [];
          if (missingSkills.length > 0) {
            const resourcesResult = await careerService.getLearningResources(
              missingSkills.slice(0, 5)
            );
            if (resourcesResult.success) {
              setLearningResources(resourcesResult.data);
            }
          } else {
            setLearningResources(null);
          }
        } else {
          // Fallback
          setSkillGapAnalysis(topCareer.skill_gap_analysis || {});
        }

        // Roadmap (always safe)
        if (topCareer.roadmapvisualization?.nodes?.length > 0) {
          console.log(
            `🗺️ ML Roadmap found: ${topCareer.roadmapvisualization.nodes.length} nodes`
          );
        }
      }
    }

    setLoading(false);
  };

  //  Smart course generator from ML data (ADD THIS)
  const generateCoursesFromMLData = (
    coursesArray,
    missingSkills,
    careerName
  ) => {
    const courses = {};

    // Map ML courses array to structured format
    if (coursesArray?.length > 0) {
      coursesArray.forEach((course) => {
        courses[course] = [
          {
            course: `${course} for ${careerName}`,
            provider: "Top Universities",
            platform: "Coursera/Udemy",
            duration: "3-6 months",
            level: "Beginner-Intermediate",
            link: `https://www.coursera.org/search?query=${encodeURIComponent(
              course
            )}`,
          },
        ];
      });
    }

    // Generate courses for missing skills
    if (missingSkills?.length > 0) {
      missingSkills.forEach((skill) => {
        if (!courses[skill]) {
          courses[skill] = [
            {
              course: `${
                skill.charAt(0).toUpperCase() + skill.slice(1)
              } Fundamentals`,
              provider: "Industry Experts",
              platform: "Udemy/Coursera",
              duration: "1-2 months",
              level: "Beginner",
              link: `https://www.udemy.com/courses/search/?q=${encodeURIComponent(
                skill
              )}`,
            },
          ];
        }
      });
    }

    return courses;
  };

  // Replace entire handleRefreshAnalysis function (lines ~170-200)
  const handleRefreshAnalysis = async () => {
    if (!selectedCareer) {
      alert("Please wait for initial analysis to complete");
      return;
    }

    localStorage.removeItem(CACHE_KEY);
    console.log("🗑️ Cache cleared for fresh analysis");

    setLoading(true);

    try {
      const currentSkills = (skills || []).map((s) => s.skillName || "");
      console.log("🔄 Refreshing with skills:", currentSkills);

      // Skill gap (SAFE)
      const skillGapResult = await careerService.getSkillGapAnalysis(
        selectedCareer,
        currentSkills
      );
      if (skillGapResult.success && skillGapResult.data?.skill_gap_analysis) {
        setSkillGapAnalysis(skillGapResult.data.skill_gap_analysis);

        // SAFE missing skills (LINE 181)
        const missingSkills =
          skillGapResult.data.skill_gap_analysis.missing_skills || [];
        if (missingSkills.length > 0) {
          const resourcesResult = await careerService.getLearningResources(
            missingSkills.slice(0, 5)
          );
          if (resourcesResult.success)
            setLearningResources(resourcesResult.data);
        } else {
          setLearningResources(null);
        }
      }

      // Salary & Roadmap (safe fallbacks)
      const salaryResult = await careerService.getSalaryPrediction(
        selectedCareer,
        currentSkills.length,
        0
      );
      if (salaryResult.success) setSalaryInsights(salaryResult.data);

      const roadmapResult = await careerService.getRoadmap(
        selectedCareer,
        currentSkills
      );
      if (roadmapResult.success) setRoadmap(roadmapResult.data);
    } catch (error) {
      console.error("Refresh failed:", error);
    } finally {
      setLoading(false);
      alert("✅ Analysis refreshed!");
    }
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

      <div
        className={`flex-1 overflow-y-auto p-8 transition-all duration-500 ${
          isOpen ? "ml-64" : "ml-0"
        }`}
      >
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
        {careerPrediction.topRecommendation.roadmap_visualization?.nodes
          ?.length > 0 ? (
          <div className="bg-white/90 backdrop-blur-xl border border-white/70 rounded-3xl shadow-2xl p-8 mb-8">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
                <FaRoad className="text-2xl text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Career Roadmap
                </h2>
                <p className="text-lg text-gray-600 font-medium">
                  {
                    careerPrediction.topRecommendation.roadmap_visualization
                      .nodes.length
                  }{" "}
                  steps to{" "}
                  <span className="font-bold text-indigo-600">
                    {careerPrediction.topRecommendation.career_name}
                  </span>
                </p>
              </div>
            </div>

            {/* Timeline Container */}
            <div className="relative">
              {/* Vertical Timeline Line */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-400 via-purple-400 to-emerald-400 rounded-full shadow-lg"></div>

              {/* Timeline Steps */}
              <div className="space-y-6">
                {careerPrediction.topRecommendation.roadmap_visualization.nodes.map(
                  (node, idx) => {
                    const isStart = node.type === "start";
                    const isPhase = node.type === "phase";
                    const isMilestone = node.type === "milestone";
                    const isGoal = node.type === "goal";

                    const colors = {
                      start: {
                        bg: "bg-emerald-500",
                        border: "border-emerald-400",
                        text: "text-emerald-50 drop-shadow-lg",
                      },
                      phase: {
                        bg: "bg-indigo-500",
                        border: "border-indigo-400",
                        text: "text-indigo-50 drop-shadow-lg",
                      },
                      milestone: {
                        bg: "bg-amber-500",
                        border: "border-amber-400",
                        text: "text-amber-50 drop-shadow-lg",
                      },
                      goal: {
                        bg: "bg-purple-500",
                        border: "border-purple-400",
                        text: "text-purple-50 drop-shadow-lg",
                      },
                    };

                    const colorClass = isStart
                      ? colors.start
                      : isPhase
                      ? colors.phase
                      : isMilestone
                      ? colors.milestone
                      : colors.goal;

                    return (
                      <div
                        key={node.id}
                        className="group relative flex items-start gap-6"
                      >
                        {/* Step Indicator */}
                        <div className="flex flex-col items-center z-10">
                          <div
                            className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl border-4 ${colorClass.border} group-hover:scale-110 transition-all duration-300 ${colorClass.bg}`}
                          >
                            <span
                              className={`font-bold text-lg ${colorClass.text}`}
                            >
                              {isStart
                                ? "🚀"
                                : isPhase
                                ? idx + 1
                                : isMilestone
                                ? "⭐"
                                : isGoal
                                ? "🎯"
                                : "●"}
                            </span>
                          </div>
                          <div className="w-2 h-2 bg-indigo-400 rounded-full mt-1 group-hover:scale-125 transition-transform"></div>
                        </div>

                        {/* Content Card - FIXED TEXT VISIBILITY */}
                        <div className="flex-1 bg-white/95 backdrop-blur-sm rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-2xl hover:-translate-x-2 transition-all duration-300 group-hover:bg-white min-h-[120px]">
                          {/* Title & Duration */}
                          <div className="flex items-start justify-between mb-4">
                            <h3
                              className={`font-bold text-xl pr-12 text-gray-900 drop-shadow-sm group-hover:text-indigo-900 transition-all`}
                            >
                              {node.data?.label || node.label || "Career Step"}
                            </h3>
                            {node.data?.duration && (
                              <div className="bg-white px-3 py-1.5 rounded-xl text-sm font-semibold text-gray-800 shadow-md border border-gray-200">
                                <FaClock className="inline w-3 h-3 mr-1 text-gray-600" />
                                {node.data.duration}
                              </div>
                            )}
                          </div>

                          {/* Description */}
                          {(node.data?.description || node.description) && (
                            <p className="text-gray-700 text-sm leading-relaxed mb-4 line-clamp-3 font-medium">
                              {node.data?.description || node.description}
                            </p>
                          )}

                          {/* Skills */}
                          {node.data?.skills?.length > 0 && (
                            <div className="mb-4">
                              <div className="flex items-center gap-2 text-xs font-semibold text-gray-700 uppercase tracking-wide mb-2 bg-gray-100 px-2 py-1 rounded-lg">
                                <FaGraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                                Key Skills
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {node.data.skills
                                  .slice(0, 6)
                                  .map((skill, sidx) => (
                                    <span
                                      key={sidx}
                                      className="px-2.5 py-1 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 text-xs font-medium rounded-lg border border-indigo-200 hover:from-indigo-200 hover:shadow-sm transition-all"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                {node.data.skills.length > 6 && (
                                  <span className="px-2.5 py-1 bg-gray-100 text-gray-500 text-xs rounded-lg font-medium">
                                    +{node.data.skills.length - 6}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Status Badge */}
                          {(node.data?.status || node.status) && (
                            <div
                              className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold shadow-md border-2 font-semibold ${
                                (node.data?.status || node.status) === "active"
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                  : (node.data?.status || node.status) ===
                                    "completed"
                                  ? "bg-green-100 text-green-800 border-green-200"
                                  : "bg-amber-100 text-amber-800 border-amber-200"
                              }`}
                            >
                              {(node.data?.status || node.status).toUpperCase()}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            {/* Progress Summary */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Progress Overview</span>
                <div className="flex items-center gap-6">
                  <span className="font-semibold text-indigo-700">
                    Ready to start your journey
                  </span>
                  <button className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:shadow-xl hover:scale-105 transition-all shadow-lg border-0">
                    Track Progress →
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : roadmap ? (
          <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8 border border-gray-200">
            <div className="flex items-center gap-4 mb-6">
              <FaRoad className="text-3xl text-indigo-600" />
              <h2 className="text-2xl font-bold text-gray-800">
                Career Roadmap
              </h2>
            </div>
            <div className="text-gray-700 text-lg leading-relaxed">
              {roadmap}
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-gray-50 to-indigo-50 rounded-3xl p-12 text-center mb-8 border-2 border-dashed border-indigo-200 shadow-xl">
            <div className="w-20 h-20 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
              <FaRoad className="text-3xl text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
              Your Roadmap Awaits
            </h3>
            <p className="text-lg text-gray-600 mb-6 max-w-md mx-auto">
              Click refresh to generate your personalized step-by-step career
              roadmap
            </p>
            <button
              onClick={handleRefreshAnalysis}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-8 py-3 rounded-2xl font-semibold text-lg hover:shadow-2xl hover:scale-105 transition-all shadow-xl"
            >
              Generate Roadmap
            </button>
          </div>
        )}

        {learningResources && Object.keys(learningResources).length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            {/* Header + Counter */}
            <div className="flex items-center gap-3 mb-6">
              <FaLightbulb className="text-3xl text-yellow-600" />
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  📚 AI Recommended Courses (
                  {Object.values(learningResources).flat().length} Total)
                </h2>
                <p className="text-gray-600 text-sm">
                  Generated from ML analysis for {selectedCareer}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 h-[500px] overflow-y-auto p-4 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 rounded-2xl">
              {Object.values(learningResources)
                .flat()
                .map((course, idx) => (
                  <div
                    key={idx}
                    className="group bg-white border-2 border-gray-100 rounded-xl p-4 hover:shadow-xl hover:border-purple-400 hover:scale-[1.02] transition-all h-[240px] flex flex-col justify-between shadow-sm"
                  >
                    {/* Course Header */}
                    <div className="mb-3">
                      <h4 className="font-bold text-sm text-gray-800 group-hover:text-purple-800 transition line-clamp-2 leading-tight">
                        {course.course}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1">
                        by {course.provider}
                      </p>
                    </div>

                    {/* Platform Badge */}
                    <span className="bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 px-3 py-1 rounded-full text-xs font-semibold self-start mb-3">
                      {course.platform}
                    </span>

                    {/* Course Details */}
                    <div className="space-y-1 text-xs text-gray-600 flex-grow">
                      <div className="flex items-center gap-1">
                        <FaClock className="text-xs" />
                        <span>{course.duration}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FaGraduationCap className="text-xs" />
                        <span>{course.level}</span>
                      </div>
                    </div>

                    {/* CTA Button */}
                    <a
                      href={course.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-center py-3 rounded-lg font-semibold text-xs shadow-lg hover:shadow-xl hover:from-purple-600 transition-all mt-auto"
                    >
                      🚀 Start Learning
                    </a>
                  </div>
                ))}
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
