import React from "react";
import { MdDarkMode } from "react-icons/md";

function Navbar({name}) {
  return (
    <nav className="bg-white shadow-md px-6 py-4 flex items-center justify-between rounded-md">
      {/* Left Side - Brand */}
      <div className="text-2xl font-bold text-gray-800 uppercase">
        {name}
      </div>

      {/* Right Side - Search Bar */}
      <div className="flex items-center gap-7">
        <a><MdDarkMode className="text-4xl text-gray-800" /></a>
        <input
          type="text"
          placeholder="Search..."
          className="px-4 py-2 bg-gray-100 rounded-lg focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />
      </div>
    </nav>
  );
}

export default Navbar;
