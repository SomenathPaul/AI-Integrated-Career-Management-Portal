import React, { useState, useEffect } from "react";
import Sidebar from "../dashboard/sidebar";
import { profileService } from "../../services/profileService";
import { skillService } from "../../services/skillService";
import { careerService } from "../../services/careerService";
import { FaEdit, FaTrash, FaPlus, FaRobot } from "react-icons/fa";
import OnClickButton from "../../components/Button/onClickButton";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [careerPrediction, setCareerPrediction] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [analyzingCareer, setAnalyzingCareer] = useState(false);

  const [editForm, setEditForm] = useState({
    fullName: "",
    phone: "",
    gender: "",
    location: "",
    bio: "",
  });

  // Skill modal state
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [skillForm, setSkillForm] = useState({
    skillName: "",
    proficiencyLevel: "Beginner",
    yearsOfExperience: 0,
  });

  useEffect(() => {
    loadProfileData();
    loadCareerPrediction();
  }, []);

  const loadCareerPrediction = () => {
    const prediction = localStorage.getItem("careerPrediction");
    if (prediction) {
      setCareerPrediction(JSON.parse(prediction));
    }
  };

  const handleRunAIAnalysis = async () => {
    if (!profile) {
      alert("Please complete your profile first");
      return;
    }

    if (skills.length === 0) {
      alert("Please add at least one skill to your profile");
      return;
    }

    setAnalyzingCareer(true);

    try {
      // Prepare data for AI prediction
      const careerData = {
        age: profile.dateOfBirth
          ? new Date().getFullYear() -
            new Date(profile.dateOfBirth).getFullYear()
          : 22,
        gender: profile.gender || "Other",
        location: profile.location || "Urban",
        educationLevel: "Undergraduate", // You can add this to profile
        stream: "Science", // You can add this to profile
        performance: 75, // Default or add to profile
        careerInterests: ["Technology"], // You can add this to profile
        skillsHobbies: skills.map((s) => s.skillName).join(", "),
        learningStyle: "Hybrid", // You can add this to profile
        futureGoal: "Job-Oriented Training", // You can add this to profile
        domains: ["General"], // You can add this to profile
      };

      console.log("🤖 Running AI Career Analysis...", careerData);

      const result = await careerService.predictCareer(careerData);

      if (result.success) {
        console.log("✅ AI Analysis Complete:", result.data);
        localStorage.setItem("careerPrediction", JSON.stringify(result.data));
        localStorage.setItem("predictionCompleted", "true");
        setCareerPrediction(result.data);
        alert(
          `🎉 AI Analysis Complete!\n\nTop Career Match: ${
            result.data.topRecommendation?.career_name
          }\nMatch Score: ${Math.round(
            result.data.topRecommendation?.match_score
          )}%`
        );
      } else {
        alert("AI Analysis failed: " + (result.error || "Unknown error"));
      }
    } catch (error) {
      console.error("AI Analysis error:", error);
      alert("Failed to run AI analysis. Please ensure ML service is running.");
    } finally {
      setAnalyzingCareer(false);
    }
  };

  const loadProfileData = async () => {
    setLoading(true);

    // Load profile
    const profileResult = await profileService.getProfile();
    if (profileResult.success) {
      setProfile(profileResult.data);
      setEditForm({
        fullName: profileResult.data.fullName || "",
        phone: profileResult.data.phone || "",
        gender: profileResult.data.gender || "",
        location: profileResult.data.location || "",
        bio: profileResult.data.bio || "",
      });
    }

    // Load skills
    const skillsResult = await skillService.getUserSkills();
    if (skillsResult.success) {
      setSkills(skillsResult.data);
    }

    // Load career prediction from localStorage
    const savedPrediction = localStorage.getItem("careerPrediction");
    if (savedPrediction) {
      try {
        const parsedPrediction = JSON.parse(savedPrediction);
        setCareerPrediction(parsedPrediction);
      } catch (error) {
        console.error("Failed to parse career prediction:", error);
      }
    }

    setLoading(false);
  };

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleSaveProfile = async () => {
    const result = await profileService.updateProfile(editForm);
    if (result.success) {
      setProfile(result.data);
      setIsEditing(false);
      alert("Profile updated successfully!");
    } else {
      alert(result.error);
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
    } else {
      alert(result.error);
    }
  };

  const handleDeleteSkill = async (skillId) => {
    if (window.confirm("Are you sure you want to delete this skill?")) {
      const result = await skillService.deleteSkill(skillId);
      if (result.success) {
        setSkills(skills.filter((skill) => skill.id !== skillId));
        alert("Skill deleted successfully!");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl">Loading profile...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                  {profile?.username?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">
                    {profile?.fullName || profile?.username || "User"}
                  </h1>
                  <p className="text-gray-600">{profile?.email}</p>
                  <div className="mt-2">
                    <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-semibold">
                      Profile Strength: {profile?.profileStrength || 0}%
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={handleEditToggle}
                className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
              >
                <FaEdit /> {isEditing ? "Cancel" : "Edit Profile"}
              </button>
            </div>
          </div>

          {/* AI Career Summary - Only show if data exists */}
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg shadow-lg p-6 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FaRobot className="text-4xl drop-shadow-lg" />
                <div>
                  <h2 className="text-2xl font-bold drop-shadow-lg">
                    AI Career Analysis
                  </h2>
                  <p className="text-purple-100 drop-shadow-md">
                    {careerPrediction
                      ? "Analysis completed - View insights"
                      : "Get AI-powered career recommendations"}
                  </p>
                </div>
              </div>

              {careerPrediction ? (
                <div className="text-right">
                  <div className="bg-white/30 backdrop-blur-sm rounded-lg p-4 mb-2 border border-white/50 shadow-lg">
                    <p className="text-sm font-semibold drop-shadow-sm">
                      Top Career Match
                    </p>
                    <p className="text-xl font-bold drop-shadow-lg">
                      {careerPrediction.topRecommendation?.career_name}
                    </p>
                    <p className="text-sm font-semibold drop-shadow-sm">
                      {Math.round(
                        careerPrediction.topRecommendation?.match_score
                      )}
                      % Match
                    </p>
                  </div>
                  <button
                    onClick={() => (window.location.href = "/ai-insights")}
                    className="bg-white text-purple-600 px-6 py-2 rounded-lg hover:bg-purple-50 font-semibold shadow-lg hover:shadow-xl transition-all"
                  >
                    View Full Analysis →
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleRunAIAnalysis}
                  disabled={analyzingCareer}
                  className="bg-white text-purple-600 px-6 py-3 rounded-lg hover:bg-purple-50 font-semibold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {analyzingCareer ? (
                    <>
                      <FaRobot className="inline animate-spin mr-2 drop-shadow-sm" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <FaRobot className="inline mr-2 drop-shadow-sm" />
                      Run AI Analysis
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* CTA to Complete Profile or Get AI Insights */}
          {!careerPrediction && profile?.profileStrength < 100 && (
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 mb-6 rounded-lg">
              <div className="flex items-center gap-3">
                <FaRobot className="text-3xl text-yellow-600" />
                <div>
                  <h3 className="font-bold text-lg text-gray-800">
                    Get AI-Powered Career Insights
                  </h3>
                  <p className="text-gray-600">
                    Complete your profile and take the assessment to unlock
                    personalized career recommendations powered by machine
                    learning.
                  </p>
                  <button
                    onClick={() => (window.location.href = "/assessment")}
                    className="mt-3 bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600 font-semibold"
                  >
                    Take Assessment
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Profile Details */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">Profile Details</h2>

            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editForm.fullName}
                    onChange={(e) =>
                      setEditForm({ ...editForm, fullName: e.target.value })
                    }
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, phone: e.target.value })
                    }
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Gender
                  </label>
                  <select
                    value={editForm.gender}
                    onChange={(e) =>
                      setEditForm({ ...editForm, gender: e.target.value })
                    }
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) =>
                      setEditForm({ ...editForm, location: e.target.value })
                    }
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Bio</label>
                  <textarea
                    value={editForm.bio}
                    onChange={(e) =>
                      setEditForm({ ...editForm, bio: e.target.value })
                    }
                    rows="4"
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <OnClickButton
                  label="Save Changes"
                  bgColor="bg-green-500"
                  onClick={handleSaveProfile}
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex border-b pb-2">
                  <span className="font-semibold w-32">Full Name:</span>
                  <span>{profile?.fullName || "Not set"}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="font-semibold w-32">Email:</span>
                  <span>{profile?.email || "Not set"}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="font-semibold w-32">Phone:</span>
                  <span>{profile?.phone || "Not set"}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="font-semibold w-32">Gender:</span>
                  <span>{profile?.gender || "Not set"}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="font-semibold w-32">Location:</span>
                  <span>{profile?.location || "Not set"}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="font-semibold w-32">Bio:</span>
                  <span>{profile?.bio || "Not set"}</span>
                </div>
              </div>
            )}
          </div>

          {/* Skills Section */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">My Skills</h2>
              <button
                onClick={() => setShowSkillModal(true)}
                className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
              >
                <FaPlus /> Add Skill
              </button>
            </div>

            {skills.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No skills added yet. Click "Add Skill" to get started!
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="border rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg">
                          {skill.skillName}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Level: {skill.proficiencyLevel}
                        </p>
                        <p className="text-sm text-gray-600">
                          Experience: {skill.yearsOfExperience} years
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteSkill(skill.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Skill Modal */}
      {showSkillModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-xl font-bold mb-4">Add New Skill</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Skill Name
                </label>
                <input
                  type="text"
                  value={skillForm.skillName}
                  onChange={(e) =>
                    setSkillForm({ ...skillForm, skillName: e.target.value })
                  }
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="e.g., Python, React, Data Analysis"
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
                      yearsOfExperience: parseInt(e.target.value) || 0,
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
                className="flex-1 bg-green-500 text-white py-2 rounded-lg hover:bg-green-600"
              >
                Add Skill
              </button>
              <button
                onClick={() => {
                  setShowSkillModal(false);
                  setSkillForm({
                    skillName: "",
                    proficiencyLevel: "Beginner",
                    yearsOfExperience: 0,
                  });
                }}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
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

export default Profile;
