import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { safeUrl } from "utils/safeUrl";

// Sidebar
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";

// Modals
import PersonalInfoModal from "components/Modals/PersonalInfoModal";
import AboutModal from "components/Modals/AboutModal";
import EducationModal from "components/Modals/EducationModal";
import ExperienceModal from "components/Modals/ExperienceModal";
import SkillModal from "components/Modals/SkillModal";
import LanguageModal from "components/Modals/LanguageModal";
import ProjectModal from "components/Modals/ProjectModal";
import ConfirmModal from "components/Modals/ConfirmModal";

// Services & Context
import profileService from "services/profileService";
import { useAuth } from "context/AuthContext";
import { formatPeriod } from "components/CVTemplates/cvPeriod";

export default function CandidateProfile() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({
    fullName: user?.fullName || user?.name || "",
    headline: "",
    phone: "",
    email: user?.email || "",
    avatarUrl: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    summary: "",
    educations: [],
    experiences: [],
    skills: [],
    languages: [],
    projects: [],
    jobSearchStatus: "ACTIVE_SEARCH"
  });

  // Modal Controllers
  const [showPersonalInfoModal, setShowPersonalInfoModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [showExperienceModal, setShowExperienceModal] = useState(false);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);

  const [editingItem, setEditingItem] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState({
    isOpen: false,
    type: null,
    id: null,
    title: ""
  });

  // Dynamic Profile Completion Calculation
  const calculateProfileCompletion = (p) => {
    if (!p) return 0;
    let score = 0;
    let basicScore = 0;
    if (p.fullName) basicScore += 5;
    if (p.email) basicScore += 5;
    if (p.phone) basicScore += 5;
    if (p.headline) basicScore += 5;
    if (p.address) basicScore += 5;
    score += Math.min(basicScore, 25);

    if (p.summary || p.bio) score += 15;
    if (Array.isArray(p.educations) && p.educations.length > 0) score += 20;
    if (Array.isArray(p.experiences) && p.experiences.length > 0) score += 20;
    if (Array.isArray(p.skills) && p.skills.length > 0) score += 10;
    if (Array.isArray(p.projects) && p.projects.length > 0) score += 10;

    return Math.min(score, 100);
  };

  // Fetch candidate profile from DB
  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const candidateData = await profileService.getCandidateProfile();

      if (candidateData) {
        setProfile({
          fullName: candidateData.fullName || user?.fullName || user?.name || "",
          avatarUrl: candidateData.avatarUrl || "",
          headline: candidateData.headline || "",
          phone: candidateData.phone || user?.phone || "",
          email: user?.email || candidateData.email || "",
          dateOfBirth: candidateData.dob || candidateData.dateOfBirth || "",
          gender: candidateData.gender || "",
          address: candidateData.address || "",
          summary: candidateData.summary || candidateData.bio || "",
          educations: Array.isArray(candidateData.educations) ? candidateData.educations : [],
          experiences: Array.isArray(candidateData.experiences) ? candidateData.experiences : [],
          skills: Array.isArray(candidateData.skills) ? candidateData.skills : [],
          languages: Array.isArray(candidateData.languages) ? candidateData.languages : [],
          projects: Array.isArray(candidateData.projects) ? candidateData.projects : [],
          jobSearchStatus: candidateData.jobSearchStatus || "ACTIVE_SEARCH"
        });
      }
    } catch (err) {
      console.warn("Could not fetch real profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [user]);

  // --- CRUD Handlers ---
  const handleSavePersonalInfo = async (formData, avatarFile) => {
    try {
      let formattedDob = formData.dob;
      if (formattedDob && formattedDob.includes("/")) {
        const parts = formattedDob.split("/");
        if (parts.length === 3) {
          formattedDob = `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
        }
      }

      await profileService.updateBasicProfile({
        fullName: formData.fullName,
        headline: formData.headline,
        phone: formData.phone || null,
        dob: formattedDob || null,
        gender: formData.gender || null, // "" (not chosen) is not a valid gender for the API
        address: formData.address || null
      });

      if (avatarFile) {
        await profileService.updateAvatar(avatarFile);
      }

      toast.success(t("update_profile_success", "Cập nhật thông tin cá nhân thành công!"));
      await fetchProfileData();
      setShowPersonalInfoModal(false);
    } catch (err) {
      console.error("Update personal info error:", err);
      toast.error(t("update_profile_error", "Cập nhật thông tin cá nhân thất bại!"));
    }
  };

  const handleSaveSummary = async (formData) => {
    try {
      const summaryText = typeof formData === "string" ? formData : (formData.bio || formData.summary || "");
      await profileService.updateBasicProfile({ summary: summaryText, bio: summaryText });
      toast.success(t("update_summary_success", "Cập nhật giới thiệu bản thân thành công!"));
      await fetchProfileData();
      setShowAboutModal(false);
    } catch (err) {
      console.error("Update summary error:", err);
      toast.error(t("update_summary_error", "Cập nhật giới thiệu thất bại!"));
    }
  };

  const handleSaveEducation = async (formData) => {
    try {
      if (editingItem && editingItem.id) {
        await profileService.updateEducation(editingItem.id, formData);
        toast.success(t("update_edu_success", "Đã cập nhật học vấn!"));
      } else {
        await profileService.addEducation(formData);
        toast.success(t("add_edu_success", "Đã thêm học vấn mới!"));
      }
      await fetchProfileData();
      setShowEducationModal(false);
      setEditingItem(null);
    } catch (err) {
      console.error("Save education error:", err);
      toast.error(t("save_edu_error", "Lưu thông tin học vấn thất bại!"));
    }
  };

  const handleSaveExperience = async (formData) => {
    try {
      if (editingItem && editingItem.id) {
        await profileService.updateExperience(editingItem.id, formData);
        toast.success(t("update_exp_success", "Đã cập nhật kinh nghiệm làm việc!"));
      } else {
        await profileService.addExperience(formData);
        toast.success(t("add_exp_success", "Đã thêm kinh nghiệm làm việc mới!"));
      }
      await fetchProfileData();
      setShowExperienceModal(false);
      setEditingItem(null);
    } catch (err) {
      console.error("Save experience error:", err);
      toast.error(t("save_exp_error", "Lưu kinh nghiệm thất bại!"));
    }
  };

  const handleSaveSkill = async (formData) => {
    try {
      if (formData.skillId) {
        await profileService.addCandidateSkill({
          skillId: formData.skillId,
          level: formData.level || "BEGINNER",
          yearsOfExperience: formData.yearsOfExperience
        });
      } else {
        await profileService.addSkill(formData);
      }
      toast.success(t("add_skill_success", "Đã thêm kỹ năng chuyên môn!"));
      await fetchProfileData();
      setShowSkillModal(false);
    } catch (err) {
      console.error("Save skill error:", err);
      toast.error(t("save_skill_error", "Lưu kỹ năng thất bại!"));
    }
  };

  const handleSaveLanguage = async (formData) => {
    // the modal edits the first language; keep the rest (e.g. ones imported from a CV)
    const languages = [formData, ...(profile.languages || []).slice(1)].filter(lang => lang.name);
    try {
      await profileService.updateBasicProfile({ languages });
      setProfile(prev => ({ ...prev, languages }));
      setShowLanguageModal(false);
      toast.success(t("update_lang_success", "Đã cập nhật ngoại ngữ!"));
    } catch (err) {
      console.error("Update languages error:", err);
      toast.error(t("update_lang_error", "Cập nhật ngoại ngữ thất bại!"));
    }
  };

  const handleSaveProject = async (formData) => {
    try {
      const payload = {
        projectName: formData.projectName || formData.name,
        role: formData.role || "",
        projectUrl: formData.projectUrl || formData.link || "",
        description: formData.description || formData.desc || "",
        startDate: formData.startDate || null,
        endDate: formData.endDate || null
      };

      if (editingItem && editingItem.id) {
        await profileService.updateProject(editingItem.id, payload);
        toast.success(t("update_project_success", "Đã cập nhật dự án!"));
      } else {
        await profileService.addProject(payload);
        toast.success(t("save_project_success", "Đã lưu dự án nổi bật!"));
      }
      await fetchProfileData();
      setShowProjectModal(false);
      setEditingItem(null);
    } catch (err) {
      console.error("Save project error:", err);
      toast.error(t("save_project_error", "Lưu dự án thất bại!"));
    }
  };

  const handleConfirmDelete = async () => {
    const { type, id } = confirmDelete;
    try {
      if (type === "education") {
        await profileService.deleteEducation(id);
        toast.success(t("delete_edu_success", "Đã xóa học vấn!"));
      } else if (type === "experience") {
        await profileService.deleteExperience(id);
        toast.success(t("delete_exp_success", "Đã xóa kinh nghiệm làm việc!"));
      } else if (type === "skill") {
        await profileService.deleteCandidateSkill(id);
        toast.success(t("delete_skill_success", "Đã xóa kỹ năng!"));
      } else if (type === "project") {
        await profileService.deleteProject(id);
        toast.success(t("delete_project_success", "Đã xóa dự án!"));
      }
      await fetchProfileData();
    } catch (err) {
      console.error("Delete error:", err);
      toast.error(t("delete_error", "Xóa thất bại!"));
    } finally {
      setConfirmDelete({ isOpen: false, type: null, id: null, title: "" });
    }
  };

  const initial = (profile.fullName || user?.fullName || "U").charAt(0).toUpperCase();
  const completionPercent = calculateProfileCompletion(profile);

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-20 font-sans">
      <ToastContainer position="top-right" autoClose={2000} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 3-COLUMN LAYOUT: LEFT SIDEBAR + CENTER PROFILE CARDS + RIGHT COMPLETION WIDGETS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* --- COLUMN 1: LEFT SIDEBAR (3 COLS) --- */}
          <div className="lg:col-span-3">
            <CandidateAccountSidebar />
          </div>

          {/* --- COLUMN 2: CENTER PROFILE CARDS (6 COLS) --- */}
          <div className="lg:col-span-6 space-y-5">
            
            {/* 1. THÔNG TIN CÁ NHÂN (HEADER CARD) */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs relative">
              <button
                type="button"
                onClick={() => setShowPersonalInfoModal(true)}
                className="absolute top-6 right-6 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
                title={t("edit_personal_info", "Chỉnh sửa thông tin cá nhân")}
              >
                <i className="far fa-edit text-sm"></i>
              </button>

              <div className="flex items-start gap-4">
                {/* Avatar */}
                <button
                  type="button"
                  onClick={() => setShowPersonalInfoModal(true)}
                  className="group relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-full bg-[#0f4c81] text-2xl font-black text-white shadow-md"
                  title={t("candidate_profile_001", "Chỉnh sửa thông tin cá nhân và ảnh đại diện")}
                >
                  {profile.avatarUrl ? (
                    <img src={profile.avatarUrl} alt={t("candidate_profile_002", "Ảnh đại diện")} className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center">{initial}</span>
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-white opacity-0 transition group-hover:opacity-100">
                    <i className="fas fa-camera text-sm" />
                  </span>
                </button>

                <div className="space-y-1.5 pr-8 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-black text-gray-900 leading-tight">
                      {profile.fullName || t("user_default", "Ứng viên")}
                    </h2>
                  </div>

                  <p className="text-xs font-bold text-gray-700">
                    {profile.headline || t("no_headline_yet", "Chưa cập nhật chức danh")}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-xs text-gray-500 pt-1.5">
                    <div className="flex items-center gap-1.5">
                      <i className="far fa-envelope text-gray-400 w-3 text-center"></i>
                      <span className="truncate">{profile.email || t("not_provided", "Chưa cập nhật")}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <i className="fas fa-phone-alt text-gray-400 w-3 text-center"></i>
                      <span>{profile.phone || t("not_provided", "Chưa cập nhật")}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <i className="far fa-calendar-alt text-gray-400 w-3 text-center"></i>
                      <span>
                        {profile.dateOfBirth
                          ? (() => {
                              const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(profile.dateOfBirth));
                              return m ? `${m[3]}/${m[2]}/${m[1]}` : profile.dateOfBirth;
                            })()
                          : t("not_provided", "Chưa cập nhật")}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <i className="far fa-user text-gray-400 w-3 text-center"></i>
                      <span>{profile.gender === "FEMALE" ? t("female", "Nữ") : profile.gender === "MALE" ? t("male", "Nam") : profile.gender === "UNKNOWN" ? t("personal_info_modal_020", "Khác") : t("not_provided", "Chưa cập nhật")}</span>
                    </div>
                    <div className="flex items-start gap-1.5 sm:col-span-2">
                      <i className="fas fa-map-marker-alt text-gray-400 w-3 text-center mt-0.5"></i>
                      <span className="leading-tight">{profile.address || t("not_provided", "Chưa cập nhật")}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. GIỚI THIỆU BẢN THÂN */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs relative">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
                <h3 className="text-sm font-extrabold text-gray-900">
                  {t("about_me_section", "Giới thiệu bản thân")}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAboutModal(true)}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
                  title={t("about_me_section", "Chỉnh sửa giới thiệu")}
                >
                  <i className="far fa-edit text-xs"></i>
                </button>
              </div>

              {profile.summary ? (
                <p className="text-xs text-gray-700 leading-relaxed text-justify whitespace-pre-line">
                  {profile.summary}
                </p>
              ) : (
                <p className="text-xs text-gray-400 italic py-1">
                  {t("no_summary_yet", "Chưa có giới thiệu bản thân. Hãy bổ sung để gây ấn tượng với nhà tuyển dụng.")}
                </p>
              )}
            </div>

            {/* 3. HỌC VẤN */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-gray-900">
                    {t("education_section", "Học vấn")}
                  </h3>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <i className="fas fa-arrow-up text-[8px]"></i> 20%
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setShowEducationModal(true);
                  }}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 w-7 h-7 rounded-lg flex items-center justify-center text-base font-bold transition-colors cursor-pointer"
                  title={t("add_education", "Thêm học vấn")}
                >
                  <i className="far fa-plus-square"></i>
                </button>
              </div>

              <div className="space-y-4">
                {(!profile.educations || profile.educations.length === 0) ? (
                  <p className="text-xs text-gray-400 italic py-1">
                    {t("no_education_yet", "Chưa có thông tin học vấn. Nhấn '+' để thêm.")}
                  </p>
                ) : (
                  profile.educations.map((edu, idx) => {
                    const schoolName = edu.school || edu.schoolName || "";
                    const majorName = edu.major || edu.fieldOfStudy || "";
                    const duration = edu.duration || (edu.startDate ? formatPeriod({ start: edu.startDate, end: edu.endDate, current: !edu.endDate }, t("present", "Hiện tại")) : "");
                    return (
                      <div key={edu.id || idx} className="space-y-1 pb-3 border-b border-gray-100 last:border-0 last:pb-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-black text-gray-900">
                              {schoolName}
                            </h4>
                            {majorName && (
                              <p className="text-xs text-gray-700 font-medium mt-0.5">
                                {majorName} {edu.gpa ? `(GPA: ${edu.gpa})` : ""}
                              </p>
                            )}
                            {duration && (
                              <p className="text-xs text-gray-500">
                                {duration}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItem(edu);
                                setShowEducationModal(true);
                              }}
                              className="text-emerald-600 hover:text-emerald-700 p-1 cursor-pointer"
                            >
                              <i className="far fa-edit text-xs"></i>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete({
                                isOpen: true,
                                type: "education",
                                id: edu.id,
                                title: schoolName
                              })}
                              className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                            >
                              <i className="far fa-trash-alt text-xs"></i>
                            </button>
                          </div>
                        </div>
                        {edu.description && (
                          <p className="text-xs text-gray-600 leading-relaxed text-justify pt-0.5">
                            {edu.description}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 4. KINH NGHIỆM LÀM VIỆC */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-gray-900">
                    {t("experience_section", "Kinh nghiệm làm việc")}
                  </h3>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <i className="fas fa-arrow-up text-[8px]"></i> 20%
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setShowExperienceModal(true);
                  }}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 w-7 h-7 rounded-lg flex items-center justify-center text-base font-bold transition-colors cursor-pointer"
                  title={t("add_experience", "Thêm kinh nghiệm")}
                >
                  <i className="far fa-plus-square"></i>
                </button>
              </div>

              <div className="space-y-4">
                {(!profile.experiences || profile.experiences.length === 0) ? (
                  <p className="text-xs text-gray-400 italic py-1">
                    {t("no_experience_yet", "Chưa có kinh nghiệm làm việc. Nhấn '+' để thêm.")}
                  </p>
                ) : (
                  profile.experiences.map((exp, idx) => {
                    const positionName = exp.position || exp.role || "";
                    const companyName = exp.companyName || exp.company || "";
                    const duration = exp.duration || (exp.startDate ? formatPeriod({ start: exp.startDate, end: exp.endDate, current: !exp.endDate }, t("present", "Hiện tại")) : "");
                    const desc = exp.description || exp.desc || "";
                    return (
                      <div key={exp.id || idx} className="space-y-1.5 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-black text-gray-900">
                              {positionName}
                            </h4>
                            <p className="text-xs text-gray-800 font-bold">
                              {companyName}
                            </p>
                            {duration && (
                              <p className="text-xs text-gray-500">
                                {duration}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItem(exp);
                                setShowExperienceModal(true);
                              }}
                              className="text-emerald-600 hover:text-emerald-700 p-1 cursor-pointer"
                            >
                              <i className="far fa-edit text-xs"></i>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete({
                                isOpen: true,
                                type: "experience",
                                id: exp.id,
                                title: t("candidate_profile_003", "{{v0}} tại {{v1}}", { v0: positionName, v1: companyName })
                              })}
                              className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                            >
                              <i className="far fa-trash-alt text-xs"></i>
                            </button>
                          </div>
                        </div>

                        {desc && (
                          <p className="text-xs text-gray-700 leading-relaxed text-justify pt-0.5">
                            {desc}
                          </p>
                        )}

                        {exp.achievement && (
                          <p className="text-xs text-gray-800 font-medium">
                            <span className="font-bold">{t("candidate_profile_004", "Thành tựu:")}</span> {exp.achievement}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* 5. KỸ NĂNG */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-gray-900">
                    {t("skills_section", "Kỹ năng")}
                  </h3>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <i className="fas fa-arrow-up text-[8px]"></i> 10%
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSkillModal(true)}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 w-7 h-7 rounded-lg flex items-center justify-center text-base font-bold transition-colors cursor-pointer"
                  title={t("add_skill", "Thêm kỹ năng")}
                >
                  <i className="far fa-plus-square"></i>
                </button>
              </div>

              {/* Blue Alert Bar */}
              <div className="bg-blue-50/80 border border-blue-100 rounded-xl px-3.5 py-2 text-xs text-blue-800 font-semibold flex items-center gap-2">
                <i className="far fa-edit text-blue-600"></i>
                <span>{t("skills_experience_banner", "Cập nhật nhanh các kỹ năng chuyên môn của bạn")}</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-900">{t("core_skills_group", "Kỹ năng chuyên môn")}</span>
                </div>

                {(!profile.skills || profile.skills.length === 0) ? (
                  <p className="text-xs text-gray-400 italic py-1">
                    {t("no_skills_yet", "Chưa có kỹ năng chuyên môn. Nhấn '+' để thêm.")}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.map((skill, idx) => {
                      const skillName = typeof skill === "string" ? skill : (skill.skillName || skill.name || "");
                      const skillId = typeof skill === "object" ? (skill.id || skill.skillId) : skill;
                      const level = typeof skill === "object" ? skill.level : "";
                      const years = typeof skill === "object" ? skill.yearsOfExperience : null;
                      const badgeDetail =
                        years !== null && years !== undefined
                          ? years === 0
                            ? t("candidate_profile_005", "< 1 năm")
                            : t("candidate_profile_006", "{{v0}} năm", { v0: years })
                          : level;
                      return (
                        <span 
                          key={skillId || idx} 
                          className="bg-gray-100 border border-gray-200 text-gray-900 font-bold text-xs px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-2xs"
                        >
                          <span>{skillName} {badgeDetail ? `(${badgeDetail})` : ""}</span>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete({
                              isOpen: true,
                              type: "skill",
                              id: skillId,
                              title: t("candidate_profile_007", "Kỹ năng {{v0}}", { v0: skillName })
                            })}
                            className="text-gray-400 hover:text-red-600 font-bold ml-1 cursor-pointer"
                          >
                            &times;
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* 6. NGOẠI NGỮ */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h3 className="text-sm font-extrabold text-gray-900">
                  {t("languages_section", "Ngoại ngữ")}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowLanguageModal(true)}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
                  title={t("add_language", "Chỉnh sửa ngoại ngữ")}
                >
                  <i className="far fa-edit text-xs"></i>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(!profile.languages || profile.languages.length === 0) ? (
                  <p className="text-xs text-gray-400 italic py-1">
                    {t("no_languages_yet", "Chưa có thông tin ngoại ngữ.")}
                  </p>
                ) : (
                  profile.languages.map((lang, idx) => (
                    <span key={idx} className="bg-gray-50 border border-gray-200 px-3 py-1 rounded-lg text-xs font-bold text-gray-800">
                      {lang.name || lang} {lang.level ? `(${lang.level})` : ""}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* 7. DỰ ÁN NỔI BẬT */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-gray-900">
                    {t("highlight_projects_section", "Dự án nổi bật")}
                  </h3>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                    <i className="fas fa-arrow-up text-[8px]"></i> 10%
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setShowProjectModal(true);
                  }}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 w-7 h-7 rounded-lg flex items-center justify-center text-base font-bold transition-colors cursor-pointer"
                  title={t("add_project", "Thêm dự án")}
                >
                  <i className="far fa-plus-square"></i>
                </button>
              </div>

              <div className="space-y-4">
                {(!profile.projects || profile.projects.length === 0) ? (
                  <p className="text-xs text-gray-400 italic py-1">
                    {t("no_projects_yet", "Chưa có dự án nổi bật. Nhấn '+' để thêm.")}
                  </p>
                ) : (
                  profile.projects.map((proj, idx) => {
                    const projName = proj.projectName || proj.name || "";
                    const projRole = proj.role || "";
                    const duration = proj.duration || (proj.startDate ? formatPeriod({ start: proj.startDate, end: proj.endDate, current: !proj.endDate }, t("present", "Hiện tại")) : "");
                    const desc = proj.description || proj.desc || "";
                    return (
                      <div key={proj.id || idx} className="space-y-1 pb-3 border-b border-gray-100 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-black text-gray-900">{projName}</h4>
                            {projRole && <span className="text-xs text-gray-500 font-medium">({projRole})</span>}
                          </div>
                          <div className="flex items-center gap-1">
                            <button 
                              type="button" 
                              onClick={() => {
                                setEditingItem(proj);
                                setShowProjectModal(true);
                              }}
                              className="text-emerald-600 hover:text-emerald-700 p-1 cursor-pointer"
                            >
                              <i className="far fa-edit text-xs"></i>
                            </button>
                            <button 
                              type="button" 
                              onClick={() => setConfirmDelete({
                                isOpen: true,
                                type: "project",
                                id: proj.id,
                                title: t("candidate_profile_008", "Dự án {{v0}}", { v0: projName })
                              })}
                              className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                            >
                              <i className="far fa-trash-alt text-xs"></i>
                            </button>
                          </div>
                        </div>
                        {duration && <p className="text-xs text-gray-500">{duration}</p>}
                        {desc && <p className="text-xs text-gray-700 leading-relaxed text-justify">{desc}</p>}
                        {proj.projectUrl && (
                          <a href={safeUrl(proj.projectUrl)} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-xs block mt-1">
                            <i className="fas fa-external-link-alt mr-1"></i> {proj.projectUrl}
                          </a>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>

          {/* --- COLUMN 3: RIGHT SIDEBAR WIDGETS (3 COLS) --- */}
          <div className="lg:col-span-3 space-y-5 sticky top-24">
            
            {/* WIDGET 1: ĐỘ HOÀN THIỆN HỒ SƠ */}
            <div className="bg-gradient-to-b from-emerald-50/70 to-white rounded-2xl border border-emerald-100 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-gray-900">
                  {t("profile_completion_title", "Độ hoàn thiện hồ sơ")}
                </h3>
                <span className="text-xl font-black text-emerald-700">
                  {completionPercent}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="relative w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-emerald-600 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${completionPercent}%` }}
                ></div>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed">
                {t("download_cv_prompt", "Tải về CV hoàn thiện của bạn và sử dụng ngay để ứng tuyển.")}
              </p>

              {/* Checklist Items */}
              <div className="space-y-2 text-xs pt-1 border-t border-emerald-100/80">
                {/* 1. Basic Info */}
                <div className="flex items-center justify-between font-semibold text-gray-700">
                  <div className="flex items-center gap-1.5">
                    {profile.fullName && profile.phone ? (
                      <i className="fas fa-check text-emerald-600"></i>
                    ) : (
                      <i className="far fa-plus-square text-emerald-600"></i>
                    )}
                    <span>{t("personal_info_item", "Thông tin cá nhân")}</span>
                  </div>
                  <span className={`font-bold flex items-center gap-0.5 ${profile.fullName && profile.phone ? "text-emerald-600" : "text-gray-400"}`}>
                    {profile.fullName && profile.phone ? t("completed_badge", "Đạt") : "+25%"}
                  </span>
                </div>

                {/* 2. Summary */}
                <div className="flex items-center justify-between font-semibold text-gray-700">
                  <div className="flex items-center gap-1.5">
                    {profile.summary ? (
                      <i className="fas fa-check text-emerald-600"></i>
                    ) : (
                      <i className="far fa-plus-square text-emerald-600"></i>
                    )}
                    <span>{t("about_me_section", "Giới thiệu bản thân")}</span>
                  </div>
                  <span className={`font-bold flex items-center gap-0.5 ${profile.summary ? "text-emerald-600" : "text-gray-400"}`}>
                    {profile.summary ? t("completed_badge", "Đạt") : "+15%"}
                  </span>
                </div>

                {/* 3. Education */}
                <div className="flex items-center justify-between font-semibold text-gray-700">
                  <div className="flex items-center gap-1.5">
                    {profile.educations?.length > 0 ? (
                      <i className="fas fa-check text-emerald-600"></i>
                    ) : (
                      <i className="far fa-plus-square text-emerald-600"></i>
                    )}
                    <span>{t("education_section", "Học vấn")}</span>
                  </div>
                  <span className={`font-bold flex items-center gap-0.5 ${profile.educations?.length > 0 ? "text-emerald-600" : "text-gray-400"}`}>
                    {profile.educations?.length > 0 ? t("completed_badge", "Đạt") : "+20%"}
                  </span>
                </div>

                {/* 4. Experience */}
                <div className="flex items-center justify-between font-semibold text-gray-700">
                  <div className="flex items-center gap-1.5">
                    {profile.experiences?.length > 0 ? (
                      <i className="fas fa-check text-emerald-600"></i>
                    ) : (
                      <i className="far fa-plus-square text-emerald-600"></i>
                    )}
                    <span>{t("experience_section", "Kinh nghiệm làm việc")}</span>
                  </div>
                  <span className={`font-bold flex items-center gap-0.5 ${profile.experiences?.length > 0 ? "text-emerald-600" : "text-gray-400"}`}>
                    {profile.experiences?.length > 0 ? t("completed_badge", "Đạt") : "+20%"}
                  </span>
                </div>

                {/* 5. Skills */}
                <div className="flex items-center justify-between font-semibold text-gray-700">
                  <div className="flex items-center gap-1.5">
                    {profile.skills?.length > 0 ? (
                      <i className="fas fa-check text-emerald-600"></i>
                    ) : (
                      <i className="far fa-plus-square text-emerald-600"></i>
                    )}
                    <span>{t("skills_section", "Kỹ năng")}</span>
                  </div>
                  <span className={`font-bold flex items-center gap-0.5 ${profile.skills?.length > 0 ? "text-emerald-600" : "text-gray-400"}`}>
                    {profile.skills?.length > 0 ? t("completed_badge", "Đạt") : "+10%"}
                  </span>
                </div>

                {/* 6. Projects */}
                <div className="flex items-center justify-between font-semibold text-gray-700">
                  <div className="flex items-center gap-1.5">
                    {profile.projects?.length > 0 ? (
                      <i className="fas fa-check text-emerald-600"></i>
                    ) : (
                      <i className="far fa-plus-square text-emerald-600"></i>
                    )}
                    <span>{t("highlight_projects_section", "Dự án nổi bật")}</span>
                  </div>
                  <span className={`font-bold flex items-center gap-0.5 ${profile.projects?.length > 0 ? "text-emerald-600" : "text-gray-400"}`}>
                    {profile.projects?.length > 0 ? t("completed_badge", "Đạt") : "+10%"}
                  </span>
                </div>
              </div>

              {/* Primary button: Xem và Tải CV */}
              <button
                type="button"
                onClick={() => navigate("/candidate/cv-templates", { state: { from: "/profile" } })}
                className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black text-xs py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t("view_and_download_cv_btn", "Xem và Tải CV")}</span>
              </button>
            </div>

            {/* WIDGET 2: CẬP NHẬT NHANH HỒ SƠ CỦA BẠN */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold text-gray-900">
                  {t("quick_update_profile", "Cập nhật nhanh hồ sơ của bạn")}
                </h3>
                <span className="bg-emerald-600 text-white text-xs font-black px-1.5 py-0.2 rounded uppercase">
                  {t("new_badge", "NEW")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <p className="text-xs text-gray-500 leading-relaxed">
                  {t("quick_update_desc", "Điền nhanh hồ sơ bằng CV của bạn chỉ với ít phút.")}
                </p>
                <div className="w-10 h-12 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-center text-amber-700 text-lg flex-shrink-0 shadow-2xs">
                  <i className="fas fa-file-invoice"></i>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/candidate/cv-management")}
                className="w-full bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-600 font-black text-xs py-2 rounded-xl transition-all cursor-pointer"
              >
                {t("auto_fill_profile_btn", "Điền hồ sơ tự động")}
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* --- ALL MODALS --- */}
      <PersonalInfoModal
        isOpen={showPersonalInfoModal}
        onClose={() => setShowPersonalInfoModal(false)}
        onSubmit={handleSavePersonalInfo}
        initialData={profile}
        currentAvatarUrl={profile.avatarUrl}
      />

      <AboutModal
        isOpen={showAboutModal}
        onClose={() => setShowAboutModal(false)}
        onSubmit={handleSaveSummary}
        initialData={{ bio: profile.summary }}
      />

      <EducationModal
        isOpen={showEducationModal}
        onClose={() => {
          setShowEducationModal(false);
          setEditingItem(null);
        }}
        onSubmit={handleSaveEducation}
        initialData={editingItem}
      />

      <ExperienceModal
        isOpen={showExperienceModal}
        onClose={() => {
          setShowExperienceModal(false);
          setEditingItem(null);
        }}
        onSubmit={handleSaveExperience}
        initialData={editingItem}
      />

      <SkillModal
        isOpen={showSkillModal}
        onClose={() => setShowSkillModal(false)}
        onSubmit={handleSaveSkill}
      />

      <LanguageModal
        isOpen={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        onSubmit={handleSaveLanguage}
        initialData={profile.languages?.[0]}
      />

      <ProjectModal
        isOpen={showProjectModal}
        onClose={() => {
          setShowProjectModal(false);
          setEditingItem(null);
        }}
        onSubmit={handleSaveProject}
        initialData={editingItem}
      />

      <ConfirmModal
        isOpen={confirmDelete.isOpen}
        title={t("candidate_profile_009", "Xác nhận xóa {{v0}}", { v0: confirmDelete.title })}
        message={t("candidate_profile_010", "Bạn có chắc chắn muốn xóa mục này khỏi hồ sơ không? Thao tác này không thể hoàn tác.")}
        confirmText={t("candidate_profile_011", "Xóa")}
        cancelText={t("candidate_profile_012", "Hủy")}
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmDelete({ isOpen: false, type: null, id: null, title: "" })}
      />

    </div>
  );
}
