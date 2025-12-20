import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

// Public Pages
import Welcome from "../pages/welcome/welcome.jsx";
import Login from "../pages/login/login.jsx";
import Signup from "../pages/signup/signup.jsx";

// Protected Pages
import Dashboard from "../pages/dashboard/dashboard.jsx";
import Profile from "../pages/profile/profile.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import SkillsLearning from "../pages/Skills/SkillsLearning.jsx";
import JobsInternships from "../pages/Jobs/JobsInternships.jsx";
import Analytics from "../pages/Analytics/Analytics.jsx";
import Mentorship from "../pages/Mentorship/Mentorship.jsx";
import ResumeBuilder from "../pages/Resume/ResumeBuilder.jsx";
import AICareerInsights from "../pages/AIInsights/AICareerInsights.jsx";
import MLDebug from "../pages/Debug/MLDebug.jsx";
import AlternativeCareerDetails from "../pages/AIInsights/AlternativeCareerDetails.jsx";
import SkillAssessmentPage from "../pages/SkillAssessment/SkillAssessmentPage.jsx";
import ResumeAnalyzer from "../pages/Resume/ResumeAnalyzer.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      {/* ========== Public Routes ========== */}
      <Route path="/" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* ========== Protected Routes ========== */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/skills"
        element={
          <ProtectedRoute>
            <SkillsLearning />
          </ProtectedRoute>
        }
      />

      <Route
        path="/jobs"
        element={
          <ProtectedRoute>
            <JobsInternships />
          </ProtectedRoute>
        }
      />

      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mentorship"
        element={
          <ProtectedRoute>
            <Mentorship />
          </ProtectedRoute>
        }
      />

      <Route
        path="/resume"
        element={
          <ProtectedRoute>
            <ResumeBuilder />
          </ProtectedRoute>
        }
      />

      <Route
        path="/ai-insights"
        element={
          <ProtectedRoute>
            <AICareerInsights />
          </ProtectedRoute>
        }
      />

      <Route
        path="/alternative-career-details"
        element={
          <ProtectedRoute>
            <AlternativeCareerDetails />
          </ProtectedRoute>
        }
      />

      <Route path="/ml-debug" element={<MLDebug />} />

      {/* ========== Placeholder Routes - Coming Soon ========== */}
      <Route
        path="/jobs"
        element={
          <ProtectedRoute>
            <ComingSoonPage title="Jobs & Internships" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/skills"
        element={
          <ProtectedRoute>
            <ComingSoonPage title="Skills & Learning" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <ComingSoonPage title="Analytics" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mentorship"
        element={
          <ProtectedRoute>
            <ComingSoonPage title="Mentorship" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/resume"
        element={
          <ProtectedRoute>
            <ComingSoonPage title="Resume Builder" />
          </ProtectedRoute>
        }
      />

      <Route
        path="/resume-analyzer"
        element={
          <ProtectedRoute>
            <ResumeAnalyzer />
          </ProtectedRoute>
        }
      />

      <Route
        path="/skill-assessment"
        element={
          <ProtectedRoute title="Skill Assessment">
            <SkillAssessmentPageWrapper />
          </ProtectedRoute>
        }
      />

      {/* ========== Fallback Route - 404 ========== */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function SkillAssessmentPageWrapper() {
  const location = useLocation();
  return <SkillAssessmentPage locationState={location.state} />;
}

// Coming Soon Component
function ComingSoonPage({ title }) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-landing">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-blue-600 mb-4">{title}</h1>
        <p className="text-xl text-gray-600 mb-8">Coming Soon</p>
        <a
          href="/dashboard"
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
        >
          Back to Dashboard
        </a>
      </div>
    </div>
  );
}
