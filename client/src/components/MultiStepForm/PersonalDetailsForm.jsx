import React from "react";
import OnClickButton from "../Button/onClickButton";
import CustomDropdown from "../CustomDropdown";

function PersonalDetailsForm({ nextStep, handleChange, formData }) {
  return (
    <div className="bg-white shadow-lg rounded-xl p-8 w-[90%] max-w-lg items-center flex flex-col">
      {/* image */}
      <img
        src="./data-pass-person.gif"
        alt="Logo"
        className="crop_image"
        style={{
          width: "300px",
          height: "100px",
          objectFit: "cover",
          margin: "0 auto",
        }}
      />
      <h2 className="text-2xl font-bold text-center mb-6">
        Step 1️⃣ Personal Details
      </h2>

      <div className="space-y-4 mb-5">
        <input
          type="text"
          name="name"
          placeholder="Enter your full name"
          value={formData.name}
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        <input
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        <input
          type="tel"
          name="phone"
          placeholder="Enter your phone number (optional)"
          value={formData.phone}
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        <input
          type="password"
          name="password"
          placeholder="Enter password"
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm password"
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        <input
          type="number"
          name="age"
          placeholder="Enter your age"
          min="10"
          max="100"
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        {/* ✅ Custom Dropdown instead of <select> */}
        <CustomDropdown
          label="Gender"
          options={["Male", "Female", "Other / Prefer not to say"]}
          onChange={handleChange}
        />

        <input
          type="text"
          name="location"
          placeholder="Enter your city/state"
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />
      </div>
      <OnClickButton label="Next ➜" onClick={nextStep} />
    </div>
  );
}

export default PersonalDetailsForm;
