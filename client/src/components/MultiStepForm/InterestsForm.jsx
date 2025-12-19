import React from "react";
import OnClickButton from "../Button/onClickButton";

function InterestsForm({ prevStep, handleSubmit, handleChange, formData }) {
  // AI Enhancement for 'About' Section
  const modifyAbout = () => {
    const aboutTextarea = document.getElementsByName("about")[0];
    if (aboutTextarea) {
      const userText = aboutTextarea.value;
      const enhancedText = `${userText}\n\n"Your career is your business. It's time for you to manage it as a CEO." - Dorit Sher`;
      aboutTextarea.value = enhancedText;
    }
  };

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
        Step 3️⃣ Interests & Domain Details
      </h2>

      <div className="space-y-4">
        {/* ✅ UPDATED: Single select dropdown for primary career interest */}
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Primary Career Interest *
          </label>
          <select
            name="careerInterests"
            value={formData.careerInterests?.[0] || ""}
            onChange={(e) => {
              // Create synthetic event for handleChange compatibility
              handleChange({
                target: {
                  name: "careerInterests",
                  value: e.target.value,
                  type: "select-one",
                },
              });
            }}
            className="w-full p-3 border rounded-lg focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
            required
          >
            <option value="">Select your primary interest</option>
            <option value="Engineering">🔧 Engineering & Technology</option>
            <option value="Management">💼 Management & Business</option>
            <option value="Finance">💰 Finance & Accounting</option>
            <option value="Science">🔬 Science & Research</option>
            <option value="Arts">🎨 Creative & Arts</option>
            <option value="General">📚 General/Undecided</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Select the field you're most interested in pursuing
          </p>
        </div>

        <input
          type="text"
          name="skillsHobbies"
          placeholder="Your Skills or Hobbies (e.g., Coding, Music)"
          onChange={handleChange}
          value={formData.skillsHobbies || ""}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Learning Style
          </label>
          <select
            name="learningStyle"
            value={formData.learningStyle || ""}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
          >
            <option value="">Select learning preference</option>
            <option value="Online">🌐 Online</option>
            <option value="Offline">🏫 Offline</option>
            <option value="Hybrid">🔄 Hybrid</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">
            Future Goal
          </label>
          <select
            name="futureGoal"
            value={formData.futureGoal || ""}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
          >
            <option value="">Select your goal</option>
            <option value="Higher Studies Abroad">
              🌍 Higher Studies Abroad
            </option>
            <option value="Competitive Exams">
              📖 Competitive Exams (JEE/NEET/UPSC)
            </option>
            <option value="Job-Oriented Training">
              💼 Job-Oriented Training
            </option>
            <option value="Startup">🚀 Startup / Entrepreneurship</option>
          </select>
        </div>

        <fieldset className="border p-3 rounded">
          <legend className="font-semibold mb-2">
            Domain Selection (Select all that apply)
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <label>
              <input
                type="checkbox"
                name="domain"
                value="Tech"
                onChange={handleChange}
              />{" "}
              🖥️ Tech
            </label>
            <label>
              <input
                type="checkbox"
                name="domain"
                value="Healthcare"
                onChange={handleChange}
              />{" "}
              🏥 Healthcare
            </label>
            <label>
              <input
                type="checkbox"
                name="domain"
                value="Arts"
                onChange={handleChange}
              />{" "}
              🎭 Arts & Humanities
            </label>
            <label>
              <input
                type="checkbox"
                name="domain"
                value="Commerce"
                onChange={handleChange}
              />{" "}
              💰 Commerce & Finance
            </label>
            <label>
              <input
                type="checkbox"
                name="domain"
                value="Law"
                onChange={handleChange}
              />{" "}
              ⚖️ Law & Governance
            </label>
            <label>
              <input
                type="checkbox"
                name="domain"
                value="Design"
                onChange={handleChange}
              />{" "}
              🎨 Design & Creativity
            </label>
            <label>
              <input
                type="checkbox"
                name="domain"
                value="Social"
                onChange={handleChange}
              />{" "}
              🌍 Social Sciences
            </label>
          </div>
        </fieldset>

        <textarea
          name="about"
          placeholder="Write about your passions, goals, and career interests..."
          onChange={handleChange}
          value={formData.about || ""}
          className="border p-2 rounded w-full h-32 focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />
        <OnClickButton
          label="✨ Enhance About with AI"
          bgColor="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"
          onClick={modifyAbout}
        />
      </div>

      <div className="flex justify-between mt-6">
        <OnClickButton
          label="← Back"
          bgColor="bg-gray-400"
          onClick={prevStep}
        />
        <OnClickButton
          label="Submit ✅"
          bgColor="bg-green-600"
          onClick={handleSubmit}
        />
      </div>
    </div>
  );
}

export default InterestsForm;
