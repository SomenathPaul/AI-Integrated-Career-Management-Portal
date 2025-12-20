import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { assessmentService } from "../../services/assessmentService";
import { motion, AnimatePresence } from "framer-motion";

const AssessmentHistory = ({ embedded = false, onSelectAssessment }) => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [overallStats, setOverallStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCareer, setSelectedCareer] = useState("all");
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [historyResponse, statsResponse] = await Promise.all([
        assessmentService.getHistory(),
        assessmentService.getOverallStats(),
      ]);

      if (historyResponse.success) {
        setAssessments(historyResponse.data);
      }
      if (statsResponse.success) {
        setOverallStats(statsResponse.data);
      }
    } catch (err) {
      setError("Failed to load assessment history");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const viewAssessment = (assessmentId) => {
    if (onSelectAssessment) {
      onSelectAssessment(assessmentId);
    } else {
      navigate(`/assessment-details/${assessmentId}`);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getPerformanceBadge = (level) => {
    const badges = {
      Expert: { color: "bg-green-500", emoji: "🏆" },
      Proficient: { color: "bg-blue-500", emoji: "⭐" },
      Intermediate: { color: "bg-orange-500", emoji: "📚" },
      Beginner: { color: "bg-red-500", emoji: "🌱" },
    };
    return badges[level] || badges["Beginner"];
  };

  const filteredAssessments =
    selectedCareer === "all"
      ? assessments
      : assessments.filter((a) => a.career_name === selectedCareer);

  const careers = ["all", ...new Set(assessments.map((a) => a.career_name))];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full"
        />
        <p className="text-gray-500 text-lg">
          Loading your assessment history...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
        <div className="text-red-600 text-3xl mb-4">⚠️</div>
        <h3 className="text-xl font-semibold text-red-800 mb-2">{error}</h3>
        <button
          onClick={loadData}
          className="px-6 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-all duration-200"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto p-6 lg:p-8">
      {/* OVERALL STATS */}
      {overallStats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-slate-50 to-indigo-50 border border-slate-200/50 rounded-3xl p-8 shadow-xl"
        >
          <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-slate-700 bg-clip-text text-transparent mb-8">
            📊 Your Assessment Analytics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: "📝",
                value: overallStats.total_assessments,
                label: "Total Assessments",
              },
              {
                icon: "📈",
                value: `${overallStats.avg_score}%`,
                label: "Average Score",
              },
              {
                icon: "🏆",
                value: `${overallStats.best_score}%`,
                label: "Best Score",
              },
              {
                icon: "🎯",
                value: overallStats.careers_explored,
                label: "Careers Explored",
              },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -4 }}
                className="group bg-white/70 backdrop-blur-xl border border-slate-200/50 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
              >
                <div className="text-3xl mb-3">{stat.icon}</div>
                <div className="text-3xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-slate-600 mt-1">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* FILTER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-lg">
        <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          📋 Assessment History
          <span className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-medium">
            {filteredAssessments.length}
          </span>
        </h3>
        <select
          value={selectedCareer}
          onChange={(e) => setSelectedCareer(e.target.value)}
          className="w-full sm:w-auto px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 text-sm font-medium"
        >
          {careers.map((career) => (
            <option key={career} value={career}>
              {career === "all" ? "All Careers" : career}
            </option>
          ))}
        </select>
      </div>

      {/* ASSESSMENT LIST */}
      <AnimatePresence mode="wait">
        {filteredAssessments.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center py-20 px-8"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl">
              <span className="text-4xl">📭</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              No assessments yet
            </h3>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">
              Get started by taking your first career assessment to unlock
              personalized insights and track your progress.
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/skill-assessment")}
              className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-lg rounded-2xl shadow-xl hover:shadow-2xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-300"
            >
              🚀 Start Assessment
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {filteredAssessments.map((assessment, index) => {
              const badge = getPerformanceBadge(assessment.performance_level);
              return (
                <motion.div
                  key={assessment.id}
                  variants={itemVariants}
                  whileHover={{ y: -8 }}
                  className="group bg-white border border-slate-200 rounded-3xl p-8 shadow-lg hover:shadow-2xl hover:border-indigo-200 transition-all duration-300 cursor-pointer overflow-hidden"
                  onClick={() => viewAssessment(assessment.id)}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                        {assessment.career_name}
                      </h4>
                      <p className="text-sm text-slate-500">
                        {formatDate(assessment.created_at)}
                      </p>
                    </div>
                    <div
                      className={`${badge.color} text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-2 shadow-lg group-hover:scale-105 transition-transform`}
                    >
                      {badge.emoji} {assessment.performance_level}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="text-center p-4 bg-slate-50 rounded-xl group-hover:bg-indigo-50 transition-colors">
                      <div className="text-2xl font-bold text-indigo-600 mb-1">
                        {assessment.overall_score}%
                      </div>
                      <div className="text-xs text-slate-600 font-medium">
                        Score
                      </div>
                    </div>
                    <div className="text-center p-4 bg-slate-50 rounded-xl">
                      <div className="text-lg font-bold text-gray-900 mb-1">
                        {assessment.correct_answers}/
                        {assessment.total_questions}
                      </div>
                      <div className="text-xs text-slate-600 font-medium">
                        Questions
                      </div>
                    </div>
                    <div className="text-center p-4 bg-slate-50 rounded-xl col-span-2">
                      <div className="text-lg font-bold text-gray-900 mb-1">
                        {formatTime(assessment.time_taken_seconds)}
                      </div>
                      <div className="text-xs text-slate-600 font-medium">
                        Time Taken
                      </div>
                    </div>
                  </div>

                  {/* Categories */}
                  <div className="space-y-2 mb-8">
                    {assessment.category_performance
                      .slice(0, 3)
                      .map((cat, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center p-3 bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl"
                        >
                          <span className="font-medium text-slate-700">
                            {cat.category}
                          </span>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              cat.percentage >= 70
                                ? "bg-green-100 text-green-800"
                                : "bg-orange-100 text-orange-800"
                            }`}
                          >
                            {cat.percentage}%
                          </span>
                        </div>
                      ))}
                  </div>

                  {/* CTA */}
                  <div className="pt-6 border-t border-slate-200">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      className="text-right"
                    >
                      <span className="text-indigo-600 font-semibold text-lg group-hover:text-indigo-700 transition-colors">
                        View Full Analysis →
                      </span>
                    </motion.div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AssessmentHistory;
