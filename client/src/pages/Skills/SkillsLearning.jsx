import React, { useState, useEffect } from "react";
import Sidebar from "../dashboard/sidebar";
import { skillService } from "../../services/skillService";
import { careerService } from "../../services/careerService";
import {
  FaPlus,
  FaTrash,
  FaEdit,
  FaBook,
  FaClock,
  FaGraduationCap,
  FaStar,
} from "react-icons/fa";
import { useSidebar } from "../../contexts/SidebarContext";

function SkillsLearning() {
  const { isOpen } = useSidebar();
  const [activeTab, setActiveTab] = useState("my-skills");
  const [skills, setSkills] = useState([]);
  const [learningResources, setLearningResources] = useState({});
  const [selectedCareer, setSelectedCareer] = useState("");
  const [skillGap, setSkillGap] = useState(null);
  const [loading, setLoading] = useState(true);

  const CACHE_VERSION = "v2.1";
  const CACHE_KEY = `careerPrediction_${CACHE_VERSION}`;

  // Skill Modal
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [skillForm, setSkillForm] = useState({
    skillName: "",
    proficiencyLevel: "Beginner",
    yearsOfExperience: 0,
  });

  useEffect(() => {
    loadSkills();
    loadCareerData();
  }, []);

  const loadSkills = async () => {
    const result = await skillService.getUserSkills();
    if (result.success) {
      setSkills(result.data);
      const currentSkillHash = result.data
        .map((s) => s.skillName)
        .sort()
        .join(",");
      const cachedSkillHash = localStorage.getItem("skillsHash") || "";
      if (cachedSkillHash && currentSkillHash !== cachedSkillHash) {
        console.log("🔄 SkillsLearning: Skills changed, clearing career cache");
        localStorage.removeItem(CACHE_KEY);
      }
    }
    setLoading(false);
  };

  const loadCareerData = () => {
    const prediction = localStorage.getItem(CACHE_KEY);
    if (prediction) {
      try {
        const parsed = JSON.parse(prediction);
        if (parsed.topRecommendation) {
          const topCareer = parsed.topRecommendation;
          const mlCoursesRaw = topCareer.recommended_courses || {};
          const mlCoursesArray = topCareer.courses || [];
          const missingSkills =
            topCareer.skill_gap_analysis?.missing_skills || [];

          setSelectedCareer(topCareer.career_name);

          // ✅ NOW USE VARIABLES - NO MORE ReferenceError
          setSkillGap({
            completion_percentage:
              topCareer.skill_gap_analysis?.completion_percentage || 0,
            total_acquired: skills.length,
            total_required: mlCoursesArray.length + missingSkills.length,
            missing_skills: missingSkills,
            status:
              topCareer.skill_gap_analysis?.status ||
              "Beginner - Start with fundamentals",
            skill_priority: {
              critical: missingSkills.slice(0, 2),
              important: missingSkills.slice(2, 4),
              nice_to_have: mlCoursesArray,
            },
          });

          console.log("🎯 ML Courses Raw:", mlCoursesRaw);
          console.log("🎓 ML Courses Array:", mlCoursesArray);
          console.log("🔧 ML Missing Skills:", missingSkills);

          // ✅ PRIORITY 1: Use ML recommended_courses if populated
          if (Object.keys(mlCoursesRaw).length > 0) {
            setLearningResources(mlCoursesRaw);
          }
          // ✅ PRIORITY 2: Generate from ML data
          else if (mlCoursesArray.length > 0 || missingSkills.length > 0) {
            const generatedCourses = generateCoursesFromMLData(
              mlCoursesArray,
              missingSkills,
              topCareer.career_name
            );
            setLearningResources(generatedCourses);
            console.log(
              "✅ SkillsLearning: Generated ML courses:",
              generatedCourses
            );
          }
        }
      } catch (error) {
        console.error("Failed to parse career prediction:", error);
      }
    }
  };

  // ✅ NEW: Same course generator as AICareerInsights
  const generateCoursesFromMLData = (
    coursesArray,
    missingSkills,
    careerName
  ) => {
    const courses = {};

    if (coursesArray?.length > 0) {
      coursesArray.forEach((course) => {
        const searchQuery = encodeURIComponent(`${course} ${careerName}`);
        courses[course] = [
          {
            course: `${course} for ${careerName}`,
            provider: "Top Universities",
            platform: "Coursera",
            duration: "3-6 months",
            level: "Beginner-Intermediate",
            link: `https://www.coursera.org/search?query=${searchQuery}`, // ✅ Fixed
          },
        ];
      });
    }

    if (missingSkills?.length > 0) {
      missingSkills.forEach((skill) => {
        if (!courses[skill]) {
          const searchQuery = encodeURIComponent(`${skill} for ${careerName}`);
          courses[skill] = [
            {
              course: `${
                skill.charAt(0).toUpperCase() + skill.slice(1)
              } Fundamentals`,
              provider: "Industry Experts",
              platform: "Udemy",
              duration: "1-2 months",
              level: "Beginner",
              link: `https://www.udemy.com/courses/search/?q=${searchQuery}`, // ✅ Fixed
            },
          ];
        }
      });
    }

    return courses;
  };

  useEffect(() => {
    if (selectedCareer && skills.length > 0) {
      refreshSkillGap();
    }
  }, [skills, selectedCareer]);

  const handleAddSkill = async () => {
    if (!skillForm.skillName.trim()) {
      alert("Please enter skill name");
      return;
    }

    try {
      // ✅ COMPLETE: Add the skill
      const result = await skillService.addSkill(skillForm);

      if (result.success) {
        setSkills([...skills, result.data]);
        setSkillForm({
          skillName: "",
          proficiencyLevel: "Beginner",
          yearsOfExperience: 0,
        });
        setShowSkillModal(false);
        alert("Skill added successfully!");

        // ✅ Refresh analysis after adding skill
        setTimeout(() => refreshSkillGap(), 500);
      } else {
        alert(result.error || "Failed to add skill");
      }
    } catch (error) {
      console.error("Add skill error:", error);
      alert("Failed to add skill. Please try again.");
    }
  };

  const handleDeleteSkill = async (skillId) => {
    if (window.confirm("Are you sure you want to delete this skill?")) {
      try {
        const result = await skillService.deleteSkill(skillId);
        if (result.success) {
          setSkills(skills.filter((skill) => skill.id !== skillId));
          alert("Skill deleted successfully!");

          // ✅ Refresh analysis after deleting skill
          setTimeout(() => refreshSkillGap(), 500);
        } else {
          alert(result.error || "Failed to delete skill");
        }
      } catch (error) {
        console.error("Delete skill error:", error);
        alert("Failed to delete skill. Please try again.");
      }
    }
  };

  const refreshSkillGap = async () => {
    if (!selectedCareer) return;

    const currentSkills = skills.map((s) => s.skillName);

    try {
      const prediction = localStorage.getItem(CACHE_KEY);
      if (prediction) {
        const parsed = JSON.parse(prediction);
        if (parsed.topRecommendation) {
          const topCareer = parsed.topRecommendation;
          const mlCoursesArray = topCareer.courses || [];
          const missingSkills =
            topCareer.skill_gap_analysis?.missing_skills || [];

          console.log("🎓 Refresh: ML Courses:", mlCoursesArray);
          console.log("🔧 Refresh: ML Missing Skills:", missingSkills);

          // ✅ Generate COMPLETE skill gap from ML data
          const mlSkillGap = {
            completion_percentage:
              topCareer.skill_gap_analysis?.completion_percentage || 0,
            total_acquired: currentSkills.length,
            total_required: mlCoursesArray.length + missingSkills.length,
            missing_skills: missingSkills,
            status:
              topCareer.skill_gap_analysis?.status ||
              "Beginner - Start with fundamentals",
            skill_priority: {
              critical: missingSkills.slice(0, 2), // Top 2 most critical
              important: missingSkills.slice(2, 4),
              nice_to_have: mlCoursesArray, // Courses as "nice to have"
            },
          };

          setSkillGap(mlSkillGap);
          console.log("✅ ML-powered Skill Gap:", mlSkillGap);
          return; // Skip API call - ML data is better
        }
      }

      // ✅ FALLBACK: API call only if no ML data
      const skillGapResult = await careerService.getSkillGapAnalysis(
        selectedCareer,
        currentSkills
      );
      if (skillGapResult.success) {
        setSkillGap(skillGapResult.data);
      }
    } catch (error) {
      console.error("Skill gap refresh failed:", error);
    }
  };

  const getProficiencyColor = (level) => {
    switch (level) {
      case "Beginner":
        return "bg-yellow-100 text-yellow-800";
      case "Intermediate":
        return "bg-blue-100 text-blue-800";
      case "Advanced":
        return "bg-green-100 text-green-800";
      case "Expert":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex-1 overflow-y-auto p-8 transition-all duration-500 ${
        isOpen ? "ml-64" : "ml-0"
      }`}
    >
      <Sidebar />

      <div className="flex-1 overflow-y-auto p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Skills & Learning 📚
          </h1>
          <p className="text-gray-600">
            Manage your skills and explore learning opportunities
          </p>

          {selectedCareer && (
            <button
              onClick={refreshSkillGap}
              className="mt-2 bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600 font-semibold flex items-center gap-2"
            >
              🔄 Refresh Analysis ({skills.length} skills)
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab("my-skills")}
            className={`pb-3 px-4 font-semibold transition ${
              activeTab === "my-skills"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            My Skills
          </button>
          <button
            onClick={() => setActiveTab("skill-gap")}
            className={`pb-3 px-4 font-semibold transition ${
              activeTab === "skill-gap"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Skill Gap Analysis
          </button>
          <button
            onClick={() => setActiveTab("courses")}
            className={`pb-3 px-4 font-semibold transition ${
              activeTab === "courses"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Recommended Courses
          </button>
        </div>

        {/* My Skills Tab */}
        {activeTab === "my-skills" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Your Skills ({skills.length})
              </h2>
              <button
                onClick={() => setShowSkillModal(true)}
                className="flex items-center gap-2 bg-purple-500 text-white px-6 py-3 rounded-lg hover:bg-purple-600 transition"
              >
                <FaPlus /> Add New Skill
              </button>
            </div>

            {skills.length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <FaGraduationCap className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No skills added yet
                </h3>
                <p className="text-gray-500 mb-4">
                  Start building your profile by adding your skills
                </p>
                <button
                  onClick={() => setShowSkillModal(true)}
                  className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600"
                >
                  Add Your First Skill
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                          {skill.skillName}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${getProficiencyColor(
                            skill.proficiencyLevel
                          )}`}
                        >
                          {skill.proficiencyLevel}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteSkill(skill.id)}
                        className="text-red-500 hover:text-red-700 p-2"
                      >
                        <FaTrash />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                      <FaClock className="text-sm" />
                      <span className="text-sm">
                        {skill.yearsOfExperience} years experience
                      </span>
                    </div>

                    {skill.isVerified && (
                      <div className="mt-3 flex items-center gap-2 text-green-600">
                        <FaStar className="text-sm" />
                        <span className="text-sm font-semibold">Verified</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Skill Gap Tab - PERFECT 2x2 GRID */}
        {/* Skill Gap Tab - ELEGANT INTERACTIVE DESIGN */}
        {activeTab === "skill-gap" && (
          <div className="space-y-8">
            {/* HEADER WITH PROGRESS */}
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-8 rounded-3xl shadow-2xl">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    Skill Gap Analysis
                  </h2>
                  <p className="text-purple-100 text-lg opacity-90">
                    for <span className="font-semibold">{selectedCareer}</span>
                  </p>
                </div>
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl font-bold">
                      {skillGap?.completion_percentage || 0}%
                    </span>
                    <div className="w-4 h-4 bg-white/20 rounded-full animate-ping"></div>
                  </div>
                  <div className="w-32 bg-white/20 rounded-full h-2">
                    <div
                      className="bg-white h-2 rounded-full shadow-lg transition-all duration-1000"
                      style={{
                        width: `${skillGap?.completion_percentage || 0}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs uppercase tracking-wide mt-1 opacity-90">
                    {skillGap?.status || "Beginner"}
                  </p>
                </div>
              </div>
            </div>

            {skillGap ? (
              <>
                {/* STATS RADIAL DISPLAY */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="group relative bg-gradient-to-br from-emerald-400/10 to-emerald-500/20 border-2 border-emerald-200/50 backdrop-blur-sm rounded-2xl p-6 text-center hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer">
                    <div className="w-20 h-20 bg-emerald-500/20 rounded-full mx-auto mb-4 flex items-center justify-center group-hover:bg-emerald-500/30 transition-all">
                      <span className="text-2xl font-bold text-emerald-600">
                        {skillGap.total_acquired}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-emerald-800 mb-1">
                      Acquired
                    </h3>
                    <p className="text-emerald-700 text-sm opacity-90">
                      Skills Mastered
                    </p>
                  </div>

                  <div className="group relative bg-gradient-to-br from-red-400/10 to-red-500/20 border-2 border-red-200/50 backdrop-blur-sm rounded-2xl p-6 text-center hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer">
                    <div className="w-20 h-20 bg-red-500/20 rounded-full mx-auto mb-4 flex items-center justify-center group-hover:bg-red-500/30 transition-all">
                      <span className="text-2xl font-bold text-red-600">
                        {skillGap.missing_skills?.length || 0}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-red-800 mb-1">
                      Needed
                    </h3>
                    <p className="text-red-700 text-sm opacity-90">
                      Priority Skills
                    </p>
                  </div>

                  <div className="group relative bg-gradient-to-br from-blue-400/10 to-blue-500/20 border-2 border-blue-200/50 backdrop-blur-sm rounded-2xl p-6 text-center hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer">
                    <div className="w-20 h-20 bg-blue-500/20 rounded-full mx-auto mb-4 flex items-center justify-center group-hover:bg-blue-500/30 transition-all">
                      <span className="text-2xl font-bold text-blue-600">
                        {skillGap.total_required}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-blue-800 mb-1">
                      Total
                    </h3>
                    <p className="text-blue-700 text-sm opacity-90">
                      Required Skills
                    </p>
                  </div>
                </div>

                {/* INTERACTIVE SKILLS CAROUSEL */}
                {skillGap.skill_priority && (
                  <div className="space-y-8">
                    {/* CRITICAL SKILLS */}
                    {skillGap.skill_priority.critical?.length > 0 && (
                      <div className="group">
                        <div className="flex items-center gap-3 mb-6 p-4 bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-200/50 rounded-2xl">
                          <div className="w-12 h-12 bg-red-500 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                            <span className="text-2xl font-bold text-white">
                              🔴
                            </span>
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-red-800 mb-1">
                              Critical Skills{" "}
                              <span className="text-lg text-red-600">
                                ({skillGap.skill_priority.critical.length})
                              </span>
                            </h3>
                            <p className="text-red-700 opacity-90">
                              Learn these FIRST for immediate impact
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {skillGap.skill_priority.critical.map(
                            (skill, idx) => (
                              <div
                                key={idx}
                                className="group relative bg-gradient-to-br from-red-50 to-red-100 border-2 border-red-200 hover:border-red-400 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-2 transition-all cursor-pointer overflow-hidden"
                              >
                                <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-red-600/5 -skew-x-3 transform -translate-x-4 group-hover:translate-x-0 transition-transform duration-500"></div>
                                <div className="relative z-10">
                                  <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-500/20 transition-all mx-auto">
                                    <span className="text-xl font-bold text-red-600">
                                      #{idx + 1}
                                    </span>
                                  </div>
                                  <h4 className="font-bold text-lg text-gray-800 mb-2 text-center leading-tight">
                                    {skill}
                                  </h4>
                                  <div className="flex items-center justify-center gap-2 text-xs text-red-700 mb-3">
                                    <div className="w-3 h-3 bg-red-400 rounded-full animate-pulse"></div>
                                    <span>High Priority</span>
                                  </div>
                                  <button className="w-full bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-xl font-semibold text-sm shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
                                    Start Learning →
                                  </button>
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    {/* IMPORTANT & NICE TO HAVE - COLLAPSED */}
                    {[
                      ...(skillGap.skill_priority.important || []),
                      ...(skillGap.skill_priority.nice_to_have || []),
                    ].length > 0 && (
                      <div className="bg-gradient-to-r from-yellow-500/5 via-green-500/5 to-blue-500/5 border border-gradient-to-r from-yellow-200/30 to-green-200/30 rounded-3xl p-8 backdrop-blur-sm">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
                          <div className="flex items-center gap-4">
                            <div className="w-3 h-3 bg-gradient-to-r from-yellow-400 to-green-400 rounded-full animate-pulse"></div>
                            <div>
                              <h3 className="text-xl font-bold text-gray-800">
                                Other Priority Skills
                              </h3>
                              <p className="text-gray-600 text-sm">
                                Important & Nice to Have
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 text-sm">
                            <span className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full font-semibold">
                              {skillGap.skill_priority.important?.length || 0}{" "}
                              Important
                            </span>
                            <span className="px-4 py-2 bg-green-100 text-green-800 rounded-full font-semibold">
                              {skillGap.skill_priority.nice_to_have?.length ||
                                0}{" "}
                              Nice to Have
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          {[
                            ...(skillGap.skill_priority.important || []),
                            ...(skillGap.skill_priority.nice_to_have || []),
                          ].map((skill, idx) => (
                            <div
                              key={idx}
                              className="group bg-white/70 border border-gray-200/50 backdrop-blur-sm rounded-xl p-4 hover:shadow-lg hover:border-purple-300 hover:bg-white hover:scale-105 transition-all cursor-pointer h-28 flex flex-col items-center justify-center text-center"
                            >
                              <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-green-400 rounded-lg flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                                <span className="text-white text-xs font-bold">
                                  ★
                                </span>
                              </div>
                              <p className="font-semibold text-sm text-gray-800 leading-tight line-clamp-2 px-2">
                                {skill}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div
                className="bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-dashed border-gray-300 rounded-3xl p-16 text-center hover:shadow-lg transition-all group cursor-pointer"
                onClick={refreshSkillGap}
              >
                <FaGraduationCap className="text-7xl text-gray-400 mx-auto mb-6 group-hover:text-purple-500 transition-all transform group-hover:scale-110" />
                <h3 className="text-2xl font-bold text-gray-700 mb-3 group-hover:text-purple-600 transition-all">
                  No Skill Analysis
                </h3>
                <p className="text-gray-500 text-lg mb-6 max-w-md mx-auto">
                  Complete your career assessment to unlock personalized skill
                  gap analysis
                </p>
                <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl hover:from-purple-600 hover:scale-105 transform transition-all">
                  🔄 Refresh Analysis
                </button>
              </div>
            )}
          </div>
        )}

        {/* Courses Tab */}
        {/* Courses Tab */}
        {activeTab === "courses" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Recommended Learning Resources
            </h2>

            {Object.keys(learningResources).length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <FaBook className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No course recommendations yet
                </h3>
                <p className="text-gray-500">
                  Complete your skill gap analysis to get personalized course
                  recommendations
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* TOTAL COURSES COUNTER */}
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-xl">
                  <div className="flex items-center gap-3">
                    <FaGraduationCap className="text-2xl" />
                    <div>
                      <h3 className="text-xl font-bold">
                        {Object.values(learningResources).flat().length} Courses
                        Available
                      </h3>
                      <p className="text-purple-100 text-sm">
                        AI Recommended for {selectedCareer}
                      </p>
                    </div>
                  </div>
                </div>

                {/* ✅ FIXED 2x2 GRID - WORKING LINKS */}
                <div className="grid grid-cols-2 gap-4 h-[500px] overflow-y-auto p-4 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 rounded-2xl">
                  {Object.values(learningResources)
                    .flat()
                    .map((course, idx) => (
                      <a
                        key={idx}
                        href={course.link}
                        target="_blank"
                        rel="noopener noreferrer" // ✅ Security + popup fix [web:15]
                        className="group bg-white border-2 border-gray-100 rounded-xl p-4 hover:shadow-xl hover:border-purple-400 hover:scale-[1.02] transition-all h-[240px] flex flex-col justify-between shadow-sm no-underline block"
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
                        <div className="mt-auto pt-2">
                          <div className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-center py-3 rounded-lg font-semibold text-xs shadow-lg hover:shadow-xl hover:from-purple-600 transition-all">
                            🚀 Start Learning
                          </div>
                        </div>
                      </a>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Skill Modal */}
      {showSkillModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-4">Add New Skill</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Skill Name *
                </label>
                <input
                  type="text"
                  value={skillForm.skillName}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, skillName: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., Python, React, Machine Learning"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Proficiency Level
                </label>
                <select
                  value={skillForm.proficiencyLevel}
                  onChange={(e) =>
                    setSkillForm({
                      ...skillForm,
                      proficiencyLevel: e.target.value,
                    })
                  }
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Years of Experience
                </label>
                <input
                  type="number"
                  value={skillForm.yearsOfExperience}
                  onChange={(e) =>
                    setSkillForm({
                      ...skillForm,
                      yearsOfExperience: e.target.value,
                    })
                  }
                  min="0"
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleAddSkill}
                className="flex-1 bg-purple-500 text-white py-3 rounded-lg hover:bg-purple-600 font-semibold"
              >
                Add Skill
              </button>
              <button
                onClick={() => setShowSkillModal(false)}
                className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SkillsLearning;
