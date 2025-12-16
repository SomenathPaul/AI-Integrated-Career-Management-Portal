import React from "react";
import CustomDropdown from "../CustomDropdown";
import OnClickButton from "../Button/onClickButton";

function EducationalDetailsForm({ nextStep, prevStep, handleChange, formData }) {
  return (
    <div className="bg-white shadow-lg rounded-xl p-8 w-[90%] max-w-lg">
      <img
        src="./data-pass-person.gif"
        alt="Logo"
        className="crop_image"
        style={{
          width: "300px", height: "100px", objectFit: "cover", margin: "0 auto"
        }}
      />
      <h2 className="text-2xl font-bold text-center mb-6">Step 2️⃣ Educational Details</h2>

      <div className="space-y-4">
        <CustomDropdown
                label="Current Education Level"
                options={["10th Pass", "12th Pass", "Undergraduate", "Graduate", "Diploma", "ITI"]}
                onChange={handleChange}
              />

        <CustomDropdown
          label="Current Stream"
                options={["Science", "Commerce", "Arts", "Vocational"]}
                onChange={handleChange}
        />

        <input
          type="text"
          name="performance"
          placeholder="Enter percentage/CGPA"
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        <input
          type="text"
          name="subjects"
          placeholder="Favorite Subjects (e.g., Math, Physics)"
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        <input
          type="text"
          name="languages"
          placeholder="Languages Known (e.g., English, Hindi)"
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />
      </div>

      <div className="flex justify-between mt-6">
        <OnClickButton label="← Back" bgColor="bg-gray-500" onClick={prevStep} />
        <OnClickButton label="Next ➜" onClick={nextStep} />
      </div>
    </div>
  );
}

export default EducationalDetailsForm;
