import React from "react";
import CustomDropdown from "../CustomDropdown";
import OnClickButton from "../Button/onClickButton";

function EducationalDetailsForm({
  nextStep,
  prevStep,
  handleChange,
  formData,
}) {
  return (
    <div className="bg-white shadow-lg rounded-xl p-8 w-[90%] max-w-lg">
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
        Step 2️⃣ Educational Details
      </h2>

      <div className="space-y-4">
        <CustomDropdown
          name="educationLevel"
          label="Current Education Level"
          options={[
            "10th Pass",
            "12th Pass",
            "Undergraduate",
            "Graduate",
            "Post Graduate",
            "Diploma",
            "ITI",
          ]}
          onChange={handleChange}
          value={formData.educationLevel}
        />

        {/* ✅ EXPANDED: Much more stream options */}
        <CustomDropdown
          name="stream"
          label="Current Stream/Branch"
          options={[
            // General Streams (10th/12th)
            "Science",
            "Commerce",
            "Arts",
            "Vocational",

            // Engineering Branches
            "Computer Science Engineering",
            "Information Technology",
            "Electronics & Communication",
            "Electrical Engineering",
            "Mechanical Engineering",
            "Civil Engineering",
            "Chemical Engineering",
            "Biotechnology",
            "Aerospace Engineering",
            "Automobile Engineering",

            // Medical/Health
            "Medical (MBBS)",
            "Dental (BDS)",
            "Pharmacy",
            "Nursing",
            "Physiotherapy",

            // Management/Business
            "Business Administration (BBA/MBA)",
            "Commerce (B.Com/M.Com)",
            "Finance & Accounting",

            // Design/Creative
            "Architecture",
            "Fashion Design",
            "Graphic Design",
            "Interior Design",

            // Law & Humanities
            "Law (LLB)",
            "Psychology",
            "Sociology",
            "Mass Communication",

            // Science Streams
            "Physics",
            "Chemistry",
            "Mathematics",
            "Biology",

            // Other
            "Agriculture",
            "Hotel Management",
            "Other",
          ]}
          onChange={handleChange}
          value={formData.stream}
        />

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Academic Performance (Percentage) *
          </label>
          <input
            type="number"
            name="performance"
            value={formData.performance}
            onChange={handleChange}
            placeholder="Enter your percentage (e.g., 85)"
            min="0"
            max="100"
            className="w-full p-3 border rounded-lg focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter percentage for 10th/12th or convert CGPA to percentage
          </p>
        </div>

        <input
          type="text"
          name="favoriteSubjects"
          placeholder="Favorite Subjects (e.g., Math, Physics)"
          value={formData.favoriteSubjects}
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        <input
          type="text"
          name="languagesKnown"
          placeholder="Languages Known (e.g., English, Hindi)"
          value={formData.languagesKnown}
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />
      </div>

      <div className="flex justify-between mt-6">
        <OnClickButton
          label="← Back"
          bgColor="bg-gray-500"
          onClick={prevStep}
        />
        <OnClickButton label="Next ➜" onClick={nextStep} />
      </div>
    </div>
  );
}

export default EducationalDetailsForm;
