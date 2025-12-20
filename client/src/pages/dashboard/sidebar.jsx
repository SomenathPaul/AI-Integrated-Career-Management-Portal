import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { MdOutlineSettingsSuggest } from "react-icons/md";
import { FaBullseye, FaRobot, FaUserCircle } from "react-icons/fa";
import { MdOutlineDashboardCustomize } from "react-icons/md";
import { FaUsersViewfinder } from "react-icons/fa6";
import { FaBookOpenReader } from "react-icons/fa6";
import { IoAnalyticsSharp } from "react-icons/io5";
import { FaChalkboardTeacher } from "react-icons/fa";
import { TbLogout } from "react-icons/tb";
import { PiReadCvLogoDuotone } from "react-icons/pi";
import OnClickButton from "../../components/Button/Button";
import { authService } from "../../services/authService";
import { profileService } from "../../services/profileService";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [profileStrength, setProfileStrength] = useState(0);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const storedUser = authService.getStoredUser();
    setUser(storedUser);

    const strengthResult = await profileService.getProfileStrength();
    if (strengthResult.success) {
      setProfileStrength(strengthResult.data);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      authService.logout();
    }
  };

  const handleNavigation = (path, state) => {
    navigate(path, { state });
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const menuItems = [
    { icon: FaUserCircle, label: "Profile", path: "/profile" },
    {
      icon: MdOutlineDashboardCustomize,
      label: "Dashboard",
      path: "/dashboard",
    },
    { icon: FaRobot, label: "AI Insights", path: "/ai-insights" },
    { icon: FaUsersViewfinder, label: "Jobs & Internships", path: "/jobs" },
    { icon: FaBookOpenReader, label: "Skills & Learning", path: "/skills" },
    {
      icon: FaBullseye,
      label: "🎯 Skill Assessment",
      path: "/skill-assessment",
      state: { careerName: "Software Engineer" },
    },
    { icon: IoAnalyticsSharp, label: "Analytics", path: "/analytics" },
    { icon: FaChalkboardTeacher, label: "Mentorship", path: "/mentorship" },
    { icon: PiReadCvLogoDuotone, label: "Create Resume", path: "/resume" },
  ];

  return (
    <div className="w-1/6 bg-white h-full flex flex-col items-center py-8 shadow-lg">
      <img
        src="/dashboard/profile.gif"
        alt="Profile"
        className="w-[150px] mb-4"
      />
      <h2 className="flex items-center gap-1 text-xl font-semibold mb-2 mt-[-20px]">
        {user?.username || "User"}
        <MdOutlineSettingsSuggest className="cursor-pointer text-gray-800 hover:text-blue-500" />
      </h2>
      <p className="text-gray-500 mb-4 text-center">
        Profile Strength: {profileStrength}/100
      </p>

      {/* Sidebar Menu */}
      <div className="flex flex-col gap-4 w-full px-4">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <button
              key={index}
              onClick={() => handleNavigation(item.path, item.state)}
              className={`flex items-center gap-2 py-2 px-4 text-left rounded cursor-pointer transition ${
                isActive(item.path)
                  ? "bg-fuchsia-200 text-fuchsia-800 font-semibold"
                  : "hover:bg-fuchsia-100"
              }`}
            >
              <Icon /> {item.label}
            </button>
          );
        })}

        <OnClickButton
          label={
            <span className="flex items-center gap-1 pl-13">
              Logout <TbLogout />
            </span>
          }
          bgColor="bg-red-400"
          onClick={handleLogout}
        />
      </div>
    </div>
  );
}

export default Sidebar;
