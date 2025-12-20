import React, { useState, useEffect } from "react";
import Sidebar from "../dashboard/sidebar";
import {
  careerService,
  getAlternativeCareerAnalysis,
} from "../../services/careerService";
import { skillService } from "../../services/skillService";
import {
  FaBrain,
  FaChartLine,
  FaMoneyBillWave,
  FaGraduationCap,
  FaRoad,
} from "react-icons/fa";
import { useSidebar } from "../../contexts/SidebarContext";

function AlternativeCareerDetails() {
  const { isOpen } = useSidebar();
  const [careerData, setCareerData] = useState(null);
  const [mlAnalysis, setMlAnalysis] = useState(null);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlternativeCareer();
  }, []);

  const loadAlternativeCareer = async () => {
    setLoading(true);

    // Get career from localStorage
    const selectedCareerData = localStorage.getItem(
      "selectedAlternativeCareerData"
    );
    if (selectedCareerData) {
      const career = JSON.parse(selectedCareerData);
      setCareerData(career);

      // Load user's skills
      const skillsResult = await skillService.getUserSkills();
      if (skillsResult.success) {
        setSkills(skillsResult.data);
        const currentSkills = skillsResult.data.map((s) => s.skillName);

        // DYNAMIC ML CALL - Works for ANY career!
        const analysisResult = await getAlternativeCareerAnalysis(
          career.career_name,
          currentSkills
        );

        if (analysisResult.success) {
          setMlAnalysis(analysisResult.data);
        }
      }
    }

    setLoading(false);
  };

  const getCourseLink = (skill, careerName) => {
    return `https://www.udemy.com/courses/search/?q=${encodeURIComponent(
      `${skill} ${careerName}`
    )}`;
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-xl text-gray-600">
            Analyzing {careerData?.career_name}...
          </div>
        </div>
      </div>
    );
  }

  if (!careerData) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Career not found
            </h2>
            <button
              onClick={() => window.history.back()}
              className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600"
            >
              ← Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const missingSkills = mlAnalysis?.missing_skills || [];
  const salaryData = mlAnalysis?.salary_prediction || {
    predicted_range: [5, 15],
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div
        className={`flex-1 overflow-y-auto p-8 transition-all duration-500 ${
          isOpen ? "ml-64" : "ml-0"
        }`}
      >
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={() => window.history.back()}
              className="text-purple-600 hover:text-purple-800 text-lg font-semibold flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-purple-50 transition-all"
            >
              ← Back
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                {careerData.career_name}
              </h1>
              <p className="text-gray-600 flex items-center gap-2">
                {Math.round(careerData.match_score || 0)}% Match •
                <span className="font-semibold text-green-600">
                  High Demand
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Overview + Salary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Overview */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-4">
                <FaBrain className="text-2xl text-purple-600" />
                <h3 className="font-bold text-xl text-gray-800">Overview</h3>
              </div>
              <p className="text-gray-700 mb-4 leading-relaxed">
                {careerData.description?.substring(0, 150)}...
              </p>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="font-bold text-lg text-blue-700">
                    {careerData.growth_potential || "High"}
                  </div>
                  <div className="text-blue-600">Growth</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="font-bold text-lg text-purple-700">
                    {careerData.difficulty_level || "Medium"}
                  </div>
                  <div className="text-purple-600">Difficulty</div>
                </div>
              </div>
            </div>

            {/* Salary */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-3">
                <FaMoneyBillWave className="text-2xl" />
                <h3 className="font-bold text-xl">Expected Salary</h3>
              </div>
              <div className="text-3xl font-bold mb-2">
                ₹{(salaryData.predicted_range?.[0] || 5).toFixed(1)}-
                {(salaryData.predicted_range?.[1] || 15).toFixed(1)}L
              </div>
              <p className="text-sm opacity-90">
                {skills.length} skills •{" "}
                {skills.length > 5 ? "Competitive" : "Entry-level"}
              </p>
            </div>
          </div>

          {/* DYNAMIC SKILLS FROM ML MODEL */}
          {missingSkills.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-4">
                <FaChartLine className="text-2xl text-red-600" />
                <h3 className="font-bold text-xl text-gray-800">
                  🎯 Skills You Need ({missingSkills.length})
                </h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {missingSkills.map((skill, idx) => (
                  <div
                    key={idx}
                    className="group bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200 p-4 rounded-lg hover:shadow-md hover:border-red-400 hover:scale-105 transition-all cursor-pointer"
                  >
                    <div className="font-bold text-sm text-gray-800 mb-1">
                      {skill}
                    </div>
                    <div className="text-xs text-red-700 font-medium bg-red-100 px-2 py-1 rounded w-fit">
                      Priority #{idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DYNAMIC COURSES FROM ML MODEL */}
          {missingSkills.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-4">
                <FaGraduationCap className="text-2xl text-yellow-600" />
                <h3 className="font-bold text-xl text-gray-800">
                  📚 Learn These Skills (Top Courses)
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {missingSkills.slice(0, 6).map((skill, idx) => (
                  <a
                    key={idx}
                    href={getCourseLink(skill, careerData.career_name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-4 border rounded-lg hover:shadow-lg hover:border-purple-400 hover:bg-purple-50 transition-all block"
                  >
                    <div className="font-bold text-lg text-gray-800 mb-2 group-hover:text-purple-700">
                      {skill} for {careerData.career_name}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                      <span className="font-semibold text-purple-600">
                        Udemy
                      </span>
                      <span>• 4-6 weeks</span>
                    </div>
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded font-semibold text-sm w-fit hover:shadow-md transition-all">
                      Start Course →
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Action Steps */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl shadow-lg p-6">
            <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
              <FaRoad className="text-2xl" />
              Your Next 3 Steps
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/20 p-4 rounded-lg backdrop-blur-sm">
                <div className="text-2xl mb-2">🎯</div>
                <div className="font-bold mb-1">1. Learn Top Skills</div>
                <div className="text-sm opacity-90">
                  {missingSkills.slice(0, 3).join(", ") || "Priority skills"}
                </div>
              </div>
              <div className="bg-white/20 p-4 rounded-lg backdrop-blur-sm">
                <div className="text-2xl mb-2">📚</div>
                <div className="font-bold mb-1">2. Take Courses</div>
                <div className="text-sm opacity-90">Udemy courses above</div>
              </div>
              <div className="bg-white/20 p-4 rounded-lg backdrop-blur-sm">
                <div className="text-2xl mb-2">🚀</div>
                <div className="font-bold mb-1">3. Update Profile</div>
                <div className="text-sm opacity-90">
                  Add new skills → Get updated analysis
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlternativeCareerDetails;
