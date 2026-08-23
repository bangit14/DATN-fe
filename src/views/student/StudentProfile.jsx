import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";

// UI Components
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";
import AboutCard from "components/Profile/AboutCard";
import CVCard from "components/Profile/CVCard";
import SkillsCard from "components/Profile/SkillsCard";
import ExperienceCard from "components/Profile/ExperienceCard";
import EducationCard from "components/Profile/EducationCard";

// Modals
import EducationModal from "components/Modals/EducationModal";
import ExperienceModal from "components/Modals/ExperienceModal";
import SkillModal from "components/Modals/SkillModal";
import AboutModal from "components/Modals/AboutModal";
import ConfirmModal from "components/Modals/ConfirmModal";
import AvatarUploadModal from "components/Modals/AvatarUploadModal";

// Services
import profileService from "services/profileService";
import authService from "services/authService";
import cvService from "services/cvService";

export default function StudentProfile() {
  const { t } = useTranslation();
  
  const [showCVPreview, setShowCVPreview] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  
  // State Data
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // State Modal Form
  const [modalType, setModalType] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: null, 
    id: null
  });

  const fetchProfile = async () => {
    try {
      const [studentData, educations, experiences, skills, cvList] = await Promise.all([
        profileService.getStudentProfile(),
        profileService.getAllEducations().catch(() => []),
        profileService.getAllExperiences().catch(() => []),
        profileService.getAllSkills().catch(() => []),
        cvService.getMyCVs().catch(() => [])
      ]);

      let displayCv = cvList.find(cv => cv.default === true);

      if (!displayCv && cvList.length > 0) {
        displayCv = [...cvList].sort((a, b) => b.id - a.id)[0];
      }

      const cvUrl = displayCv ? displayCv.cvUrl : null;

      setProfile({
        ...studentData,
        educations,
        experiences,
        skills,
        cvUrl: cvUrl
      });
    } catch (error) {
      console.error(error);
      toast.error("Không thể tải thông tin hồ sơ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  // Handlers
  const openModal = (type, item = null) => {
    setModalType(type);
    setEditingItem(item);
  };

  const closeModal = () => {
    setModalType(null);
    setEditingItem(null);
  };

  const handleAboutSubmit = async (formData) => {
    try {
      await profileService.updateBasicProfile(formData);
      toast.success("Cập nhật thông tin thành công!");
      closeModal(); 
      fetchProfile();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEducationSubmit = async (formData) => {
    try {
      if(editingItem) await profileService.updateEducation(editingItem.id, formData);
      else await profileService.addEducation(formData);
      
      toast.success(editingItem ? "Cập nhật học vấn thành công!" : "Thêm học vấn thành công!");
      closeModal(); 
      fetchProfile();
    } catch (error) {
      console.error(error);
    }
  };

  const handleExperienceSubmit = async (formData) => {
    try {
      if(editingItem) await profileService.updateExperience(editingItem.id, formData);
      else await profileService.addExperience(formData);

      toast.success(editingItem ? "Cập nhật kinh nghiệm thành công!" : "Thêm kinh nghiệm thành công!");
      closeModal(); 
      fetchProfile();
    } catch (error) {
      console.error(error);
    }
  };

  const handleSkillSubmit = async (formData) => {
    try {
      await profileService.addSkill(formData);
      toast.success("Thêm kỹ năng thành công!");
      closeModal(); 
      fetchProfile();
    } catch (error) {
      console.error(error);
    }
  };

  const handleAvatarUpload = async (file) => {
    try {
      await profileService.updateAvatar(file);
      toast.success("Cập nhật ảnh đại diện thành công!");
      fetchProfile();
    } catch (error) {
      console.error(error);
      toast.error("Không thể cập nhật ảnh đại diện");
      throw error;
    }
  };

  const requestDelete = (type, id) => {
    setConfirmModal({ isOpen: true, type, id });
  };

  const confirmDelete = async () => {
    const { type, id } = confirmModal;
    try {
      if (type === 'education') await profileService.deleteEducation(id);
      if (type === 'experience') await profileService.deleteExperience(id);
      if (type === 'skill') await profileService.deleteSkill(id);

      toast.success("Xóa thành công!");
      fetchProfile();
    } catch (error) {
      console.error(error);
    } finally {
      setConfirmModal({ isOpen: false, type: null, id: null });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-16 flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <i className="fas fa-circle-notch fa-spin text-4xl text-emerald-600 mb-3"></i>
          <p className="text-xs font-semibold text-gray-500">Đang tải hồ sơ ứng viên...</p>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  // Calculate profile completion %
  let score = 30;
  if (profile.fullName && profile.phone) score += 20;
  if (profile.cvUrl) score += 20;
  if (profile.skills?.length > 0) score += 15;
  if (profile.experiences?.length > 0) score += 15;
  const completionScore = Math.min(score, 100);

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Grid: Sidebar Left + Dashboard Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3">
            <CandidateAccountSidebar />
          </div>

          {/* Right Main Content */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6">
            
            {/* Header Profile Hero Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                
                <div className="flex items-center gap-4">
                  <div className="relative group">
                    <div className="w-20 h-20 rounded-2xl bg-emerald-600 text-white font-bold text-2xl flex items-center justify-center shadow-md overflow-hidden flex-shrink-0">
                      {profile.avatarUrl ? (
                        <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <span>{profile.fullName?.charAt(0) || "U"}</span>
                      )}
                    </div>
                    <button
                      onClick={() => setShowAvatarModal(true)}
                      className="absolute -bottom-2 -right-2 bg-gray-900 hover:bg-emerald-600 text-white w-7 h-7 rounded-full flex items-center justify-center text-xs shadow transition-colors"
                      title="Đổi ảnh đại diện"
                    >
                      <i className="fas fa-camera"></i>
                    </button>
                  </div>

                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 leading-tight">
                      {profile.fullName || "Sinh viên IT"}
                    </h1>
                    <p className="text-xs font-semibold text-emerald-600 mt-0.5">
                      {profile.headline || "Fresher / Thực tập sinh IT"}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-gray-400 mt-2">
                      <span className="flex items-center gap-1">
                        <i className="fas fa-phone-alt text-[10px]"></i>
                        {profile.phone || "Chưa cập nhật SĐT"}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <i className="fas fa-map-marker-alt text-[10px]"></i>
                        {profile.address || "Hà Nội"}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => openModal("about", profile)}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 flex-shrink-0"
                >
                  <i className="fas fa-pen text-[10px]"></i>
                  <span>Cập nhật hồ sơ</span>
                </button>

              </div>
            </div>

            {/* 3 Activity Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link to="/student/my-applications" className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:border-emerald-500 hover:shadow-md transition-all group">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500">Việc làm đã ứng tuyển</span>
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">
                    <i className="fas fa-paper-plane"></i>
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-gray-900">4</div>
                <span className="text-[10px] text-gray-400 mt-1 block">Trong 30 ngày qua</span>
              </Link>

              <Link to="/student/my-applications?tab=saved" className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:border-emerald-500 hover:shadow-md transition-all group">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500">Việc làm đã lưu</span>
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">
                    <i className="fas fa-bookmark"></i>
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-gray-900">8</div>
                <span className="text-[10px] text-gray-400 mt-1 block">Đang quan tâm</span>
              </Link>

              <Link to="/student/job-invitations" className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:border-emerald-500 hover:shadow-md transition-all group">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500">Lời mời công việc</span>
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs group-hover:scale-110 transition-transform">
                    <i className="fas fa-envelope-open-text"></i>
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-emerald-600">2</div>
                <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">Có lời mời mới!</span>
              </Link>
            </div>

            {/* Profile Completion Progress Card */}
            <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-2xl p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h3 className="text-base font-bold">Mức độ hoàn thiện hồ sơ: {completionScore}%</h3>
                  <span className="text-xs bg-emerald-500/30 px-2 py-0.5 rounded-full border border-emerald-400/30">
                    {completionScore >= 80 ? "Rất Tốt" : "Cần hoàn thiện"}
                  </span>
                </div>
                <p className="text-xs text-emerald-200 max-w-lg">
                  Hồ sơ đầy đủ thông tin học vấn, kinh nghiệm và kỹ năng giúp bạn tăng <span className="font-bold text-white">gấp 3 lần</span> cơ hội nhận lời mời phỏng vấn từ các nhà tuyển dụng IT.
                </p>
                <div className="w-full bg-black/30 rounded-full h-2 mt-3 overflow-hidden">
                  <div className="bg-emerald-400 h-2 rounded-full transition-all duration-500" style={{ width: `${completionScore}%` }}></div>
                </div>
              </div>

              <Link
                to="/student/cv-templates"
                className="bg-white hover:bg-gray-100 text-emerald-900 font-bold text-xs px-5 py-3 rounded-xl shadow transition-all flex-shrink-0 flex items-center gap-2"
              >
                <i className="fas fa-magic text-emerald-600"></i>
                <span>Tạo CV Online chuẩn IT</span>
              </Link>
            </div>

            {/* Attached CV Card */}
            <CVCard 
              profile={profile} 
              onUploadSuccess={fetchProfile} 
              onPreview={() => setShowCVPreview(true)} 
            />

            {/* Technical Skills Card */}
            <SkillsCard 
              skills={profile.skills || []}
              onAdd={() => openModal('skill')}
              onDelete={(id) => requestDelete('skill', id)}
            />

            {/* Experience Card */}
            <ExperienceCard 
              experiences={profile.experiences || []}
              onAdd={() => openModal('experience')}
              onEdit={(item) => openModal('experience', item)}
              onDelete={(id) => requestDelete('experience', id)}
            />

            {/* Education Card */}
            <EducationCard 
              educations={profile.educations || []}
              onAdd={() => openModal('education')}
              onEdit={(item) => openModal('education', item)}
              onDelete={(id) => requestDelete('education', id)}
            />

          </main>

        </div>
      </div>

      {/* --- MODALS --- */}
      <EducationModal 
        isOpen={modalType === 'education'} 
        onClose={closeModal} 
        onSubmit={handleEducationSubmit} 
        initialData={editingItem} 
      />
      
      <ExperienceModal 
        isOpen={modalType === 'experience'} 
        onClose={closeModal} 
        onSubmit={handleExperienceSubmit} 
        initialData={editingItem} 
      />
      
      <SkillModal 
        isOpen={modalType === 'skill'} 
        onClose={closeModal} 
        onSubmit={handleSkillSubmit} 
      />
      
      <AboutModal 
        isOpen={modalType === 'about'} 
        onClose={closeModal} 
        onSubmit={handleAboutSubmit} 
        initialData={editingItem} 
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={confirmDelete}
        title="Xác nhận xóa"
        message="Bạn có chắc chắn muốn xóa mục này khỏi hồ sơ không?"
        isDanger={true}
      />

      <AvatarUploadModal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        onUploadSuccess={handleAvatarUpload}
        currentAvatarUrl={profile?.avatarUrl}
      />

      {/* CV Preview Modal */}
      {showCVPreview && profile?.cvUrl && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]"
            onClick={() => setShowCVPreview(false)}
          ></div>
          <div 
            className="relative w-full max-w-4xl bg-white shadow-2xl rounded-2xl overflow-hidden z-[9999] flex flex-col" 
            style={{ height: '85vh' }}
          >
            <div className="flex-none flex items-center justify-between px-6 py-4 border-b bg-gray-50">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <i className="fas fa-file-pdf text-red-500"></i>
                Xem trước CV
              </h3>
              <button
                className="text-gray-400 hover:text-gray-600 text-xl font-bold outline-none"
                onClick={() => setShowCVPreview(false)}
              >
                &times;
              </button>
            </div>
            <div className="flex-1 w-full overflow-auto">
              <iframe
                src={`${profile.cvUrl}#view=FitH&toolbar=0&navpanes=0&scrollbar=1`}
                title="CV Preview"
                className="w-full border-none h-full min-h-[600px]"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}