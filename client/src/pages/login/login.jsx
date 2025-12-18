import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/Button/Button.jsx";
import { authService } from "../../services/authService.js";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    setLoading(true);

    // Validation
    if (!email || !password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      const result = await authService.login(email, password);

      if (result.success) {
        console.log("✅ Login successful:", result.data);
        // Redirect to dashboard
        navigate("/dashboard");
      } else {
        setError(result.error || "Login failed");
      }
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !loading) {
      handleLogin();
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-landing">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-sm">
        <img src="./landing-page/login.gif" alt="Logo" className="w-[300px]" />
        <h1 className="text-center mt-[-40px] mb-7 text-2xl ml-[-15px] font-bold text-blue-600">
          Login
        </h1>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        {/* Email Field */}
        <div className="mb-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter your email"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
        </div>

        {/* Password Field */}
        <div className="mb-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter your password"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
        </div>

        {/* Login Button */}
        <div className="mt-6 text-center">
          <Button
            label={loading ? "Logging in..." : "Login"}
            onClick={handleLogin}
            disabled={loading}
          />
        </div>

        {/* Forgot Password Link */}
        <p className="text-sm text-center text-gray-600 mt-4">
          <a href="/forgot-password" className="text-blue-600 hover:underline">
            Forgot username or password?
          </a>
        </p>

        {/* Sign Up Link */}
        <p className="text-sm text-center text-gray-600 mt-2">
          Don't have an account?{" "}
          <a
            href="/signup"
            className="text-blue-600 hover:underline font-semibold"
          >
            Sign Up
          </a>
        </p>
      </div>
    </div>
  );
}
