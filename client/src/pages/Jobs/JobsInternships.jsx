import React, { useState, useEffect } from "react";
import Sidebar from "../dashboard/sidebar";
import { jobService } from "../../services/jobService";
import {
  FaBriefcase,
  FaMapMarkerAlt,
  FaClock,
  FaMoneyBillWave,
  FaSearch,
  FaFilter,
  FaCheckCircle,
} from "react-icons/fa";
import { useSidebar } from "../../contexts/SidebarContext";

function JobsInternships() {
  const { isOpen } = useSidebar();
  const [activeTab, setActiveTab] = useState("all-jobs");
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applicationNotes, setApplicationNotes] = useState("");

  useEffect(() => {
    loadJobs();
    loadApplications();
  }, []);

  useEffect(() => {
    filterJobs();
  }, [searchTerm, selectedType, jobs]);

  const loadJobs = async () => {
    setLoading(true);
    const result = await jobService.getAllJobs();
    if (result.success) {
      setJobs(result.data);
      setFilteredJobs(result.data);
    }
    setLoading(false);
  };

  const loadApplications = async () => {
    const result = await jobService.getUserApplications();
    if (result.success) {
      setApplications(result.data);
    }
  };

  const filterJobs = () => {
    let filtered = jobs;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by job type
    if (selectedType !== "All") {
      filtered = filtered.filter((job) => job.jobType === selectedType);
    }

    setFilteredJobs(filtered);
  };

  const handleApplyClick = (job) => {
    setSelectedJob(job);
    setShowApplyModal(true);
  };

  const handleSubmitApplication = async () => {
    if (!selectedJob) return;

    console.log("Submitting application for job:", selectedJob.id);
    console.log("Application notes:", applicationNotes);

    try {
      const result = await jobService.applyForJob(
        selectedJob.id,
        applicationNotes
      );

      console.log("Application result:", result);

      if (result.success) {
        alert("Application submitted successfully!");
        setShowApplyModal(false);
        setApplicationNotes("");
        setSelectedJob(null);
        await loadApplications();
        await loadJobs();
      } else {
        console.error("Application error:", result.error);
        alert(result.error || "Failed to submit application");
      }
    } catch (error) {
      console.error("Unexpected error:", error);
      alert("An unexpected error occurred. Please try again.");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "APPLIED":
        return "bg-blue-100 text-blue-800";
      case "REVIEWING":
        return "bg-yellow-100 text-yellow-800";
      case "INTERVIEW":
        return "bg-purple-100 text-purple-800";
      case "ACCEPTED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const isApplied = (jobId) => {
    return applications.some((app) => app.job.id === jobId);
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl">Loading jobs...</div>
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
            Jobs & Internships 💼
          </h1>
          <p className="text-gray-600">
            Discover opportunities that match your skills
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab("all-jobs")}
            className={`pb-3 px-4 font-semibold transition ${
              activeTab === "all-jobs"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            All Jobs ({filteredJobs.length})
          </button>
          <button
            onClick={() => setActiveTab("my-applications")}
            className={`pb-3 px-4 font-semibold transition ${
              activeTab === "my-applications"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            My Applications ({applications.length})
          </button>
        </div>

        {/* All Jobs Tab */}
        {activeTab === "all-jobs" && (
          <div>
            {/* Search and Filters */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Search */}
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search jobs, companies, locations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {/* Filter by Type */}
                <div className="relative">
                  <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="All">All Types</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Part-time">Part-time</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Job Listings */}
            {filteredJobs.length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <FaBriefcase className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No jobs found
                </h3>
                <p className="text-gray-500">
                  Try adjusting your search or filters
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white text-2xl font-bold">
                            {job.company.charAt(0)}
                          </div>
                          <div className="flex-1">
                            <h3 className="text-2xl font-bold text-gray-800 mb-1">
                              {job.title}
                            </h3>
                            <p className="text-lg text-gray-600 mb-3">
                              {job.company}
                            </p>

                            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
                              <div className="flex items-center gap-2">
                                <FaMapMarkerAlt className="text-purple-500" />
                                <span>{job.location}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FaBriefcase className="text-purple-500" />
                                <span>{job.jobType}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FaClock className="text-purple-500" />
                                <span>{job.experienceRequired}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FaMoneyBillWave className="text-purple-500" />
                                <span>{job.salaryRange}</span>
                              </div>
                            </div>

                            <p className="text-gray-700 mb-4">
                              {job.description}
                            </p>

                            {/* Skills Required */}
                            <div className="flex flex-wrap gap-2 mb-4">
                              {job.skillsRequired?.map((skill, idx) => (
                                <span
                                  key={idx}
                                  className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-semibold"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="ml-4">
                        {isApplied(job.id) ? (
                          <button
                            disabled
                            className="flex items-center gap-2 bg-green-100 text-green-800 px-6 py-3 rounded-lg font-semibold cursor-not-allowed"
                          >
                            <FaCheckCircle /> Applied
                          </button>
                        ) : (
                          <button
                            onClick={() => handleApplyClick(job)}
                            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg hover:from-purple-600 hover:to-pink-600 font-semibold transition"
                          >
                            Apply Now
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* My Applications Tab */}
        {activeTab === "my-applications" && (
          <div>
            {applications.length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <FaBriefcase className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No applications yet
                </h3>
                <p className="text-gray-500 mb-4">
                  Start applying to jobs to track your applications here
                </p>
                <button
                  onClick={() => setActiveTab("all-jobs")}
                  className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600"
                >
                  Browse Jobs
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {applications.map((application) => (
                  <div
                    key={application.id}
                    className="bg-white rounded-lg shadow-lg p-6"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-1">
                          {application.job.title}
                        </h3>
                        <p className="text-gray-600">
                          {application.job.company}
                        </p>
                      </div>
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(
                          application.status
                        )}`}
                      >
                        {application.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                      <div>
                        <span className="font-semibold">Applied on:</span>{" "}
                        {new Date(application.appliedAt).toLocaleDateString()}
                      </div>
                      <div>
                        <span className="font-semibold">Last updated:</span>{" "}
                        {new Date(application.updatedAt).toLocaleDateString()}
                      </div>
                    </div>

                    {application.notes && (
                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <p className="text-sm text-gray-700">
                          <span className="font-semibold">Your notes:</span>{" "}
                          {application.notes}
                        </p>
                      </div>
                    )}

                    <div className="flex gap-3">
                      {application.job.applyUrl && (
                        <a
                          href={application.job.applyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-600 hover:text-purple-800 font-semibold"
                        >
                          View Original Posting →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Apply Modal */}
      {showApplyModal && selectedJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-[500px] max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-4">Apply for Position</h3>

            <div className="mb-4">
              <h4 className="font-bold text-lg">{selectedJob.title}</h4>
              <p className="text-gray-600">{selectedJob.company}</p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                Cover Letter / Notes (Optional)
              </label>
              <textarea
                value={applicationNotes}
                onChange={(e) => setApplicationNotes(e.target.value)}
                rows="6"
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="Why are you interested in this position? What makes you a good fit?"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleSubmitApplication}
                className="flex-1 bg-purple-500 text-white py-3 rounded-lg hover:bg-purple-600 font-semibold"
              >
                Submit Application
              </button>
              <button
                onClick={() => {
                  setShowApplyModal(false);
                  setApplicationNotes("");
                  setSelectedJob(null);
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

export default JobsInternships;
