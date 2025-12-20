import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { assessmentService } from "../../services/assessmentService";
import { motion, AnimatePresence } from "framer-motion";

const AssessmentDetails = ({
  embedded = false,
  selectedAssessmentId,
  onRetake,
  onViewHistory,
}) => {
  const params = useParams();
  const navigate = useNavigate();
  const assessmentId = selectedAssessmentId || params.assessmentId;

  const [assessment, setAssessment] = useState(null);
  const [careerProgress, setCareerProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (assessmentId && assessmentId !== "undefined") {
      loadAssessmentDetails();
    } else {
      setLoading(false);
      setError("No assessment selected");
    }
  }, [assessmentId]);

  const loadAssessmentDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await assessmentService.getAssessmentById(assessmentId);
      if (response.success) {
        setAssessment(response.data);

        // Load career progress
        const progressResponse = await assessmentService.getCareerAnalytics(
          response.data.career_name
        );
        if (progressResponse.success) {
          setCareerProgress(progressResponse.data);
        }
      } else {
        setError("Assessment not found");
      }
    } catch (err) {
      console.error("Error loading assessment:", err);
      setError("Failed to load assessment details");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 70) return "from-emerald-500 to-green-600";
    if (score >= 40) return "from-orange-500 to-yellow-500";
    return "from-red-500 to-pink-600";
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center p-20 space-y-6"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full"
        />
        <motion.p
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-xl font-medium text-slate-600"
        >
          Loading assessment details...
        </motion.p>
      </motion.div>
    );
  }

  if (error || !assessmentId || assessmentId === "undefined") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto bg-gradient-to-br from-red-50 to-pink-50 border border-red-200 rounded-3xl p-12 text-center shadow-xl"
      >
        <div className="w-24 h-24 bg-red-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
          <span className="text-4xl">📋</span>
        </div>
        <h3 className="text-2xl font-bold text-red-900 mb-4">
          No Assessment Selected
        </h3>
        <p className="text-slate-600 mb-8 leading-relaxed">
          Select an assessment from your history or take a new one to see
          detailed results.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          {onRetake && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onRetake}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300"
            >
              🚀 Take New Assessment
            </motion.button>
          )}
          {!embedded && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/skill-assessment")}
              className="px-8 py-3 bg-slate-100 text-slate-700 font-semibold rounded-2xl hover:bg-slate-200 transition-all duration-200 border border-slate-200"
            >
              ← View History
            </motion.button>
          )}
        </div>
      </motion.div>
    );
  }

  if (error || !assessment) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto bg-gradient-to-br from-slate-50 to-indigo-50 border border-slate-200 rounded-3xl p-12 text-center shadow-xl"
      >
        <div className="w-24 h-24 bg-orange-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
          <span className="text-4xl">⚠️</span>
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-4">
          {error || "Assessment Not Found"}
        </h3>
        <p className="text-slate-600 mb-8">
          This assessment could not be loaded. Please try again.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={loadAssessmentDetails}
            className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-2xl shadow-xl hover:shadow-2xl hover:bg-indigo-700 transition-all duration-300"
          >
            🔄 Reload
          </motion.button>
          {!embedded && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/assessment-history")}
              className="px-8 py-3 bg-slate-100 text-slate-700 font-semibold rounded-2xl hover:bg-slate-200 transition-all duration-200"
            >
              ← Back to History
            </motion.button>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 max-w-4xl mx-auto p-6 lg:p-8"
    >
      {!embedded && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate("/assessment-history")}
          className="inline-flex items-center gap-2 text-slate-600 hover:text-indigo-600 font-semibold text-sm mb-6 hover:underline transition-colors"
        >
          ← Back to History
        </motion.button>
      )}

      {/* HEADER */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-gradient-to-br from-slate-50/80 to-indigo-50/80 backdrop-blur-xl border border-slate-200/50 rounded-3xl p-8 shadow-2xl"
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h1 className="text-4xl lg:text-5xl font-black bg-gradient-to-r from-gray-900 via-indigo-900 to-slate-800 bg-clip-text text-transparent mb-2">
              {assessment.career_name}
            </h1>
            <p className="text-xl text-slate-600 font-medium">
              Completed on{" "}
              {new Date(assessment.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div
            className={`px-8 py-4 rounded-2xl font-black text-3xl ${
              getPerformanceBadge(assessment.performance_level).color
            }`}
          >
            {getPerformanceBadge(assessment.performance_level).emoji}{" "}
            {assessment.performance_level}
          </div>
        </div>
      </motion.div>

      {/* SCORE OVERVIEW */}
      <motion.section
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-white/70 backdrop-blur-xl border border-slate-200/50 rounded-3xl p-8 shadow-xl"
      >
        <h2 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-3">
          🎯 Overall Performance
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Score Circle */}
          <div className="flex justify-center lg:justify-start">
            <div className="relative">
              <svg className="w-72 h-72 lg:w-96 lg:h-96" viewBox="0 0 200 200">
                <circle
                  cx="100"
                  cy="100"
                  r="85"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray="534"
                  strokeDashoffset="534"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="85"
                  fill="none"
                  stroke={`url(#scoreGradient)`}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${assessment.overall_score * 5.34} 534`}
                  pathLength={1}
                  strokeDashoffset={0}
                  transform="rotate(-90 100 100)"
                />
                <defs>
                  <linearGradient
                    id="gradient"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="hsl(0 0% 93%)" />
                    <stop offset="100%" stopColor="hsl(0 0% 88%)" />
                  </linearGradient>
                  <radialGradient id="scoreGradient">
                    <stop
                      offset="0%"
                      stopColor={
                        assessment.overall_score >= 70
                          ? "#10B981"
                          : assessment.overall_score >= 40
                          ? "#F59E0B"
                          : "#EF4444"
                      }
                      stopOpacity="1"
                    />
                    <stop
                      offset="100%"
                      stopColor={
                        assessment.overall_score >= 70
                          ? "#059669"
                          : assessment.overall_score >= 40
                          ? "#D97706"
                          : "#DC2626"
                      }
                      stopOpacity="0.8"
                    />
                  </radialGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className={`text-5xl lg:text-6xl font-black ${
                    assessment.overall_score >= 70
                      ? "text-emerald-600"
                      : assessment.overall_score >= 40
                      ? "text-orange-500"
                      : "text-red-600"
                  }`}
                >
                  {assessment.overall_score}%
                </motion.div>
                <div className="text-lg font-semibold text-slate-700 mt-2">
                  {assessment.performance_level}
                </div>
              </div>
            </div>
          </div>

          {/* Metrics */}
          <div className="space-y-6">
            {[
              {
                label: "Correct Answers",
                value: `${assessment.correct_answers}/${assessment.total_questions}`,
                icon: "✅",
              },
              {
                label: "Time Taken",
                value: `${Math.floor(assessment.time_taken_seconds / 60)}m ${
                  assessment.time_taken_seconds % 60
                }s`,
                icon: "⏱️",
              },
              {
                label: "Difficulty",
                value: assessment.skill_level,
                icon: "🎯",
              },
            ].map((metric, idx) => (
              <motion.div
                key={metric.label}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="group flex items-center gap-4 p-6 bg-gradient-to-r from-slate-50 to-indigo-50 rounded-2xl hover:shadow-lg transition-all border border-slate-200/50 hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-white/50 rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                  <span className="text-xl">{metric.icon}</span>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">
                    {metric.value}
                  </div>
                  <div className="text-sm text-slate-600 font-medium">
                    {metric.label}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CATEGORY PERFORMANCE */}
      <motion.section
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-white/70 backdrop-blur-xl border border-slate-200/50 rounded-3xl p-8 shadow-xl"
      >
        <h2 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-3">
          📊 Category Performance
        </h2>
        <div className="space-y-4">
          {assessment.category_performance.map((cat, idx) => (
            <motion.div
              key={idx}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="group bg-gradient-to-r from-slate-50 to-indigo-50 border border-slate-200/50 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-2 transition-all duration-300 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      cat.percentage >= 70
                        ? "bg-emerald-500"
                        : cat.percentage >= 40
                        ? "bg-orange-500"
                        : "bg-red-500"
                    }`}
                  />
                  <span className="font-semibold text-lg text-slate-900">
                    {cat.category}
                  </span>
                </div>
                <span
                  className={`px-4 py-2 rounded-xl font-bold text-lg ${
                    cat.percentage >= 70
                      ? "bg-emerald-100 text-emerald-800"
                      : cat.percentage >= 40
                      ? "bg-orange-100 text-orange-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {cat.percentage}%
                </span>
              </div>
              <div className="relative bg-slate-200/50 h-3 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${cat.percentage}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-3 rounded-full ${
                    cat.percentage >= 70
                      ? "bg-emerald-500"
                      : cat.percentage >= 40
                      ? "bg-orange-500"
                      : "bg-red-500"
                  } shadow-sm`}
                />
              </div>
              <div className="text-sm text-slate-600 mt-3">
                {cat.correct} correct out of {cat.total} questions
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* PROGRESS OVER TIME */}
      {careerProgress.length > 1 && (
        <motion.section
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-emerald-50/80 to-blue-50/80 border border-emerald-200/50 rounded-3xl p-8 shadow-xl"
        >
          <h2 className="text-3xl font-bold text-slate-900 mb-8">
            📈 Progress Over Time - {assessment.career_name}
          </h2>
          <div className="relative">
            <div className="flex items-end gap-6 pb-8">
              {careerProgress.map((prog, idx) => (
                <motion.div
                  key={idx}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex flex-col items-center flex-1 group"
                >
                  <div
                    className={`w-4 h-${Math.min(
                      prog.overall_score / 5,
                      20
                    )} bg-gradient-to-t from-indigo-500 to-blue-500 rounded-lg shadow-lg group-hover:h-${Math.min(
                      prog.overall_score / 5 + 2,
                      20
                    )} transition-all duration-300 origin-bottom`}
                  />
                  <div className="mt-4 text-center">
                    <div className="font-bold text-lg text-indigo-600">
                      {prog.overall_score}%
                    </div>
                    <div className="text-xs text-slate-500">
                      {new Date(prog.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-px h-8 bg-gradient-to-t from-indigo-500 to-transparent" />
          </div>
        </motion.section>
      )}

      {/* WEAK AREAS */}
      {assessment.weak_areas?.length > 0 && (
        <motion.section
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-orange-50 to-red-50/80 border border-orange-200/50 rounded-3xl p-8 shadow-xl"
        >
          <h2 className="text-3xl font-bold text-slate-900 mb-6 flex items-center gap-3">
            🎯 Areas to Improve
          </h2>
          <div className="flex flex-wrap gap-3">
            {assessment.weak_areas.map((area, idx) => (
              <motion.span
                key={idx}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="px-4 py-2 bg-gradient-to-r from-orange-400/20 to-red-400/20 backdrop-blur-sm border border-orange-300/50 rounded-2xl text-orange-800 font-semibold text-sm shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                {area}
              </motion.span>
            ))}
          </div>
        </motion.section>
      )}

      {/* ACTION BUTTONS */}
      {onRetake && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col sm:flex-row gap-4 pt-8 border-t border-slate-200"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRetake}
            className="flex-1 px-8 py-4 bg-gradient-to-r from-emerald-600 to-green-600 text-white font-bold text-lg rounded-3xl shadow-2xl hover:shadow-3xl hover:from-emerald-700 hover:to-green-700 transition-all duration-300 flex items-center justify-center gap-3"
          >
            🔄 Retake Assessment
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onViewHistory}
            className="px-8 py-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-2xl border border-slate-300 transition-all duration-300"
          >
            📋 View All History
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  );
};

const getPerformanceBadge = (level) => {
  const badges = {
    Expert: {
      color: "from-emerald-500 to-green-600 bg-emerald-500/20 text-emerald-800",
    },
    Proficient: {
      color: "from-blue-500 to-indigo-600 bg-blue-500/20 text-blue-800",
    },
    Intermediate: {
      color: "from-orange-500 to-amber-600 bg-orange-500/20 text-orange-800",
    },
    Beginner: { color: "from-red-500 to-pink-600 bg-red-500/20 text-red-800" },
  };
  return badges[level] || badges["Beginner"];
};

export default AssessmentDetails;
