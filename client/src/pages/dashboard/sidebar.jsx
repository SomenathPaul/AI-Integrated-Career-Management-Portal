import React from "react";
import { MdOutlineSettingsSuggest } from "react-icons/md";
import { FaUserCircle } from "react-icons/fa";
import { MdOutlineDashboardCustomize } from "react-icons/md";
import { FaUsersViewfinder } from "react-icons/fa6";
import { FaBookOpenReader } from "react-icons/fa6";
import { IoAnalyticsSharp } from "react-icons/io5";
import { FaChalkboardTeacher } from "react-icons/fa";
import { TbLogout } from "react-icons/tb";
import { PiReadCvLogoDuotone } from "react-icons/pi";
import OnClickButton from "../../components/Button/onClickButton";


function Sidebar() {
  const ProfileStrength = "85/100"; // Example static value


  return (
    <>
      {/* Sidebar */}
      <div className="w-1/6 bg-white h-full flex flex-col items-center py-8 shadow-lg">
        <img
          src="./dashboard/profile.gif"
          alt="Profile"
          className="w-[150px] mb-4"
        />
        <h2 className="flex items-center gap-1 text-xl font-semibold mb-2 mt-[-20px]">
          User name
          <MdOutlineSettingsSuggest className="cursor-pointer text-gray-800 hover:text-blue-500" />
        </h2>
        <p className="text-gray-500 mb-4 text-center">
          Profile Strength: {ProfileStrength}
        </p>

        {/* Sidebar Menu */}
        <div className="flex flex-col gap-4 w-full px-4">
          <button className="flex items-center gap-2 py-2 px-4 text-left hover:bg-fuchsia-100 rounded cursor-pointer">
            <FaUserCircle />Profile
          </button>
          <button className="flex items-center gap-2 py-2 px-4 text-left hover:bg-fuchsia-100 rounded cursor-pointer">
            <MdOutlineDashboardCustomize />Dashboard
          </button>
          <button className="flex items-center gap-2 py-2 px-4 text-left hover:bg-fuchsia-100 rounded cursor-pointer">
            <FaUsersViewfinder />Jobs & Internships
          </button>
          <button className="flex items-center gap-2 py-2 px-4 text-left hover:bg-fuchsia-100 rounded cursor-pointer">
            <FaBookOpenReader />Skills & Learning
          </button>
          <button className="flex items-center gap-2 py-2 px-4 text-left hover:bg-fuchsia-100 rounded cursor-pointer">
            <IoAnalyticsSharp />Analytics
          </button>
          <button className="flex items-center gap-2 py-2 px-4 text-left hover:bg-fuchsia-100 rounded cursor-pointer">
            <FaChalkboardTeacher />Mentorship
          </button>
          <button className="flex items-center gap-2 py-2 px-4 text-left hover:bg-fuchsia-100 rounded cursor-pointer mb-3">
            <PiReadCvLogoDuotone />Create Resume
          </button>
        <OnClickButton label={<span className="flex items-center gap-1 pl-13">Logout <TbLogout /></span>} bgColor="bg-red-400" onClick="" />
        </div>
      </div>
    </>
  );
}

export default Sidebar;
