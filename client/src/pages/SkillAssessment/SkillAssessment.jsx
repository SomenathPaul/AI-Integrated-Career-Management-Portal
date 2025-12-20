import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { assessmentService } from "../../services/assessmentService";
import { motion, AnimatePresence } from "framer-motion";
import "./SkillAssessment.css";

const SkillAssessment = ({ embedded = false, onCompleted }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { careerName } = location.state || { careerName: "Software Engineer" };

  const [assessmentState, setAssessmentState] = useState("setup");
  const [skillLevel, setSkillLevel] = useState("intermediate");
  const [numQuestions, setNumQuestions] = useState(10);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [selectedOption, setSelectedOption] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  const finalCareerName = careerName;

  // Start assessment
  const handleStartAssessment = async () => {
    setLoading(true);
    setError(null);
    setAssessmentState("loading");

    try {
      const response = await assessmentService.generateQuestions(
        careerName,
        skillLevel,
        numQuestions
      );

      if (response.success) {
        setQuestions(response.data.questions);
        setStartTime(Date.now());
        setAssessmentState("quiz");
      } else {
        setError(response.error || "Failed to generate questions");
        setAssessmentState("setup");
      }
    } catch (err) {
      setError(err.response?.data?.error || "Network error. Please try again.");
      setAssessmentState("setup");
    } finally {
      setLoading(false);
    }
  };

  // Handle option selection
  const handleOptionSelect = (optionIndex) => {
    setSelectedOption(optionIndex);
  };

  // Next question
  const handleNextQuestion = () => {
    if (selectedOption !== null) {
      setUserAnswers({
        ...userAnswers,
        [currentQuestion.id]: selectedOption,
      });
      setSelectedOption(null);

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        submitAssessment();
      }
    }
  };

  // Submit assessment
  const submitAssessment = async () => {
    setLoading(true);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);

    const finalAnswers = {
      ...userAnswers,
      [currentQuestion.id]: selectedOption,
    };

    try {
      const response = await assessmentService.submitAssessment(
        questions,
        finalAnswers,
        timeTaken,
        careerName,
        skillLevel // ✅ ADD THIS
      );

      if (response.success) {
        setAnalytics(response.data);
        setAssessmentState("results");
        if (onCompleted && response.data.assessment_id) {
          onCompleted(response.data.assessment_id);
        }
      }
    } catch (err) {
      setError("Failed to submit assessment");
    } finally {
      setLoading(false);
    }
  };

  // Restart assessment
  const handleRestart = () => {
    setAssessmentState("setup");
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setSelectedOption(null);
    setQuestions([]);
    setAnalytics(null);
  };

  return (
    <div
      className={
        embedded
          ? "skill-assessment-container embedded"
          : "skill-assessment-container"
      }
    >
      <AnimatePresence mode="wait">
        {/* SETUP SCREEN */}
        {assessmentState === "setup" && (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="assessment-setup"
          >
            <div className="setup-header">
              <h1>🎯 Skill Assessment</h1>
              <p className="career-badge">{careerName}</p>
            </div>

            <div className="setup-content">
              <div className="setup-option">
                <label>Difficulty Level</label>
                <div className="difficulty-buttons">
                  {["beginner", "intermediate", "advanced"].map((level) => (
                    <button
                      key={level}
                      className={`difficulty-btn ${
                        skillLevel === level ? "active" : ""
                      }`}
                      onClick={() => setSkillLevel(level)}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="setup-option">
                <label>Number of Questions</label>
                <select
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                  className="questions-select"
                >
                  <option value={5}>5 Questions (Quick)</option>
                  <option value={10}>10 Questions (Standard)</option>
                  <option value={15}>15 Questions (Comprehensive)</option>
                </select>
              </div>

              {error && <div className="error-message">❌ {error}</div>}

              <button
                onClick={handleStartAssessment}
                className="start-assessment-btn"
                disabled={loading}
              >
                {loading ? "⏳ Generating Questions..." : "🚀 Start Assessment"}
              </button>
            </div>
          </motion.div>
        )}

        {/* LOADING SCREEN */}
        {assessmentState === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="assessment-loading"
          >
            <div className="loader"></div>
            <p>🤖 AI is generating personalized questions...</p>
          </motion.div>
        )}

        {/* QUIZ SCREEN */}
        {assessmentState === "quiz" && currentQuestion && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="assessment-quiz"
          >
            <div className="quiz-header">
              <div className="question-counter">
                Question {currentQuestionIndex + 1} of {questions.length}
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            <div className="question-card">
              <div className="question-category">
                {currentQuestion.category}
              </div>
              <h2 className="question-text">{currentQuestion.question}</h2>

              <div className="options-container">
                {currentQuestion.options.map((option, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`option-btn ${
                      selectedOption === index ? "selected" : ""
                    }`}
                    onClick={() => handleOptionSelect(index)}
                  >
                    <span className="option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="option-text">{option}</span>
                  </motion.button>
                ))}
              </div>

              <button
                onClick={handleNextQuestion}
                className="next-btn"
                disabled={selectedOption === null}
              >
                {currentQuestionIndex === questions.length - 1
                  ? "✅ Submit"
                  : "➡️ Next"}
              </button>
            </div>
          </motion.div>
        )}

        {/* RESULTS SCREEN */}
        {assessmentState === "results" && analytics && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="assessment-results"
          >
            <div className="results-header">
              <h1>📊 Assessment Results</h1>
              <div className="score-circle">
                <svg viewBox="0 0 200 200">
                  <circle
                    cx="100"
                    cy="100"
                    r="90"
                    fill="none"
                    stroke="#e0e0e0"
                    strokeWidth="20"
                  />
                  <circle
                    cx="100"
                    cy="100"
                    r="90"
                    fill="none"
                    stroke={
                      analytics.overall_score >= 70
                        ? "#4CAF50"
                        : analytics.overall_score >= 40
                        ? "#FF9800"
                        : "#F44336"
                    }
                    strokeWidth="20"
                    strokeDasharray={`${analytics.overall_score * 5.65} 565`}
                    transform="rotate(-90 100 100)"
                  />
                </svg>
                <div className="score-text">
                  <span className="score-value">
                    {analytics.overall_score}%
                  </span>
                  <span className="score-label">
                    {analytics.performance_level}
                  </span>
                </div>
              </div>
            </div>

            <div className="results-grid">
              <div className="result-card">
                <div className="result-icon">✅</div>
                <div className="result-value">{analytics.correct_answers}</div>
                <div className="result-label">Correct</div>
              </div>
              <div className="result-card">
                <div className="result-icon">❌</div>
                <div className="result-value">
                  {analytics.incorrect_answers}
                </div>
                <div className="result-label">Incorrect</div>
              </div>
              <div className="result-card">
                <div className="result-icon">⏱️</div>
                <div className="result-value">
                  {analytics.avg_time_per_question}s
                </div>
                <div className="result-label">Avg Time</div>
              </div>
            </div>

            <div className="category-performance">
              <h3>📈 Category Performance</h3>
              {analytics.category_performance.map((cat, idx) => (
                <div key={idx} className="category-item">
                  <div className="category-header">
                    <span>{cat.category}</span>
                    <span
                      className={`category-status ${
                        cat.status === "Strong" ? "strong" : "weak"
                      }`}
                    >
                      {cat.percentage}%
                    </span>
                  </div>
                  <div className="category-bar">
                    <div
                      className="category-fill"
                      style={{
                        width: `${cat.percentage}%`,
                        background:
                          cat.percentage >= 70
                            ? "#4CAF50"
                            : cat.percentage >= 40
                            ? "#FF9800"
                            : "#F44336",
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>

            {analytics.weak_areas.length > 0 && (
              <div className="weak-areas">
                <h3>🎯 Focus Areas</h3>
                <div className="weak-tags">
                  {analytics.weak_areas.map((area, idx) => (
                    <span key={idx} className="weak-tag">
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="recommendation-box">
              <h3>💡 Recommendation</h3>
              <p>{analytics.recommendation}</p>
            </div>

            <div className="results-actions">
              <button onClick={handleRestart} className="restart-btn">
                🔄 Retake Assessment
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                className="dashboard-btn"
              >
                📊 Go to Dashboard
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SkillAssessment;
