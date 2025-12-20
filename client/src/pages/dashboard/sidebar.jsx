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
import { HiMenuAlt3 } from "react-icons/hi";
import { IoClose } from "react-icons/io5";
import { authService } from "../../services/authService";
import { profileService } from "../../services/profileService";
import { useSidebar } from "../../contexts/SidebarContext";

function Sidebar() {
  const { isOpen, toggleSidebar } = useSidebar();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileStrength, setProfileStrength] = useState(0);
  const [user, setUser] = useState(null);
  const [isHovered, setIsHovered] = useState(false);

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

  const getStrengthColor = (strength) => {
    if (strength >= 80) return "from-green-500 to-emerald-500";
    if (strength >= 60) return "from-blue-500 to-indigo-500";
    if (strength >= 40) return "from-yellow-500 to-orange-500";
    return "from-red-500 to-rose-500";
  };

  const getStrengthText = (strength) => {
    if (strength >= 80) return "Excellent";
    if (strength >= 60) return "Good";
    if (strength >= 40) return "Fair";
    return "Needs Work";
  };

  const menuItems = [
    {
      icon: MdOutlineDashboardCustomize,
      label: "Dashboard",
      path: "/dashboard",
      color: "text-blue-600",
    },
    {
      icon: FaUserCircle,
      label: "Profile",
      path: "/profile",
      color: "text-purple-600",
    },
    {
      icon: FaRobot,
      label: "AI Insights",
      path: "/ai-insights",
      color: "text-indigo-600",
    },
    {
      icon: FaUsersViewfinder,
      label: "Jobs & Internships",
      path: "/jobs",
      color: "text-green-600",
    },
    {
      icon: FaBookOpenReader,
      label: "Skills & Learning",
      path: "/skills",
      color: "text-orange-600",
    },
    {
      icon: FaBullseye,
      label: "Skill Assessment",
      path: "/skill-assessment",
      state: { careerName: "Software Engineer" },
      color: "text-pink-600",
    },
    {
      icon: IoAnalyticsSharp,
      label: "Analytics",
      path: "/analytics",
      color: "text-cyan-600",
    },
    {
      icon: FaChalkboardTeacher,
      label: "Mentorship",
      path: "/mentorship",
      color: "text-teal-600",
    },
    {
      icon: PiReadCvLogoDuotone,
      label: "Create Resume",
      path: "/resume",
      color: "text-violet-600",
    },
    {
      icon: PiReadCvLogoDuotone,
      label: "Resume Analyzer",
      path: "/resume-analyzer",
      color: "text-fuchsia-600",
    },
  ];

  return (
    <>
      {/* ✅ Toggle Button (Always Visible) */}
      <button
        onClick={toggleSidebar}
        className={`fixed bottom-6 z-50 p-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow-2xl hover:shadow-purple-500/50 hover:scale-110 transition-all duration-300 ${
          isOpen ? "left-[232px]" : "left-6"
        }`}
        aria-label="Toggle Sidebar"
      >
        {isOpen ? (
          <IoClose className="text-2xl" />
        ) : (
          <HiMenuAlt3 className="text-2xl" />
        )}
      </button>

      {/* Sidebar Container */}
      <div
        className={`fixed left-0 top-0 h-screen bg-gradient-to-br from-slate-50 via-white to-purple-50 shadow-2xl flex flex-col overflow-hidden border-r border-gray-200 transition-all duration-500 ease-in-out z-40 ${
          isOpen ? "w-64 translate-x-0" : "w-0 -translate-x-full"
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Header Section */}
        <div className="relative px-6 py-8 bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
          {/* Decorative Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full blur-2xl"></div>
          </div>

          {/* Profile Section */}
          <div className="relative flex flex-col items-center">
            <div className="relative mb-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-white to-purple-100 p-1 shadow-xl">
                <img
                  src="/dashboard/profile.gif"
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
            </div>

            {/* User Info */}
            <div className="text-center mb-3">
              <h2 className="text-lg font-bold flex items-center justify-center gap-2">
                {user?.username || "User"}
                <MdOutlineSettingsSuggest
                  className="cursor-pointer hover:rotate-90 transition-transform duration-300"
                  onClick={() => navigate("/settings")}
                />
              </h2>
              <p className="text-xs text-purple-200 truncate max-w-[180px]">
                {user?.email || "user@example.com"}
              </p>
            </div>

            {/* Profile Strength */}
            <div className="w-full">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-medium">Profile Strength</span>
                <span className="text-xs font-bold">{profileStrength}%</span>
              </div>
              <div className="w-full bg-white/30 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${getStrengthColor(
                    profileStrength
                  )} rounded-full transition-all duration-1000 shadow-lg`}
                  style={{ width: `${profileStrength}%` }}
                />
              </div>
              <p className="text-xs text-purple-200 mt-1 text-center">
                {getStrengthText(profileStrength)}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-300 scrollbar-track-transparent">
          <div className="space-y-1">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              const active = isActive(item.path);

              return (
                <button
                  key={index}
                  onClick={() => handleNavigation(item.path, item.state)}
                  className={`
                    group relative w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                    transition-all duration-300 ease-out
                    ${
                      active
                        ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/50 scale-105"
                        : "text-gray-700 hover:bg-gradient-to-r hover:from-purple-50 hover:to-indigo-50 hover:scale-105"
                    }
                  `}
                >
                  {/* Active Indicator */}
                  {active && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"></div>
                  )}

                  {/* Icon */}
                  <Icon
                    className={`
                    text-xl transition-all duration-300 flex-shrink-0
                    ${active ? "text-white" : item.color}
                    ${!active && "group-hover:scale-110"}
                  `}
                  />

                  {/* Label */}
                  <span className="flex-1 text-left truncate">
                    {item.label}
                  </span>

                  {/* Hover Arrow */}
                  {!active && (
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-xs">
                      →
                    </span>
                  )}

                  {/* Active Glow Effect */}
                  {active && (
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-400 to-indigo-400 opacity-20 blur-sm"></div>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Footer - Logout Button */}
        <div className="px-4 py-6 border-t border-gray-200 bg-gradient-to-br from-gray-50 to-purple-50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-red-500 to-rose-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl hover:from-red-600 hover:to-rose-600 transform hover:scale-105 transition-all duration-300"
          >
            <TbLogout className="text-xl" />
            <span className="truncate">Logout</span>
          </button>

          {/* App Version */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-400">Career Platform v2.0</p>
            <p className="text-xs text-gray-400">© 2025 All rights reserved</p>
          </div>
        </div>

        {/* Hover Glow Effect */}
        {isHovered && (
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-indigo-500/5 pointer-events-none"></div>
        )}
      </div>

      {/* Overlay for mobile - closes sidebar when clicked) */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
    </>
  );
}

export default Sidebar;
