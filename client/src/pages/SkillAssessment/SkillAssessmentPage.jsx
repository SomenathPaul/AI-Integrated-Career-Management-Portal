import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SkillAssessment from "./SkillAssessment.jsx";
import AssessmentHistory from "./AssessmentHistory.jsx";
import AssessmentDetails from "./AssessmentDetails.jsx";
import "./SkillAssessmentPage.css";
import Sidebar from "../dashboard/sidebar.jsx";

const SkillAssessmentPage = ({ locationState }) => {
  const [activeTab, setActiveTab] = useState("take");
  const [selectedAssessmentId, setSelectedAssessmentId] = useState(null);

  const defaultCareerName = locationState?.careerName || "Software Engineer";

  const handleViewDetails = (assessmentId) => {
    if (assessmentId && assessmentId !== "undefined") {
      setSelectedAssessmentId(assessmentId);
      setActiveTab("overview");
    }
  };

  const handleRetakeAssessment = () => {
    setSelectedAssessmentId(null);
    setActiveTab("take");
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    if (tabId !== "overview") {
      setSelectedAssessmentId(null);
    }
  };

  const tabs = [
    { id: "history", label: "Assessment History" },
    { id: "take", label: "Take Skill Assessment" },
  ];

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Left sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* 🚀 Compact Attractive Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="px-6 lg:px-8 pt-4 pb-3 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm sticky top-0 z-20"
        >
          <div className="flex items-center justify-between gap-4">
            {/* Title Section */}
            <div className="flex items-center gap-3">
              <motion.div
                animate={{
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg flex items-center justify-center"
              >
                <span className="text-2xl">🎯</span>
              </motion.div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-black bg-gradient-to-r from-slate-900 via-indigo-900 to-purple-900 bg-clip-text text-transparent tracking-tight">
                  Skill Assessment
                </h1>
                <p className="text-xs lg:text-sm text-slate-500 font-medium tracking-wide">
                  Track progress • Review results • Level up skills
                </p>
              </div>
            </div>

            {/* Active Tab Badge */}
            <motion.div
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="hidden md:block px-4 py-1.5 bg-gradient-to-r from-indigo-100 to-purple-100 border border-indigo-200/50 rounded-full text-xs font-semibold text-indigo-800 shadow-sm"
            >
              {activeTab === "take" && "🆕 New Assessment"}
              {activeTab === "history" && "📚 Your History"}
              {activeTab === "overview" && "📊 Results"}
            </motion.div>
          </div>
        </motion.div>

        {/* Tabs - Compact */}
        <div className="px-6 lg:px-8 py-2 bg-slate-50/50 border-b border-slate-200/30">
          <div className="skill-assessment-tabs flex gap-2 max-w-md mx-auto">
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                className={`flex-1 py-2.5 px-4 rounded-2xl text-sm font-semibold transition-all duration-300 border-2 shadow-sm ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-indigo-500 shadow-indigo-500/25 shadow-lg hover:shadow-indigo-500/50 hover:from-indigo-700 hover:to-purple-700"
                    : "bg-white/70 border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50 backdrop-blur-sm"
                }`}
                onClick={() => handleTabChange(tab.id)}
              >
                {tab.label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <div className="h-full overflow-y-auto px-6 lg:px-8 pb-12 pt-4">
            <div className="skill-assessment-content max-w-5xl mx-auto">
              <AnimatePresence mode="wait">
                {activeTab === "overview" && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <AssessmentDetails
                      embedded
                      selectedAssessmentId={selectedAssessmentId}
                      onRetake={handleRetakeAssessment}
                      onViewHistory={() => {
                        setSelectedAssessmentId(null);
                        setActiveTab("history");
                      }}
                    />
                  </motion.div>
                )}

                {activeTab === "history" && (
                  <motion.div
                    key="history"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <AssessmentHistory
                      embedded
                      onSelectAssessment={handleViewDetails}
                    />
                  </motion.div>
                )}

                {activeTab === "take" && (
                  <motion.div
                    key="take"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <SkillAssessment
                      embedded
                      careerName={defaultCareerName}
                      onCompleted={(assessmentId) => {
                        setSelectedAssessmentId(assessmentId);
                        setActiveTab("overview");
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkillAssessmentPage;
