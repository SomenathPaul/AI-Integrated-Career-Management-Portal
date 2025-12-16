import React, { useState } from "react";
import Button from "../../components/Button/Button.jsx";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    // your login logic here (like API call or authentication)
    console.log("Username:", username);
    console.log("Password:", password);
    alert("Logged in successfully!");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-landing">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-sm">
        <img
        src="./landing-page/login.gif"
        alt="Logo"
        className="w-[300px]"
      />
      <h1 className="text-center mt-[-40px] mb-7 text-2xl ml-[-15px] font-bold text-blue-600">Login</h1>

        {/* Username Field */}
        <div className="mb-4">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Password Field */}
        <div className="mb-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Custom Button */}
        <div className="mt-6 text-center">
          <Button label="Login" onClick={handleLogin}/>
        </div>

        {/* Forgot Username or Password */}
        <p className="text-sm text-center text-gray-600 mt-4">
          <a href="#" className="text-blue-600 hover:underline">
            Forgot username or password?
          </a>
        </p>
      </div>
    </div>
  );
}
