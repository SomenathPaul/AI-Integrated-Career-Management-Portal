import React from "react";
import OnClickButton from "../Button/onClickButton";
import CustomDropdown from "../CustomDropdown";

function InterestsForm({ prevStep, handleSubmit, handleChange }) {
  // AI Enhancement for 'About' Section
  const modifyAbout = () => {
    const aboutTextarea = document.getElementsByName("about")[0];
    if (aboutTextarea) {
      const userText = aboutTextarea.value; // Get current text
      // Simple AI enhancement: Append a motivational quote
      const enhancedText = `${userText}\n\n"Your career is your business. It's time for you to manage it as a CEO." - Dorit Sher`;
      aboutTextarea.value = enhancedText;
    }
  }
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
        <CustomDropdown
          name="careerInterest"
          label="Interest"
          options={[
            "Engineering",
            "Medicine",
            "Design",
            "Law",
            "Business",
            "Government Jobs",
            "AI/ML",
            "Cybersecurity",
            "Entrepreneurship",
          ]}
          onChange={handleChange}
        />

        <input
          type="text"
          name="skills"
          placeholder="Your Skills or Hobbies (e.g., Coding, Music)"
          onChange={handleChange}
          className="border p-2 rounded w-full focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />

        <CustomDropdown
          name="learningStyle"
          label="Learning Style"
          options={[
            "Online",
            "Offline",
            "Hybrid"
          ]}
          onChange={handleChange}
        />

        <CustomDropdown
          name="futureGoal"
          label="Future Goal"
          options={[
            "Higher Studies Abroad",
            "Competitive Exams (JEE/NEET/UPSC)",
            "Job-Oriented Training",
            "Startup / Entrepreneurship"
          ]}
          onChange={handleChange}
        />

        <fieldset className="border p-3 rounded">
          <legend className="font-semibold mb-2">Domain Selection</legend>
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
          className="border p-2 rounded w-full h-32 focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300"
        />
        <OnClickButton
          label="Enhance About with AI"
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
