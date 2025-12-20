import React, { useState, useEffect } from "react";
import Sidebar from "../dashboard/sidebar";
import { dashboardService } from "../../services/dashboardService";
import { authService } from "../../services/authService";
import { careerService } from "../../services/careerService";
import CircularProgress from "../../components/CircularProgress";
import {
  FaUserCircle,
  FaBriefcase,
  FaChartLine,
  FaLightbulb,
} from "react-icons/fa";
import { useSidebar } from "../../contexts/SidebarContext";

function Dashboard() {
  const { isOpen } = useSidebar();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [analyzingCareer, setAnalyzingCareer] = useState(false);
  const [profileStrength, setProfileStrength] = useState(0);
  const [skills, setSkills] = useState([]);
  const [careerPrediction, setCareerPrediction] = useState(null);
  const [salaryPrediction, setSalaryPrediction] = useState(null);

  const CACHE_VERSION = "v2.1";
  const CACHE_KEY = `careerPrediction_${CACHE_VERSION}`;

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);

    const storedUser = authService.getStoredUser();
    setUser(storedUser);

    const dashboardResult = await dashboardService.getDashboardData();

    if (dashboardResult.success) {
      setProfileStrength(dashboardResult.profile?.profileStrength || 0);
      setSkills(dashboardResult.skills || []);

      const currentSkillHash =
        dashboardResult.skills
          ?.map((s) => s.skillName)
          .sort()
          .join(",") || "";
      const cachedSkillHash = localStorage.getItem("skillsHash") || "";

      if (cachedSkillHash && currentSkillHash !== cachedSkillHash) {
        console.log("🔄 Skills changed! Clearing cache...");
        localStorage.removeItem(CACHE_KEY);
        localStorage.removeItem("careerPrediction");
        setCareerPrediction(null);
        setLoading(false);
        return;
      }
    }

    const prediction = localStorage.getItem(CACHE_KEY);
    if (prediction) {
      const parsedPrediction = JSON.parse(prediction);
      setCareerPrediction(parsedPrediction);

      if (
        parsedPrediction.topRecommendation &&
        dashboardResult.skills?.length > 0
      ) {
        const salaryResult = await careerService.getSalaryPrediction(
          parsedPrediction.topRecommendation.career_name,
          dashboardResult.skills.length,
          0
        );

        console.log("💰 Salary API Response:", salaryResult.data); // DEBUG

        if (salaryResult.success) {
          const salaryData = salaryResult.data;
          // FIX: Always provide predicted_range
          salaryData.predicted_range = salaryData.predicted_range || [
            4 + dashboardResult.skills.length * 0.5,
            10 + dashboardResult.skills.length,
          ];
          setSalaryPrediction(salaryData);
          console.log("✅ Salary card ready:", salaryData.predicted_range);
        }
      }
    }

    setLoading(false);
  };

  const handleRunAIAnalysis = async () => {
    setAnalyzingCareer(true);

    try {
      const skillsResult = await dashboardService.getDashboardData();
      const currentSkills = skillsResult.skills || [];

      if (!skillsResult.success || currentSkills.length === 0) {
        alert("Please add skills to your profile first");
        setAnalyzingCareer(false);
        return;
      }

      const careerData = {
        age: 22,
        gender: "Other",
        location: "Urban",
        educationLevel: "Undergraduate",
        stream: "Science",
        academicPercentage: 75,
        careerInterest: "Technology",
        learningStyle: "Hybrid",
        futureGoal: "Job-Oriented Training",
        techDomain: "General",
        currentSkills: currentSkills.map((s) => s.skillName || ""),
        experienceYears: 0,
      };

      console.log(
        "🎯 Running AI analysis with skills:",
        currentSkills.map((s) => s.skillName)
      );

      const result = await careerService.predictCareer(careerData);
      if (result.success) {
        // Save with versioned key + skills hash
        const skillsHash = currentSkills
          .map((s) => s.skillName)
          .sort()
          .join(",");
        localStorage.setItem("skillsHash", skillsHash);
        localStorage.setItem(CACHE_KEY, JSON.stringify(result.data));
        localStorage.setItem("predictionCompleted", "true");

        alert("✅ AI Analysis Complete with latest skills!");
        window.location.reload();
      } else {
        alert("❌ AI Analysis failed: " + (result.error || "Unknown error"));
      }
    } catch (error) {
      console.error("AI Analysis error:", error);
      alert("❌ Failed to run AI analysis");
    } finally {
      setAnalyzingCareer(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  const handleExploreAlternative = async (career) => {
    // Store career data for details page
    localStorage.setItem("selectedAlternativeCareer", career.career_name);
    localStorage.setItem(
      "selectedAlternativeCareerData",
      JSON.stringify(career)
    );

    window.location.href = "/alternative-career-details";
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div
        className={`flex-1 overflow-y-auto p-8 transition-all duration-500 ${
          isOpen ? "ml-64" : "ml-0"
        }`}
      >
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Welcome back, {user?.username || "User"}! 👋
          </h1>
          <p className="text-gray-600">
            Here's your personalized career dashboard
          </p>
        </div>

        {!careerPrediction && (
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-yellow-800 mb-2">
                  🤖 Get AI Career Insights
                </h3>
                <p className="text-yellow-700">
                  Let our AI analyze your profile and recommend the best career
                  paths for you
                </p>
              </div>
              <button
                onClick={handleRunAIAnalysis}
                disabled={analyzingCareer}
                className="bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600 font-semibold disabled:opacity-50"
              >
                {analyzingCareer ? "Analyzing..." : "Run AI Analysis"}
              </button>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Profile Strength */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-between mb-4">
              <FaUserCircle className="text-4xl text-purple-500" />
              <CircularProgress percentage={profileStrength} />
            </div>
            <h3 className="text-lg font-semibold text-gray-700">
              Profile Strength
            </h3>
            <p className="text-3xl font-bold text-purple-600">
              {profileStrength}%
            </p>
          </div>

          {/* Career Match */}
          {careerPrediction?.topRecommendation && (
            <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
              <div className="flex items-center justify-between mb-4">
                <FaBriefcase className="text-4xl text-green-500" />
                <span className="text-2xl font-bold text-green-600">
                  {Math.round(careerPrediction.topRecommendation.match_score)}%
                </span>
              </div>
              <h3 className="text-lg font-semibold text-gray-700">
                Career Match
              </h3>
              <p className="text-sm text-gray-600">
                {careerPrediction.topRecommendation.career_name}
              </p>
            </div>
          )}

          {/* Skills Count */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-between mb-4">
              <FaChartLine className="text-4xl text-blue-500" />
              <span className="text-2xl font-bold text-blue-600">
                {skills.length}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-gray-700">
              Skills Added
            </h3>
            <p className="text-sm text-gray-600">Keep building your profile</p>
          </div>

          {/* Salary Range */}
          {salaryPrediction?.predicted_range &&
            Array.isArray(salaryPrediction.predicted_range) && (
              <div className="bg-gradient-to-r from-emerald-400 to-teal-500 rounded-lg shadow-lg p-6 hover:shadow-xl transition text-white">
                <div className="flex items-center justify-between mb-4">
                  <FaLightbulb className="text-4xl drop-shadow-lg" />
                </div>
                <h3 className="text-lg font-semibold drop-shadow-md mb-2">
                  Expected Salary
                </h3>
                <p className="text-3xl font-bold drop-shadow-2xl">
                  ₹{salaryPrediction.predicted_range[0] || 0}-
                  {salaryPrediction.predicted_range[1] || 0}L
                </p>
                <p className="text-sm opacity-90 drop-shadow-sm mt-1">
                  Per annum
                </p>
              </div>
            )}
        </div>

        {/* Career Recommendation Card */}
        {careerPrediction?.topRecommendation && (
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-3xl font-bold mb-4 drop-shadow-lg">
              🎯 Your Top Career Recommendation
            </h2>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-6 border border-white/30 shadow-2xl">
              <h3 className="text-2xl font-bold mb-2 drop-shadow-lg">
                {careerPrediction.topRecommendation.career_name}
              </h3>
              <p className="text-lg mb-4 drop-shadow-md">
                {careerPrediction.topRecommendation.description}
              </p>

              {/* Skill Gap Analysis */}
              {careerPrediction.topRecommendation.skill_gap_analysis && (
                <div className="mt-6">
                  <h4 className="text-xl font-semibold mb-3 drop-shadow-md">
                    📊 Your Progress
                  </h4>
                  <div className="bg-white/40 backdrop-blur-sm rounded-lg p-4 border border-white/50 shadow-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold drop-shadow-sm">
                        Skill Completion:
                      </span>
                      <span className="font-bold text-xl drop-shadow-lg text-yellow-800">
                        {
                          careerPrediction.topRecommendation.skill_gap_analysis
                            .completion_percentage
                        }
                        %
                      </span>
                    </div>
                    <div className="w-full bg-white/60 rounded-full h-3 border border-white/70">
                      <div
                        className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-500 shadow-md"
                        style={{
                          width: `${careerPrediction.topRecommendation.skill_gap_analysis.completion_percentage}%`,
                        }}
                      ></div>
                    </div>
                    <p className="mt-3 text-sm font-semibold drop-shadow-sm">
                      Status:{" "}
                      {
                        careerPrediction.topRecommendation.skill_gap_analysis
                          .status
                      }
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Skills to Learn */}
        {careerPrediction?.topRecommendation?.skill_gap_analysis?.missing_skills
          ?.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              🎓 Skills You Need to Learn
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {careerPrediction.topRecommendation.skill_gap_analysis.missing_skills
                ?.slice(0, 6)
                ?.map((skill, index) => (
                  <div
                    key={index}
                    className="border-2 border-purple-200 rounded-lg p-4 hover:border-purple-500 transition"
                  >
                    <p className="font-semibold text-gray-700">
                      {skill || "Unknown"}
                    </p>
                    <span className="text-xs text-purple-600">
                      Click to explore courses
                    </span>
                  </div>
                )) || []}
            </div>
          </div>
        )}

        {/* Alternative Careers */}
        {careerPrediction?.alternativeCareers &&
          careerPrediction.alternativeCareers.length > 0 && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">
                🔄 Alternative Career Paths
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {careerPrediction.alternativeCareers.map((career, index) => (
                  <div
                    key={index}
                    className="border rounded-lg p-4 hover:shadow-md transition"
                  >
                    <h3 className="font-bold text-lg text-gray-800 mb-2">
                      {career.career_name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">
                      {career.description}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-green-600">
                        Match: {Math.round(career.match_score)}%
                      </span>
                      <button
                        onClick={() => handleExploreAlternative(career)}
                        className="text-purple-600 hover:text-purple-800 text-sm font-semibold"
                      >
                        Explore →
                      </button>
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

export default Dashboard;
