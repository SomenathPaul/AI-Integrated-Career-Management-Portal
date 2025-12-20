import React, { useState, useEffect } from "react";
import Sidebar from "..//dashboard/sidebar";
import { mentorshipService } from "../../services/mentorshipService";
import {
  FaStar,
  FaLinkedin,
  FaSearch,
  FaUsers,
  FaClock,
  FaCheckCircle,
  FaMoneyBillWave,
} from "react-icons/fa";
import { useSidebar } from "../../contexts/SidebarContext";

function Mentorship() {
  const { isOpen } = useSidebar();
  const [activeTab, setActiveTab] = useState("find-mentors");
  const [mentors, setMentors] = useState([]);
  const [filteredMentors, setFilteredMentors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedExpertise, setSelectedExpertise] = useState("All");

  // Request Modal
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [requestForm, setRequestForm] = useState({
    message: "",
    preferredTiming: "",
    goals: "",
  });

  useEffect(() => {
    loadMentors();
    loadRequests();
  }, []);

  useEffect(() => {
    filterMentors();
  }, [searchTerm, selectedExpertise, mentors]);

  const loadMentors = async () => {
    setLoading(true);
    const result = await mentorshipService.getAllMentors();
    if (result.success) {
      setMentors(result.data);
      setFilteredMentors(result.data);
    }
    setLoading(false);
  };

  const loadRequests = async () => {
    const result = await mentorshipService.getUserRequests();
    if (result.success) {
      setRequests(result.data);
    }
  };

  const filterMentors = () => {
    let filtered = mentors;

    // Filter by search
    if (searchTerm) {
      filtered = filtered.filter(
        (mentor) =>
          mentor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          mentor.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          mentor.expertiseAreas.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by expertise
    if (selectedExpertise !== "All") {
      filtered = filtered.filter((mentor) =>
        mentor.expertiseAreas
          .toLowerCase()
          .includes(selectedExpertise.toLowerCase())
      );
    }

    setFilteredMentors(filtered);
  };

  const handleRequestClick = (mentor) => {
    setSelectedMentor(mentor);
    setShowRequestModal(true);
  };

  const handleSubmitRequest = async () => {
    if (!selectedMentor) return;

    if (!requestForm.message.trim() || !requestForm.goals.trim()) {
      alert("Please fill in all required fields");
      return;
    }

    const result = await mentorshipService.requestMentorship(
      selectedMentor.id,
      requestForm
    );

    if (result.success) {
      alert("Mentorship request sent successfully!");
      setShowRequestModal(false);
      setRequestForm({ message: "", preferredTiming: "", goals: "" });
      setSelectedMentor(null);
      loadRequests();
    } else {
      alert(result.error || "Failed to send request");
    }
  };

  const hasRequested = (mentorId) => {
    return requests.some(
      (req) => req.mentor.id === mentorId && req.status === "PENDING"
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      case "COMPLETED":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const expertiseOptions = [
    "All",
    "Software Engineering",
    "Data Science",
    "Machine Learning",
    "Product Management",
    "Full Stack Development",
    "DevOps",
    "Cloud Computing",
  ];

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl">Loading mentors...</div>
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
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Mentorship 🎓
          </h1>
          <p className="text-gray-600">
            Connect with experienced professionals to guide your career
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab("find-mentors")}
            className={`pb-3 px-4 font-semibold transition ${
              activeTab === "find-mentors"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Find Mentors ({filteredMentors.length})
          </button>
          <button
            onClick={() => setActiveTab("my-requests")}
            className={`pb-3 px-4 font-semibold transition ${
              activeTab === "my-requests"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            My Requests ({requests.length})
          </button>
        </div>

        {/* Find Mentors Tab */}
        {activeTab === "find-mentors" && (
          <div>
            {/* Search and Filters */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Search */}
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search mentors by name, company, expertise..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {/* Expertise Filter */}
                <div>
                  <select
                    value={selectedExpertise}
                    onChange={(e) => setSelectedExpertise(e.target.value)}
                    className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    {expertiseOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Mentor Cards */}
            {filteredMentors.length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <FaUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No mentors found
                </h3>
                <p className="text-gray-500">
                  Try adjusting your search or filters
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredMentors.map((mentor) => (
                  <div
                    key={mentor.id}
                    className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
                  >
                    <div className="flex gap-4 mb-4">
                      {/* Avatar */}
                      <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
                        {mentor.name.charAt(0)}
                      </div>

                      {/* Info */}
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-1">
                          {mentor.name}
                        </h3>
                        <p className="text-gray-600 mb-1">
                          {mentor.designation}
                        </p>
                        <p className="text-sm text-gray-500">
                          {mentor.company}
                        </p>
                      </div>

                      {/* Rating */}
                      <div className="flex items-center gap-1">
                        <FaStar className="text-yellow-500" />
                        <span className="font-bold">{mentor.rating}</span>
                      </div>
                    </div>

                    {/* Bio */}
                    <p className="text-gray-700 text-sm mb-4">{mentor.bio}</p>

                    {/* Stats */}
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-2">
                        <FaClock className="text-purple-500" />
                        <span>{mentor.yearsOfExperience}+ years exp</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaUsers className="text-purple-500" />
                        <span>{mentor.totalMentees} mentees</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaMoneyBillWave className="text-purple-500" />
                        <span>{mentor.hourlyRate}</span>
                      </div>
                    </div>

                    {/* Expertise Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {mentor.expertiseAreas.split(",").map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-semibold"
                        >
                          {skill.trim()}
                        </span>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                      {mentor.linkedinUrl && (
                        <a
                          href={mentor.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
                        >
                          <FaLinkedin /> LinkedIn
                        </a>
                      )}
                      <div className="flex-1"></div>
                      {hasRequested(mentor.id) ? (
                        <button
                          disabled
                          className="flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-lg font-semibold cursor-not-allowed"
                        >
                          <FaCheckCircle /> Requested
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRequestClick(mentor)}
                          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-lg hover:from-purple-600 hover:to-pink-600 font-semibold transition"
                        >
                          Request Mentorship
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* My Requests Tab */}
        {activeTab === "my-requests" && (
          <div>
            {requests.length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <FaUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No mentorship requests yet
                </h3>
                <p className="text-gray-500 mb-4">
                  Start by requesting mentorship from experienced professionals
                </p>
                <button
                  onClick={() => setActiveTab("find-mentors")}
                  className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600"
                >
                  Find Mentors
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((request) => (
                  <div
                    key={request.id}
                    className="bg-white rounded-lg shadow-lg p-6"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex gap-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                          {request.mentor.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-800 mb-1">
                            {request.mentor.name}
                          </h3>
                          <p className="text-gray-600">
                            {request.mentor.designation}
                          </p>
                          <p className="text-sm text-gray-500">
                            {request.mentor.company}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(
                          request.status
                        )}`}
                      >
                        {request.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600 mb-1">
                          Requested on:
                        </p>
                        <p className="font-semibold">
                          {new Date(request.requestedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600 mb-1">
                          Preferred Timing:
                        </p>
                        <p className="font-semibold">
                          {request.preferredTiming || "Not specified"}
                        </p>
                      </div>
                    </div>

                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-1">
                        Your Message:
                      </p>
                      <p className="text-gray-700">{request.message}</p>
                    </div>

                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-1">Your Goals:</p>
                      <p className="text-gray-700">{request.goals}</p>
                    </div>

                    {request.mentorResponse && (
                      <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                        <p className="text-sm text-gray-600 mb-1">
                          Mentor's Response:
                        </p>
                        <p className="text-gray-700">
                          {request.mentorResponse}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Request Modal */}
      {showRequestModal && selectedMentor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-4">
              Request Mentorship from {selectedMentor.name}
            </h3>

            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                {selectedMentor.designation} at {selectedMentor.company}
              </p>
              <p className="text-sm text-gray-600">
                Expertise: {selectedMentor.expertiseAreas}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Why do you want mentorship? *
                </label>
                <textarea
                  value={requestForm.message}
                  onChange={(e) =>
                    setRequestForm({ ...requestForm, message: e.target.value })
                  }
                  rows="4"
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="Tell the mentor why you're interested in their guidance..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Preferred Timing
                </label>
                <select
                  value={requestForm.preferredTiming}
                  onChange={(e) =>
                    setRequestForm({
                      ...requestForm,
                      preferredTiming: e.target.value,
                    })
                  }
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Select timing</option>
                  <option value="Weekdays Morning">Weekdays Morning</option>
                  <option value="Weekdays Evening">Weekdays Evening</option>
                  <option value="Weekends">Weekends</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Your Career Goals *
                </label>
                <textarea
                  value={requestForm.goals}
                  onChange={(e) =>
                    setRequestForm({ ...requestForm, goals: e.target.value })
                  }
                  rows="4"
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  placeholder="What are your short-term and long-term career goals?"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSubmitRequest}
                className="flex-1 bg-purple-500 text-white py-3 rounded-lg hover:bg-purple-600 font-semibold"
              >
                Send Request
              </button>
              <button
                onClick={() => {
                  setShowRequestModal(false);
                  setRequestForm({
                    message: "",
                    preferredTiming: "",
                    goals: "",
                  });
                  setSelectedMentor(null);
                }}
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

export default Mentorship;
