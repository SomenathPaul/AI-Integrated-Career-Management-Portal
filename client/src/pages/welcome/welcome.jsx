import React from "react";
import "../../App.css";
import Button from "../../components/Button/Button.jsx";

function Welcome() {
  return (
    <div className="bg-landing flex flex-col items-center py-6 min-h-screen">
      {/* image */}
      <img
        src="./landing-page/studying.gif"
        alt="Logo"
        className="w-[300px]"
      />

      {/* Main content */}
      <div className="relative z-10 text-center px-6">
        <h1 className="text-4xl font-extrabold text-white mb-4 drop-shadow-lg">
          Welcome to AI-Integrated Career Management Portal
        </h1>
        <p className="text-lg text-gray-200 max-w-2xl mx-auto mb-8">
          Discover your personalized career roadmap with the power of Artificial
          Intelligence. Get smart suggestions, curated study materials, and
          step-by-step guidance to help you achieve your dream career — all in
          one place.
        </p>
        {/* buttons */}
        <div className="flex justify-center gap-3">
          <Button
        label="Get Started ->"
        bgColor="bg-green-600"
        route="/signup"
      />
        <Button
        label="Login"
        bgColor="bg-blue-600"
        route="/login"
      />
        </div>
      </div>
    </div>
  );
}

export default Welcome;
