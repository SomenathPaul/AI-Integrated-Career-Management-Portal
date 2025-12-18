import React, { useState } from "react";
import { careerService } from "../../services/careerService";

function MLDebug() {
  const [mlHealth, setMlHealth] = useState(null);
  const [careers, setCareers] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [testing, setTesting] = useState(false);

  const checkHealth = async () => {
    setTesting(true);
    const healthy = await careerService.checkMLHealth();
    setMlHealth(healthy);
    setTesting(false);
  };

  const getCareers = async () => {
    setTesting(true);
    const result = await careerService.getAllCareers();
    setCareers(result);
    setTesting(false);
  };

  const runTestPrediction = async () => {
    setTesting(true);
    const testData = {
      age: 22,
      gender: "Male",
      location: "Urban",
      educationLevel: "Undergraduate",
      stream: "Science",
      performance: 85,
      careerInterests: ["Technology"],
      skillsHobbies: "Python, JavaScript, React, Machine Learning",
      learningStyle: "Hybrid",
      futureGoal: "Job-Oriented Training",
      domains: ["AI/ML"],
    };

    const result = await careerService.predictCareer(testData);
    setTestResult(result);
    setTesting(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">ML Model Debug Console</h1>

        {/* Health Check */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">1. ML Service Health</h2>
          <button
            onClick={checkHealth}
            disabled={testing}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
          >
            {testing ? "Checking..." : "Check Health"}
          </button>
          {mlHealth !== null && (
            <div
              className={`mt-4 p-4 rounded ${
                mlHealth
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              Status: {mlHealth ? "✅ HEALTHY" : "❌ NOT RESPONDING"}
            </div>
          )}
        </div>

        {/* Get Careers */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">2. Available Careers</h2>
          <button
            onClick={getCareers}
            disabled={testing}
            className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600 disabled:opacity-50"
          >
            {testing ? "Loading..." : "Get Careers List"}
          </button>
          {careers && (
            <div className="mt-4 p-4 bg-gray-50 rounded">
              <pre className="text-sm overflow-auto">
                {JSON.stringify(careers, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Test Prediction */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-2xl font-bold mb-4">3. Test Career Prediction</h2>
          <button
            onClick={runTestPrediction}
            disabled={testing}
            className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50"
          >
            {testing ? "Predicting..." : "Run Test Prediction"}
          </button>
          {testResult && (
            <div className="mt-4 p-4 bg-gray-50 rounded">
              <p className="font-bold mb-2">
                Success: {testResult.success ? "✅ YES" : "❌ NO"}
              </p>
              {testResult.error && (
                <p className="text-red-600 mb-2">Error: {testResult.error}</p>
              )}
              <pre className="text-sm overflow-auto max-h-96">
                {JSON.stringify(testResult, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-6">
          <h3 className="font-bold text-yellow-800 mb-2">Troubleshooting:</h3>
          <ol className="list-decimal list-inside space-y-2 text-yellow-700">
            <li>
              Ensure Flask ML server is running:{" "}
              <code className="bg-yellow-100 px-2 py-1 rounded">
                python api/app.py
              </code>
            </li>
            <li>
              Check Flask is on port 5000:{" "}
              <code className="bg-yellow-100 px-2 py-1 rounded">
                http://localhost:5000/api/health
              </code>
            </li>
            <li>Ensure Spring Boot is running on port 8080</li>
            <li>Check application.yml has correct ML service URL</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

export default MLDebug;
