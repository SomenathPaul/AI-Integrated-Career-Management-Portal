import React from "react";
import CircularProgress from "../../components/CircularProgress";
import Sidebar from "./sidebar";
import Navbar from "./Navbar";
import AIGradientLogo from "../../components/GradientAIIcon";

function Dashboard() {
  return (
    <div className="bg-landing flex h-screen">
    <Sidebar />

      {/* Main Content */}
      <div className="w-5/6 h-full px-4 overflow-y-auto">
      <Navbar name="Dashboard"/>

        
      </div>
    </div>
  );
}

export default Dashboard;
