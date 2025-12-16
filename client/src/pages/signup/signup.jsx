import React, { useState } from "react";
import Step1Personal from "../../components/MultiStepForm/PersonalDetailsForm";
import Step2Education from "../../components/MultiStepForm/EducationalDetailsForm";
import Step3Interest from "../../components/MultiStepForm/InterestsForm";
import Loader from "../../components/Loader";
import OnClickButton from "../../components/Button/onClickButton";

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

  const handleSubmit = () => {
    console.log("✅ Final Form Data:", formData);
    // alert("Form submitted successfully!");
    // goto dashboard.jsx page
    window.location.href = "/dashboard";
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
            </span>, 
             and unlock your personalized career roadmap, suggestions, and study
            materials.
          </p>
          <OnClickButton label="Create Account" bgColor="bg-sky-600" onClick={nextStep}/>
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
