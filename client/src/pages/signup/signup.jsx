import React, { useState } from "react";
import Step1Personal from "../../components/MultiStepForm/PersonalDetailsForm";
import Step2Education from "../../components/MultiStepForm/EducationalDetailsForm";
import Step3Interest from "../../components/MultiStepForm/InterestsForm";
import Loader from "../../components/Loader";
import OnClickButton from "../../components/Button/onClickButton";
import { careerService } from "../../services/careerService";
import { profileService } from "../../services/profileService";
import { authService } from "../../services/authService";

function Signup() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false); // <-- New state for loader

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    age: "",
    gender: "",
    location: "",
    educationLevel: "",
    stream: "",
    performance: "",
    favoriteSubjects: "",
    languagesKnown: "",
    careerInterests: [],
    skillsHobbies: "",
    learningStyle: "",
    futureGoal: "",
    domains: [],
    description: "",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => {
        const updatedDomains = checked
          ? [...prev.domains, value]
          : prev.domains.filter((item) => item !== value);
        return { ...prev, domains: updatedDomains };
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleMultiSelect = (e) => {
    const options = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );
    setFormData({ ...formData, careerInterests: options });
  };

  // Smooth transition with loader
  const nextStep = () => {
    setLoading(true);
    setTimeout(() => {
      setStep((prev) => prev + 1);
      setLoading(false);
    }, 1000);
  };

  const prevStep = () => {
    setLoading(true);
    setTimeout(() => {
      setStep((prev) => prev - 1);
      setLoading(false);
    }, 1000);
  };

  const handleSubmit = async () => {
    setLoading(true);

    try {
      console.log("📝 Starting registration process...");

      // Step 1: Register user
      const registerResult = await authService.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      if (!registerResult.success) {
        alert(registerResult.error);
        setLoading(false);
        return;
      }

      console.log("✅ Registration successful:", registerResult.data);

      // Step 2: Update profile with additional details
      const profileResult = await profileService.updateProfile({
        fullName: formData.name,
        phone: formData.phone,
        dateOfBirth: null,
        gender: formData.gender,
        location: formData.location,
        bio: formData.description,
      });

      console.log("✅ Profile updated:", profileResult.success);

      // Step 3: Add initial skills
      if (formData.skillsHobbies) {
        const skills = formData.skillsHobbies
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s.length > 0);

        for (const skill of skills.slice(0, 5)) {
          // Add first 5 skills
          await skillService.addSkill({
            skillName: skill,
            proficiencyLevel: "Beginner",
            yearsOfExperience: 0,
          });
        }
        console.log("✅ Skills added");
      }

      // Step 4: Get AI career prediction (CRITICAL)
      console.log("🤖 Requesting AI career prediction...");
      const careerResult = await careerService.predictCareer(formData);

      if (careerResult.success) {
        console.log("🎯 Career Prediction Success:", careerResult.data);

        // Store in localStorage
        localStorage.setItem(
          "careerPrediction",
          JSON.stringify(careerResult.data)
        );

        // Also store a flag that prediction is done
        localStorage.setItem("predictionCompleted", "true");

        alert(
          `✨ AI Analysis Complete! You're a great fit for: ${careerResult.data.topRecommendation?.career_name}`
        );
      } else {
        console.error("❌ Career prediction failed:", careerResult.error);
        alert(
          "Profile created but AI prediction is unavailable. You can view it later."
        );
      }

      // Step 5: Redirect to dashboard
      console.log("✅ Registration complete! Redirecting...");
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1000);
    } catch (error) {
      console.error("❌ Signup error:", error);
      alert("Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  if (step === 0) {
    return (
      <div className="bg-landing flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-100 to-indigo-200 text-center overflow-auto scroller">
        <div className="bg-white rounded-2xl shadow-lg max-w-md pb-6">
          <img
            src="./account.gif"
            alt="Logo"
            className="w-[100%] rounded-t-2xl"
          />
          <h1 className="text-3xl font-bold mb-3 text-sky-600 mt-[-50px]">
            Create Your Profile
          </h1>
          <p className="text-gray-600 mb-6 px-7">
            Join the{" "}
            <span className="font-semibold">
              AI-Integrated Career Management Portal
            </span>
            , and unlock your personalized career roadmap, suggestions, and
            study materials.
          </p>
          <OnClickButton
            label="Create Account"
            bgColor="bg-sky-600"
            onClick={nextStep}
          />
        </div>
      </div>
    );
  }

  switch (step) {
    case 1:
      return (
        <div className="bg-landing flex flex-col items-center py-6 min-h-screen overflow-auto scroller">
          <Step1Personal
            nextStep={nextStep}
            handleChange={handleChange}
            formData={formData}
          />
        </div>
      );
    case 2:
      return (
        <div className="bg-landing flex flex-col items-center py-6 min-h-screen overflow-auto scroller">
          <Step2Education
            nextStep={nextStep}
            prevStep={prevStep}
            handleChange={handleChange}
            formData={formData}
          />
        </div>
      );
    case 3:
      return (
        <div className="bg-landing flex flex-col items-center py-6 min-h-screen overflow-auto scroller">
          <Step3Interest
            prevStep={prevStep}
            handleSubmit={handleSubmit}
            handleChange={handleChange}
            handleMultiSelect={handleMultiSelect}
            formData={formData}
          />
        </div>
      );
    default:
      return null;
  }
}

export default Signup;
