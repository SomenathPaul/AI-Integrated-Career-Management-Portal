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

function SkillsLearning() {
  const [activeTab, setActiveTab] = useState("my-skills");
  const [skills, setSkills] = useState([]);
  const [learningResources, setLearningResources] = useState({});
  const [selectedCareer, setSelectedCareer] = useState("");
  const [skillGap, setSkillGap] = useState(null);
  const [loading, setLoading] = useState(true);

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
    }
    setLoading(false);
  };

  const loadCareerData = () => {
    const prediction = localStorage.getItem("careerPrediction");
    if (prediction) {
      const parsed = JSON.parse(prediction);
      if (parsed.topRecommendation) {
        setSelectedCareer(parsed.topRecommendation.career_name);
        setSkillGap(parsed.topRecommendation.skill_gap_analysis);

        // Load learning resources for missing skills
        if (parsed.topRecommendation.recommended_courses) {
          setLearningResources(parsed.topRecommendation.recommended_courses);
        }
      }
    }
  };

  const handleAddSkill = async () => {
    if (!skillForm.skillName.trim()) {
      alert("Please enter skill name");
      return;
    }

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

      // Refresh skill gap analysis
      refreshSkillGap();
    } else {
      alert(result.error);
    }
  };

  const handleDeleteSkill = async (skillId) => {
    if (window.confirm("Are you sure you want to delete this skill?")) {
      const result = await skillService.deleteSkill(skillId);
      if (result.success) {
        setSkills(skills.filter((skill) => skill.id !== skillId));
        refreshSkillGap();
      }
    }
  };

  const refreshSkillGap = async () => {
    if (selectedCareer) {
      const currentSkills = skills.map((s) => s.skillName);
      const result = await careerService.getSkillGap(
        selectedCareer,
        currentSkills
      );
      if (result.success) {
        setSkillGap(result.data.skill_gap_analysis);
        setLearningResources(result.data.learning_resources || {});
      }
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
    <div className="flex h-screen bg-gray-100">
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

        {/* Skill Gap Tab */}
        {activeTab === "skill-gap" && (
          <div>
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Skill Gap Analysis for {selectedCareer}
              </h2>

              {skillGap ? (
                <div>
                  {/* Progress Bar */}
                  <div className="mb-6">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm font-semibold">
                        Skill Completion
                      </span>
                      <span className="text-sm font-bold text-purple-600">
                        {skillGap.completion_percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-4 rounded-full transition-all duration-500"
                        style={{
                          width: `${skillGap.completion_percentage}%`,
                        }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      {skillGap.status}
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-green-50 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-green-600">
                        {skillGap.total_acquired}
                      </p>
                      <p className="text-sm text-gray-600">Skills Acquired</p>
                    </div>
                    <div className="bg-red-50 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-red-600">
                        {skillGap.missing_skills?.length || 0}
                      </p>
                      <p className="text-sm text-gray-600">Skills Needed</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-blue-600">
                        {skillGap.total_required}
                      </p>
                      <p className="text-sm text-gray-600">Total Required</p>
                    </div>
                  </div>

                  {/* Skills by Priority */}
                  {skillGap.skill_priority && (
                    <div className="space-y-6">
                      {/* Critical Skills */}
                      {skillGap.skill_priority.critical?.length > 0 && (
                        <div>
                          <h3 className="text-lg font-bold text-red-600 mb-3">
                            🔴 Critical Skills (Learn First)
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {skillGap.skill_priority.critical.map(
                              (skill, idx) => (
                                <div
                                  key={idx}
                                  className="border-2 border-red-300 rounded-lg p-4 bg-red-50"
                                >
                                  <p className="font-semibold text-gray-800">
                                    {skill}
                                  </p>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                      {/* Important Skills */}
                      {skillGap.skill_priority.important?.length > 0 && (
                        <div>
                          <h3 className="text-lg font-bold text-yellow-600 mb-3">
                            🟡 Important Skills
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {skillGap.skill_priority.important.map(
                              (skill, idx) => (
                                <div
                                  key={idx}
                                  className="border-2 border-yellow-300 rounded-lg p-4 bg-yellow-50"
                                >
                                  <p className="font-semibold text-gray-800">
                                    {skill}
                                  </p>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                      {/* Nice to Have */}
                      {skillGap.skill_priority.nice_to_have?.length > 0 && (
                        <div>
                          <h3 className="text-lg font-bold text-green-600 mb-3">
                            🟢 Nice to Have
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {skillGap.skill_priority.nice_to_have.map(
                              (skill, idx) => (
                                <div
                                  key={idx}
                                  className="border-2 border-green-300 rounded-lg p-4 bg-green-50"
                                >
                                  <p className="font-semibold text-gray-800">
                                    {skill}
                                  </p>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-600 text-center py-8">
                  Complete the career assessment to see your skill gap analysis
                </p>
              )}
            </div>
          </div>
        )}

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
              <div className="space-y-8">
                {Object.entries(learningResources).map(
                  ([skill, courses], idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-lg shadow-lg p-6"
                    >
                      <h3 className="text-xl font-bold text-gray-800 mb-4">
                        📖 {skill}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {courses.map((course, courseIdx) => (
                          <div
                            key={courseIdx}
                            className="border rounded-lg p-5 hover:shadow-md transition"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <h4 className="font-bold text-lg text-gray-800 mb-1">
                                  {course.course}
                                </h4>
                                <p className="text-sm text-gray-600">
                                  by {course.provider}
                                </p>
                              </div>
                              <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-semibold">
                                {course.platform}
                              </span>
                            </div>

                            <div className="space-y-2 mb-4">
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <FaClock />
                                <span>Duration: {course.duration}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <FaGraduationCap />
                                <span>Level: {course.level}</span>
                              </div>
                            </div>

                            {course.link && (
                              <a
                                href={course.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-center py-2 rounded-lg hover:from-purple-600 hover:to-pink-600 transition"
                              >
                                View Course →
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                )}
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
