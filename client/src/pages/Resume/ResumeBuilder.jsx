import React, { useState, useEffect, useRef } from "react";
import Sidebar from "../dashboard/sidebar";
import { resumeService } from "../../services/resumeService";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  FaPlus,
  FaTrash,
  FaDownload,
  FaEye,
  FaMagic,
  FaSave,
  FaEdit,
} from "react-icons/fa";
import { useSidebar } from "../../contexts/SidebarContext";

function ResumeBuilder() {
  const { isOpen } = useSidebar();
  const [resumes, setResumes] = useState([]);
  const [currentResume, setCurrentResume] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("my-resumes");
  const [showPreview, setShowPreview] = useState(false);
  const resumeRef = useRef();

  // Resume form state
  const [resumeForm, setResumeForm] = useState({
    title: "My Resume",
    template: "modern",
    personalInfo: {
      fullName: "",
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      portfolio: "",
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
  });

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    setLoading(true);
    const result = await resumeService.getUserResumes();
    if (result.success) {
      setResumes(result.data);
    }
    setLoading(false);
  };

  const handleAutoGenerate = async () => {
    try {
      // ✅ STEP 1: Try service first
      const result = await resumeService.autoGenerateResume();

      if (result.success && result.data) {
        // ✅ Populate from service data
        setResumeForm((prev) => ({
          ...prev,
          personalInfo: {
            fullName: result.data.fullName || prev.personalInfo.fullName || "",
            email: result.data.email || prev.personalInfo.email || "",
            phone: result.data.phone || prev.personalInfo.phone || "",
            location: result.data.location || prev.personalInfo.location || "",
            linkedin: result.data.linkedin || "",
            portfolio: result.data.portfolio || "",
          },
          summary: result.data.bio || result.data.summary || prev.summary || "",
          skills: result.data.skills || prev.skills || [],
        }));
        alert("✅ Resume auto-generated from your profile!");
      } else {
        // ✅ STEP 2: Fallback - Load from localStorage/profile
        const profileData = JSON.parse(
          localStorage.getItem("userProfile") || "{}"
        );
        const careerPrediction = JSON.parse(
          localStorage.getItem("careerPrediction") || "{}"
        );

        setResumeForm((prev) => ({
          ...prev,
          title: `Resume for ${
            careerPrediction.topRecommendation?.career_name ||
            "Software Developer"
          }`,
          personalInfo: {
            fullName: profileData.fullName || profileData.name || "Your Name",
            email: profileData.email || "",
            phone: profileData.phone || "",
            location: profileData.location || "Your City",
            linkedin: profileData.linkedin || "",
            portfolio: profileData.portfolio || "",
          },
          summary:
            careerPrediction.topRecommendation?.summary ||
            `Passionate developer skilled in ${
              profileData.skills?.join(", ") || "React, Node.js, Python"
            }`,
          skills: careerPrediction.topRecommendation?.skills ||
            profileData.skills || [
              "React",
              "JavaScript",
              "Python",
              "Node.js",
              "TypeScript",
            ],
        }));

        alert("✅ Resume generated using your profile & career data!");
      }

      setActiveTab("create");
      setIsEditing(true);
    } catch (error) {
      console.error("Auto-generate error:", error);

      // ✅ STEP 3: Ultimate fallback - Default template
      setResumeForm((prev) => ({
        ...prev,
        title: "Software Developer Resume",
        personalInfo: {
          fullName: "John Doe",
          email: "john@example.com",
          phone: "+1 (555) 123-4567",
          location: "Your City, Country",
          linkedin: "",
          portfolio: "",
        },
        summary:
          "Full-stack developer with expertise in React, Node.js, and modern web technologies. Passionate about building scalable applications and solving complex problems.",
        skills: ["React", "TypeScript", "Node.js", "Python", "MongoDB", "AWS"],
      }));

      setActiveTab("create");
      setIsEditing(true);
      alert("✅ Quick start template loaded - edit your details!");
    }
  };

  const handleSaveResume = async () => {
    const resumeData = {
      title: resumeForm.title,
      template: resumeForm.template,
      personalInfo: JSON.stringify(resumeForm.personalInfo),
      summary: resumeForm.summary,
      experience: JSON.stringify(resumeForm.experience),
      education: JSON.stringify(resumeForm.education),
      skills: JSON.stringify(resumeForm.skills),
      projects: JSON.stringify(resumeForm.projects),
      certifications: JSON.stringify(resumeForm.certifications),
      isPublic: false,
    };

    let result;
    if (currentResume) {
      result = await resumeService.updateResume(currentResume.id, resumeData);
    } else {
      result = await resumeService.createResume(resumeData);
    }

    if (result.success) {
      alert(
        currentResume
          ? "Resume updated successfully!"
          : "Resume created successfully!"
      );
      loadResumes();
      setActiveTab("my-resumes");
      setIsEditing(false);
      setCurrentResume(null);
    } else {
      alert(result.error || "Failed to save resume");
    }
  };

  const handleEditResume = async (resumeId) => {
    const result = await resumeService.getResumeById(resumeId);
    if (result.success) {
      const resume = result.data;
      setCurrentResume(resume);
      setResumeForm({
        title: resume.title,
        template: resume.template,
        personalInfo: resume.personalInfo
          ? JSON.parse(resume.personalInfo)
          : {},
        summary: resume.summary || "",
        experience: resume.experience ? JSON.parse(resume.experience) : [],
        education: resume.education ? JSON.parse(resume.education) : [],
        skills: resume.skills ? JSON.parse(resume.skills) : [],
        projects: resume.projects ? JSON.parse(resume.projects) : [],
        certifications: resume.certifications
          ? JSON.parse(resume.certifications)
          : [],
      });
      setActiveTab("create");
      setIsEditing(true);
    }
  };

  const handleDeleteResume = async (resumeId) => {
    if (window.confirm("Are you sure you want to delete this resume?")) {
      const result = await resumeService.deleteResume(resumeId);
      if (result.success) {
        loadResumes();
        alert("Resume deleted successfully!");
      }
    }
  };

  const handleDownloadPDF = async () => {
    const element = resumeRef.current;
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const imgX = (pdfWidth - imgWidth * ratio) / 2;
    const imgY = 0;

    pdf.addImage(
      imgData,
      "PNG",
      imgX,
      imgY,
      imgWidth * ratio,
      imgHeight * ratio
    );
    pdf.save(`${resumeForm.title || "resume"}.pdf`);
  };

  const addExperience = () => {
    setResumeForm((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          company: "",
          position: "",
          duration: "",
          description: "",
        },
      ],
    }));
  };

  const addEducation = () => {
    setResumeForm((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          institution: "",
          degree: "",
          year: "",
          grade: "",
        },
      ],
    }));
  };

  const addProject = () => {
    setResumeForm((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          title: "",
          description: "",
          technologies: "",
          link: "",
        },
      ],
    }));
  };

  const addSkill = () => {
    const skill = prompt("Enter skill name:");
    if (skill) {
      setResumeForm((prev) => ({
        ...prev,
        skills: [...prev.skills, skill],
      }));
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex-1 overflow-y-auto p-8 transition-all duration-500 ${
        isOpen ? "ml-64" : "ml-0"
      }`}
    >
      <Sidebar />

      <div className="flex-1 overflow-y-auto p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Resume Builder 📄
          </h1>
          <p className="text-gray-600">
            Create professional, ATS-friendly resumes
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b">
          <button
            onClick={() => setActiveTab("my-resumes")}
            className={`pb-3 px-4 font-semibold transition ${
              activeTab === "my-resumes"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            My Resumes ({resumes.length})
          </button>
          <button
            onClick={() => {
              setActiveTab("create");
              setIsEditing(true);
              setCurrentResume(null);
            }}
            className={`pb-3 px-4 font-semibold transition ${
              activeTab === "create"
                ? "border-b-2 border-purple-500 text-purple-600"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Create New
          </button>
        </div>

        {/* My Resumes Tab */}
        {activeTab === "my-resumes" && (
          <div>
            <div className="flex justify-end mb-6">
              <button
                onClick={handleAutoGenerate}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg hover:from-purple-600 hover:to-pink-600 font-semibold"
              >
                <FaMagic /> Auto-Generate from Profile
              </button>
            </div>

            {resumes.length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <FaEdit className="text-6xl text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No resumes yet
                </h3>
                <p className="text-gray-500 mb-4">
                  Create your first resume to get started
                </p>
                <button
                  onClick={() => {
                    setActiveTab("create");
                    setIsEditing(true);
                  }}
                  className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600"
                >
                  Create Resume
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {resumes.map((resume) => (
                  <div
                    key={resume.id}
                    className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-1">
                          {resume.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Template: {resume.template}
                        </p>
                      </div>
                      <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-semibold">
                        ATS: {resume.atsScore}%
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-4">
                      Last updated:{" "}
                      {new Date(resume.updatedAt).toLocaleDateString()}
                    </p>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditResume(resume.id)}
                        className="flex-1 flex items-center justify-center gap-2 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
                      >
                        <FaEdit /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteResume(resume.id)}
                        className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Create/Edit Resume Tab */}
        {activeTab === "create" && isEditing && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Editor Section */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-4">Resume Details</h2>

                {/* Title */}
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                    Resume Title
                  </label>
                  <input
                    type="text"
                    value={resumeForm.title}
                    onChange={(e) =>
                      setResumeForm({ ...resumeForm, title: e.target.value })
                    }
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {/* Template */}
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">
                    Template
                  </label>
                  <select
                    value={resumeForm.template}
                    onChange={(e) =>
                      setResumeForm({
                        ...resumeForm,
                        template: e.target.value,
                      })
                    }
                    className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="modern">Modern</option>
                    <option value="classic">Classic</option>
                    <option value="professional">Professional</option>
                    <option value="creative">Creative</option>
                  </select>
                </div>
              </div>

              {/* Personal Info */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold mb-4">Personal Information</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={resumeForm.personalInfo.fullName}
                    onChange={(e) =>
                      setResumeForm({
                        ...resumeForm,
                        personalInfo: {
                          ...resumeForm.personalInfo,
                          fullName: e.target.value,
                        },
                      })
                    }
                    className="w-full p-3 border rounded-lg"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={resumeForm.personalInfo.email}
                    onChange={(e) =>
                      setResumeForm({
                        ...resumeForm,
                        personalInfo: {
                          ...resumeForm.personalInfo,
                          email: e.target.value,
                        },
                      })
                    }
                    className="w-full p-3 border rounded-lg"
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    value={resumeForm.personalInfo.phone}
                    onChange={(e) =>
                      setResumeForm({
                        ...resumeForm,
                        personalInfo: {
                          ...resumeForm.personalInfo,
                          phone: e.target.value,
                        },
                      })
                    }
                    className="w-full p-3 border rounded-lg"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={resumeForm.personalInfo.location}
                    onChange={(e) =>
                      setResumeForm({
                        ...resumeForm,
                        personalInfo: {
                          ...resumeForm.personalInfo,
                          location: e.target.value,
                        },
                      })
                    }
                    className="w-full p-3 border rounded-lg"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold mb-4">Professional Summary</h3>
                <textarea
                  placeholder="Write a brief summary of your professional background..."
                  value={resumeForm.summary}
                  onChange={(e) =>
                    setResumeForm({ ...resumeForm, summary: e.target.value })
                  }
                  rows="5"
                  className="w-full p-3 border rounded-lg"
                />
              </div>

              {/* Skills */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">Skills</h3>
                  <button
                    onClick={addSkill}
                    className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
                  >
                    <FaPlus className="inline mr-2" /> Add Skill
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {resumeForm.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full flex items-center gap-2"
                    >
                      {skill}
                      <button
                        onClick={() =>
                          setResumeForm({
                            ...resumeForm,
                            skills: resumeForm.skills.filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Experience */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">Experience</h3>
                  <button
                    onClick={addExperience}
                    className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
                  >
                    <FaPlus className="inline mr-2" /> Add Experience
                  </button>
                </div>
                {resumeForm.experience.map((exp, idx) => (
                  <div key={idx} className="mb-4 p-4 border rounded-lg">
                    <input
                      type="text"
                      placeholder="Company"
                      value={exp.company}
                      onChange={(e) => {
                        const newExp = [...resumeForm.experience];
                        newExp[idx].company = e.target.value;
                        setResumeForm({ ...resumeForm, experience: newExp });
                      }}
                      className="w-full p-2 border rounded mb-2"
                    />
                    <input
                      type="text"
                      placeholder="Position"
                      value={exp.position}
                      onChange={(e) => {
                        const newExp = [...resumeForm.experience];
                        newExp[idx].position = e.target.value;
                        setResumeForm({ ...resumeForm, experience: newExp });
                      }}
                      className="w-full p-2 border rounded mb-2"
                    />
                    <input
                      type="text"
                      placeholder="Duration (e.g., Jan 2020 - Present)"
                      value={exp.duration}
                      onChange={(e) => {
                        const newExp = [...resumeForm.experience];
                        newExp[idx].duration = e.target.value;
                        setResumeForm({ ...resumeForm, experience: newExp });
                      }}
                      className="w-full p-2 border rounded mb-2"
                    />
                    <textarea
                      placeholder="Description"
                      value={exp.description}
                      onChange={(e) => {
                        const newExp = [...resumeForm.experience];
                        newExp[idx].description = e.target.value;
                        setResumeForm({ ...resumeForm, experience: newExp });
                      }}
                      rows="3"
                      className="w-full p-2 border rounded mb-2"
                    />
                    <button
                      onClick={() =>
                        setResumeForm({
                          ...resumeForm,
                          experience: resumeForm.experience.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="text-red-500 hover:text-red-700"
                    >
                      <FaTrash className="inline mr-1" /> Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Education */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">Education</h3>
                  <button
                    onClick={addEducation}
                    className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
                  >
                    <FaPlus className="inline mr-2" /> Add Education
                  </button>
                </div>
                {resumeForm.education.map((edu, idx) => (
                  <div key={idx} className="mb-4 p-4 border rounded-lg">
                    <input
                      type="text"
                      placeholder="Institution"
                      value={edu.institution}
                      onChange={(e) => {
                        const newEdu = [...resumeForm.education];
                        newEdu[idx].institution = e.target.value;
                        setResumeForm({ ...resumeForm, education: newEdu });
                      }}
                      className="w-full p-2 border rounded mb-2"
                    />
                    <input
                      type="text"
                      placeholder="Degree"
                      value={edu.degree}
                      onChange={(e) => {
                        const newEdu = [...resumeForm.education];
                        newEdu[idx].degree = e.target.value;
                        setResumeForm({ ...resumeForm, education: newEdu });
                      }}
                      className="w-full p-2 border rounded mb-2"
                    />
                    <input
                      type="text"
                      placeholder="Year"
                      value={edu.year}
                      onChange={(e) => {
                        const newEdu = [...resumeForm.education];
                        newEdu[idx].year = e.target.value;
                        setResumeForm({ ...resumeForm, education: newEdu });
                      }}
                      className="w-full p-2 border rounded mb-2"
                    />
                    <button
                      onClick={() =>
                        setResumeForm({
                          ...resumeForm,
                          education: resumeForm.education.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="text-red-500 hover:text-red-700"
                    >
                      <FaTrash className="inline mr-1" /> Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Projects */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">Projects</h3>
                  <button
                    onClick={addProject}
                    className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
                  >
                    <FaPlus className="inline mr-2" /> Add Project
                  </button>
                </div>
                {resumeForm.projects.map((project, idx) => (
                  <div key={idx} className="mb-4 p-4 border rounded-lg">
                    <input
                      type="text"
                      placeholder="Project Title"
                      value={project.title}
                      onChange={(e) => {
                        const newProjects = [...resumeForm.projects];
                        newProjects[idx].title = e.target.value;
                        setResumeForm({ ...resumeForm, projects: newProjects });
                      }}
                      className="w-full p-2 border rounded mb-2"
                    />
                    <textarea
                      placeholder="Description"
                      value={project.description}
                      onChange={(e) => {
                        const newProjects = [...resumeForm.projects];
                        newProjects[idx].description = e.target.value;
                        setResumeForm({ ...resumeForm, projects: newProjects });
                      }}
                      rows="3"
                      className="w-full p-2 border rounded mb-2"
                    />
                    <input
                      type="text"
                      placeholder="Technologies Used"
                      value={project.technologies}
                      onChange={(e) => {
                        const newProjects = [...resumeForm.projects];
                        newProjects[idx].technologies = e.target.value;
                        setResumeForm({ ...resumeForm, projects: newProjects });
                      }}
                      className="w-full p-2 border rounded mb-2"
                    />
                    <button
                      onClick={() =>
                        setResumeForm({
                          ...resumeForm,
                          projects: resumeForm.projects.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="text-red-500 hover:text-red-700"
                    >
                      <FaTrash className="inline mr-1" /> Remove
                    </button>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={handleSaveResume}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 font-semibold"
                >
                  <FaSave /> Save Resume
                </button>
                {/* <button
                  onClick={() => setShowPreview(true)}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 font-semibold"
                >
                  <FaEye /> Preview
                </button> */}
              </div>
            </div>

            {/* Preview Section */}
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Live Preview</h2>
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-2 bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600"
                >
                  <FaDownload /> Download PDF
                </button>
              </div>

              {/* Resume Preview */}
              <div
                ref={resumeRef}
                className="bg-white border-2 p-8"
                style={{ minHeight: "800px" }}
              >
                {/* Header */}
                <div className="text-center mb-6 border-b-2 pb-4">
                  <h1 className="text-3xl font-bold mb-2">
                    {resumeForm.personalInfo.fullName || "Your Name"}
                  </h1>
                  <div className="text-gray-600 text-sm">
                    {resumeForm.personalInfo.email && (
                      <span>{resumeForm.personalInfo.email}</span>
                    )}
                    {resumeForm.personalInfo.phone && (
                      <span> | {resumeForm.personalInfo.phone}</span>
                    )}
                    {resumeForm.personalInfo.location && (
                      <span> | {resumeForm.personalInfo.location}</span>
                    )}
                  </div>
                </div>

                {/* Summary */}
                {resumeForm.summary && (
                  <div className="mb-6">
                    <h2 className="text-xl font-bold mb-2 text-purple-700">
                      PROFESSIONAL SUMMARY
                    </h2>
                    <p className="text-gray-700">{resumeForm.summary}</p>
                  </div>
                )}

                {/* Skills */}
                {resumeForm.skills.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-xl font-bold mb-2 text-purple-700">
                      SKILLS
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {resumeForm.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 bg-gray-200 rounded text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience */}
                {resumeForm.experience.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-xl font-bold mb-3 text-purple-700">
                      EXPERIENCE
                    </h2>
                    {resumeForm.experience.map((exp, idx) => (
                      <div key={idx} className="mb-4">
                        <div className="flex justify-between mb-1">
                          <h3 className="font-bold">{exp.position}</h3>
                          <span className="text-gray-600 text-sm">
                            {exp.duration}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-2">
                          {exp.company}
                        </p>
                        <p className="text-gray-700 text-sm">
                          {exp.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Education */}
                {resumeForm.education.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-xl font-bold mb-3 text-purple-700">
                      EDUCATION
                    </h2>
                    {resumeForm.education.map((edu, idx) => (
                      <div key={idx} className="mb-3">
                        <div className="flex justify-between">
                          <h3 className="font-bold">{edu.degree}</h3>
                          <span className="text-gray-600 text-sm">
                            {edu.year}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm">
                          {edu.institution}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Projects */}
                {resumeForm.projects.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-xl font-bold mb-3 text-purple-700">
                      PROJECTS
                    </h2>
                    {resumeForm.projects.map((project, idx) => (
                      <div key={idx} className="mb-3">
                        <h3 className="font-bold">{project.title}</h3>
                        <p className="text-gray-700 text-sm mb-1">
                          {project.description}
                        </p>
                        {project.technologies && (
                          <p className="text-gray-600 text-sm">
                            <span className="font-semibold">Technologies:</span>{" "}
                            {project.technologies}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResumeBuilder;
