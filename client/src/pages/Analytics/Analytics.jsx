import React, { useState, useEffect } from "react";
import Sidebar from "../dashboard/sidebar";
import { analyticsService } from "../../services/analyticsService";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  FaChartLine,
  FaBriefcase,
  FaGraduationCap,
  FaTrophy,
} from "react-icons/fa";
import CircularProgress from "../../components/CircularProgress";
import { useSidebar } from "../../contexts/SidebarContext";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function Analytics() {
  const { isOpen } = useSidebar();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    const result = await analyticsService.getUserAnalytics();
    if (result.success) {
      setAnalytics(result.data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl">Loading analytics...</div>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl text-red-600">Failed to load analytics</div>
        </div>
      </div>
    );
  }

  // Skills by Proficiency Chart Data
  const skillsProficiencyData = {
    labels: ["Beginner", "Intermediate", "Advanced", "Expert"],
    datasets: [
      {
        label: "Skills Count",
        data: [
          analytics.skillsByProficiency.Beginner || 0,
          analytics.skillsByProficiency.Intermediate || 0,
          analytics.skillsByProficiency.Advanced || 0,
          analytics.skillsByProficiency.Expert || 0,
        ],
        backgroundColor: [
          "rgba(255, 206, 86, 0.8)",
          "rgba(54, 162, 235, 0.8)",
          "rgba(75, 192, 192, 0.8)",
          "rgba(153, 102, 255, 0.8)",
        ],
        borderColor: [
          "rgba(255, 206, 86, 1)",
          "rgba(54, 162, 235, 1)",
          "rgba(75, 192, 192, 1)",
          "rgba(153, 102, 255, 1)",
        ],
        borderWidth: 2,
      },
    ],
  };

  // Applications by Status Chart Data
  const applicationsStatusData = {
    labels: ["Applied", "Reviewing", "Interview", "Accepted", "Rejected"],
    datasets: [
      {
        label: "Applications",
        data: [
          analytics.applicationsByStatus.APPLIED || 0,
          analytics.applicationsByStatus.REVIEWING || 0,
          analytics.applicationsByStatus.INTERVIEW || 0,
          analytics.applicationsByStatus.ACCEPTED || 0,
          analytics.applicationsByStatus.REJECTED || 0,
        ],
        backgroundColor: [
          "rgba(54, 162, 235, 0.8)",
          "rgba(255, 206, 86, 0.8)",
          "rgba(153, 102, 255, 0.8)",
          "rgba(75, 192, 192, 0.8)",
          "rgba(255, 99, 132, 0.8)",
        ],
      },
    ],
  };

  // Skill Growth Trend Chart Data
  const skillGrowthData = {
    labels: ["3+ Months Ago", "2 Months Ago", "Last Month", "This Month"],
    datasets: [
      {
        label: "Skills Added",
        data: [
          analytics.skillGrowthTrend.threeMonthsAgo || 0,
          analytics.skillGrowthTrend.twoMonthsAgo || 0,
          analytics.skillGrowthTrend.lastMonth || 0,
          analytics.skillGrowthTrend.thisMonth || 0,
        ],
        borderColor: "rgba(147, 51, 234, 1)",
        backgroundColor: "rgba(147, 51, 234, 0.2)",
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Career Readiness Breakdown
  const readinessData = {
    labels: ["Profile", "Skills", "Experience", "Activity"],
    datasets: [
      {
        label: "Contribution %",
        data: [
          analytics.careerReadiness.profileComponent || 0,
          analytics.careerReadiness.skillsComponent || 0,
          analytics.careerReadiness.experienceComponent || 0,
          analytics.careerReadiness.activityComponent || 0,
        ],
        backgroundColor: [
          "rgba(236, 72, 153, 0.8)",
          "rgba(147, 51, 234, 0.8)",
          "rgba(59, 130, 246, 0.8)",
          "rgba(34, 197, 94, 0.8)",
        ],
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
      },
    },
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
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Analytics Dashboard 📊
          </h1>
          <p className="text-gray-600">
            Track your progress and career readiness
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Profile Strength */}
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <FaGraduationCap className="text-4xl" />
              <CircularProgress percentage={analytics.profileStrength} />
            </div>
            <h3 className="text-lg font-semibold mb-1">Profile Strength</h3>
            <p className="text-3xl font-bold">{analytics.profileStrength}%</p>
          </div>

          {/* Career Match Score */}
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <FaTrophy className="text-4xl" />
              <CircularProgress percentage={analytics.careerMatchScore} />
            </div>
            <h3 className="text-lg font-semibold mb-1">Career Match</h3>
            <p className="text-3xl font-bold">{analytics.careerMatchScore}%</p>
          </div>

          {/* Total Skills */}
          <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <FaChartLine className="text-4xl" />
            </div>
            <h3 className="text-lg font-semibold mb-1">Total Skills</h3>
            <p className="text-3xl font-bold">{analytics.totalSkills}</p>
            <p className="text-sm mt-2">
              {analytics.skillGrowthTrend.thisMonth} added this month
            </p>
          </div>

          {/* Total Applications */}
          <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-lg shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <FaBriefcase className="text-4xl" />
            </div>
            <h3 className="text-lg font-semibold mb-1">Applications</h3>
            <p className="text-3xl font-bold">{analytics.totalApplications}</p>
            <p className="text-sm mt-2">
              {analytics.applicationsByStatus.ACCEPTED || 0} accepted
            </p>
          </div>
        </div>

        {/* Career Readiness */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Career Readiness Score
          </h2>
          <div className="flex items-center gap-8 mb-6">
            <div className="flex-shrink-0">
              <CircularProgress
                percentage={analytics.careerReadiness.score}
                size={120}
              />
            </div>
            <div className="flex-1">
              <p className="text-4xl font-bold text-purple-600 mb-2">
                {analytics.careerReadiness.score}%
              </p>
              <p className="text-gray-700 text-lg">
                {analytics.careerReadiness.recommendation}
              </p>
            </div>
          </div>

          {/* Readiness Breakdown */}
          <div className="h-64">
            <Bar data={readinessData} options={chartOptions} />
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Skills by Proficiency */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Skills by Proficiency Level
            </h2>
            <div className="h-80">
              <Bar data={skillsProficiencyData} options={chartOptions} />
            </div>
          </div>

          {/* Applications Status */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Application Status Distribution
            </h2>
            <div className="h-80 flex items-center justify-center">
              <Doughnut data={applicationsStatusData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Skill Growth Trend */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Skill Growth Trend
          </h2>
          <div className="h-80">
            <Line data={skillGrowthData} options={chartOptions} />
          </div>
        </div>

        {/* Insights & Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
            <h3 className="text-xl font-bold text-green-800 mb-3">
              ✅ Your Strengths
            </h3>
            <ul className="space-y-2 text-gray-700">
              {analytics.profileStrength >= 70 && (
                <li>• Strong profile completion</li>
              )}
              {analytics.totalSkills >= 5 && (
                <li>• Good skill portfolio ({analytics.totalSkills} skills)</li>
              )}
              {analytics.careerMatchScore >= 70 && (
                <li>• High career match score</li>
              )}
              {analytics.totalApplications >= 3 && <li>• Active job seeker</li>}
              {(analytics.skillsByProficiency.Advanced || 0) +
                (analytics.skillsByProficiency.Expert || 0) >=
                2 && <li>• Multiple advanced/expert skills</li>}
            </ul>
          </div>

          {/* Areas to Improve */}
          <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6">
            <h3 className="text-xl font-bold text-yellow-800 mb-3">
              🎯 Areas to Improve
            </h3>
            <ul className="space-y-2 text-gray-700">
              {analytics.profileStrength < 70 && (
                <li>• Complete your profile to increase visibility</li>
              )}
              {analytics.totalSkills < 5 && (
                <li>• Add more skills to strengthen your profile</li>
              )}
              {(analytics.skillsByProficiency.Advanced || 0) +
                (analytics.skillsByProficiency.Expert || 0) <
                2 && <li>• Work on advancing your skill proficiency</li>}
              {analytics.totalApplications < 3 && (
                <li>• Start applying to more job opportunities</li>
              )}
              {analytics.skillGrowthTrend.thisMonth === 0 && (
                <li>• Add new skills to show continuous learning</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
