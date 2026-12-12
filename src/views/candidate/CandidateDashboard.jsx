import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";
import JobSearchStatusDropdown from "components/common/JobSearchStatusDropdown";
import profileService from "services/profileService";
import cvService from "services/cvService";
import applyingService from "services/applyingService";
import { useAuth } from "context/AuthContext";

export default function CandidateDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [candidateProfile, setCandidateProfile] = useState(null);
  const [defaultCv, setDefaultCv] = useState(null);
  const [currentStatus, setCurrentStatus] = useState("ACTIVE_SEARCH");
  const [stats, setStats] = useState({
    appliedJobsCount: 0,
    savedJobsCount: 0,
    jobInvitationsCount: 0,
    viewCount: 0,
  });

  const calculateProfileCompletion = (p) => {
    if (!p) return 0;
    let score = 0;
    // 1. Basic Info (fullName, phone, email, address, dob, headline, avatarUrl)
    let basicScore = 0;
    if (p.fullName) basicScore += 5;
    if (p.email) basicScore += 5;
    if (p.phone) basicScore += 5;
    if (p.headline) basicScore += 5;
    if (p.address) basicScore += 5;
    if (p.dob || p.dateOfBirth) basicScore += 5;
    if (p.avatarUrl) basicScore += 5;
    score += Math.min(basicScore, 25);

    // 2. Summary / Bio
    if (p.summary || p.bio) score += 15;

    // 3. Educations
    if (Array.isArray(p.educations) && p.educations.length > 0) score += 20;

    // 4. Experiences
    if (Array.isArray(p.experiences) && p.experiences.length > 0) score += 20;

    // 5. Skills
    if (Array.isArray(p.skills) && p.skills.length > 0) score += 10;

    // 6. Projects
    if (Array.isArray(p.projects) && p.projects.length > 0) score += 10;

    return Math.min(score, 100);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profile, cvList, applications] = await Promise.all([
          profileService.getCandidateProfile().catch(() => null),
          cvService.getMyCVs().catch(() => []),
          applyingService.getMyApplications().catch(() => [])
        ]);

        if (profile) {
          setCandidateProfile(profile);
          if (profile.jobSearchStatus) {
            setCurrentStatus(profile.jobSearchStatus);
          }
        }

        if (Array.isArray(cvList) && cvList.length > 0) {
          const def = cvList.find(c => c.default === true || c.isDefault === true) || cvList[0];
          setDefaultCv(def);
        }

        let savedCount = 0;
        try {
          const localSaved = JSON.parse(localStorage.getItem("saved_jobs") || "[]");
          savedCount = Array.isArray(localSaved) ? localSaved.length : 0;
        } catch (e) {
          savedCount = 0;
        }

        const appCount = Array.isArray(applications) ? applications.length : (applications?.data?.length || 0);

        setStats({
          appliedJobsCount: appCount,
          savedJobsCount: savedCount,
          jobInvitationsCount: 0,
          viewCount: profile?.viewCount || (profile?.publicProfile ? 12 : 0)
        });
      } catch (err) {
        console.warn("Error fetching dashboard data:", err);
      }
    };

    fetchData();
  }, [user]);

  const handleStatusChange = async (newStatus) => {
    setCurrentStatus(newStatus);
    try {
      const isPublic = newStatus !== "NOT_LOOKING";
      await profileService.updateBasicProfile({
        jobSearchStatus: newStatus,
        openToWork: newStatus === "ACTIVE_SEARCH" || newStatus === "OPEN_TO_OFFERS"
      });
      await profileService.updateVisibility(isPublic);
    } catch (err) {
      console.warn("Failed to persist status change to backend:", err);
    }
  };

  const fullName = candidateProfile?.fullName || user?.fullName || user?.name || user?.email?.split("@")[0] || t("user_default", "Ứng viên");
  const headline = candidateProfile?.headline || t("no_headline_yet", "Chưa cập nhật chức danh");
  const email = user?.email || candidateProfile?.email || "";
  const initial = fullName.charAt(0).toUpperCase();

  const completionPercent = calculateProfileCompletion(candidateProfile);
  // SVG gauge has strokeDasharray="125.6", offset from 125.6 (0%) to 0 (100%)
  const gaugeOffset = Math.max(0, 125.6 - (125.6 * completionPercent) / 100);

  const cvFileName = defaultCv?.cvName || defaultCv?.name || null;
  const cvLastUpdated = defaultCv?.updatedAt || defaultCv?.createdAt
    ? new Date(defaultCv.updatedAt || defaultCv.createdAt).toLocaleDateString("vi-VN")
    : null;

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-20 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3">
            <CandidateAccountSidebar />
          </div>

          {/* Right Main Content */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6">
            
            {/* 1. TOP PROFILE HEADER CARD */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-7 shadow-xs relative">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                
                {/* Left: Avatar + Info */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#0f4c81] text-white text-2xl font-black flex items-center justify-center flex-shrink-0 shadow-md">
                    {candidateProfile?.avatarUrl ? (
                      <img src={candidateProfile.avatarUrl} alt="Avatar" className="w-full h-full object-cover rounded-full" />
                    ) : initial}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-lg sm:text-xl font-black text-gray-900 leading-tight">
                        {fullName}
                      </h1>

                      {/* Status Dropdown */}
                      <JobSearchStatusDropdown
                        currentStatusId={currentStatus}
                        onStatusChange={(newStatus) => setCurrentStatus(newStatus)}
                      />
                    </div>

                    <div className="space-y-0.5 text-xs text-gray-500">
                      <p className="flex items-center gap-2 text-gray-700 font-semibold">
                        <i className="fas fa-briefcase text-gray-400 text-xs w-3.5"></i>
                        <span>{headline}</span>
                      </p>
                      <p className="flex items-center gap-2 text-gray-500">
                        <i className="fas fa-envelope text-gray-400 text-xs w-3.5"></i>
                        <span>{email}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Action: Cập nhật hồ sơ > */}
                <Link
                  to="/profile"
                  className="text-blue-600 hover:text-blue-800 text-xs font-bold flex items-center gap-1 self-start sm:self-center transition-colors cursor-pointer"
                >
                  <span>{t("update_profile_link", "Cập nhật hồ sơ")}</span>
                  <i className="fas fa-chevron-right text-[10px]"></i>
                </Link>

              </div>
            </div>

            {/* 2. GREEN BANNER: Nhà tuyển dụng xem CV */}
            <div className="bg-white rounded-2xl border border-emerald-500/80 p-5 shadow-xs flex items-center gap-4">
              <div className="bg-emerald-50 text-emerald-800 px-4 py-3 rounded-xl text-center border border-emerald-100 flex-shrink-0">
                <span className="block text-xl font-black leading-none">{stats.viewCount}</span>
                <span className="text-xs text-emerald-700 font-semibold mt-0.5 block">{t("views_count_unit", "lượt xem")}</span>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-gray-900">
                    {t("employer_views_cv", "Nhà tuyển dụng xem CV")}
                  </h3>
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-2 py-0.2 rounded-full uppercase">
                    {t("new_badge", "Mới")}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  {t("employer_views_cv_desc", "CV ẩn danh của bạn được các nhà tuyển dụng xem khi tìm kiếm ứng viên.")}
                </p>
              </div>
            </div>

            {/* 3. CARD 1: HỒ SƠ ĐÍNH KÈM CỦA BẠN */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-gray-900">
                {t("your_attached_cv", "Hồ sơ đính kèm của bạn")}
              </h2>

              <div className="bg-gray-50/80 rounded-2xl border border-gray-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-14 bg-red-100 text-red-600 rounded-xl flex items-center justify-center text-2xl shadow-2xs flex-shrink-0">
                    <i className="fas fa-file-pdf"></i>
                  </div>
                  <div>
                    {cvFileName ? (
                      <>
                        <h4 className="text-xs font-bold text-gray-900 hover:text-blue-600 cursor-pointer">
                          {cvFileName}
                        </h4>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {t("last_updated_date", "Cập nhật lần cuối: {{date}}", { date: cvLastUpdated || t("recently", "Gần đây") })}
                        </p>
                      </>
                    ) : (
                      <>
                        <h4 className="text-xs font-bold text-gray-700">
                          {t("no_cv_uploaded_title", "Chưa có bản CV nào được tải lên")}
                        </h4>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {t("no_cv_uploaded_desc", "Tải lên CV PDF để nhà tuyển dụng có thể tiếp cận bạn.")}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <Link
                  to="/candidate/cv-management"
                  className="text-blue-600 hover:text-blue-800 text-xs font-bold flex items-center gap-1 self-start sm:self-center transition-colors cursor-pointer"
                >
                  <span>{cvFileName ? t("manage_cv_link", "Quản lý CV") : t("upload_now_link", "Tải lên ngay")}</span>
                  <i className="fas fa-chevron-right text-[10px]"></i>
                </Link>
              </div>
            </div>

            {/* 4. CARD 2: HỒ SƠ VIECHUB */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-gray-900">
                {t("it_job_profile_tab", "Hồ sơ ViecHub")}
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                
                {/* Left: Gauge + Message */}
                <div className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-4">
                  {/* Half Circle Gauge */}
                  <div className="relative w-28 h-20 flex-shrink-0 flex items-end justify-center">
                    <svg viewBox="0 0 100 55" className="w-28 h-16 overflow-visible">
                      <path
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        stroke="#f3f4f6"
                        strokeWidth="10"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        stroke="#dc2626"
                        strokeWidth="10"
                        strokeDasharray="125.6"
                        strokeDashoffset={gaugeOffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute bottom-1 text-center">
                      <span className="text-sm font-black text-gray-900 block leading-none">{completionPercent}%</span>
                      <span className="text-xs text-gray-400 font-semibold block">{t("profile_completed_pct", "{{percent}}% hoàn thành", { percent: completionPercent })}</span>
                    </div>
                  </div>

                  {/* Text + Link */}
                  <div className="space-y-1 text-center sm:text-left">
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {t("profile_ready_message", "Hồ sơ của bạn đã sẵn sàng để tạo CV. Tiếp tục hoàn thiện hồ sơ để CV của bạn thêm thu hút.")}
                    </p>
                    <Link
                      to="/profile"
                      className="text-blue-600 hover:text-blue-800 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>{t("go_to_profile_link", "Đến trang hồ sơ")}</span>
                      <i className="fas fa-chevron-right text-[10px]"></i>
                    </Link>
                  </div>
                </div>

                {/* Right: Template Mini Previews + Discover Button */}
                <div className="lg:col-span-5 flex items-center justify-center sm:justify-end gap-2.5">
                  {/* Mini Template 1 */}
                  <div 
                    onClick={() => navigate("/candidate/cv-templates")}
                    className="w-16 h-22 bg-white border border-gray-200 rounded-lg p-1.5 shadow-2xs hover:shadow-md transition-all cursor-pointer overflow-hidden space-y-1"
                  >
                    <div className="h-1.5 w-8 bg-emerald-600 rounded-xs"></div>
                    <div className="h-1 w-full bg-gray-200 rounded-xs"></div>
                    <div className="h-1 w-4/5 bg-gray-200 rounded-xs"></div>
                    <div className="h-2 w-full bg-gray-100 rounded-xs mt-1"></div>
                    <div className="h-3 w-full bg-gray-100 rounded-xs"></div>
                  </div>

                  {/* Mini Template 2 */}
                  <div 
                    onClick={() => navigate("/candidate/cv-templates")}
                    className="w-16 h-22 bg-white border border-gray-200 rounded-lg p-1.5 shadow-2xs hover:shadow-md transition-all cursor-pointer overflow-hidden space-y-1"
                  >
                    <div className="h-2 w-full bg-[#1e293b] rounded-xs"></div>
                    <div className="h-1 w-full bg-gray-200 rounded-xs"></div>
                    <div className="h-1 w-3/4 bg-gray-200 rounded-xs"></div>
                    <div className="h-3 w-full bg-gray-100 rounded-xs mt-1"></div>
                  </div>

                  {/* Discover Templates Card */}
                  <Link
                    to="/candidate/cv-templates"
                    className="w-20 h-22 bg-white border border-dashed border-emerald-300 hover:border-emerald-500 rounded-lg p-2 flex flex-col items-center justify-center text-center group transition-all cursor-pointer shadow-2xs hover:bg-red-50/50"
                  >
                    <i className="fas fa-arrow-circle-right text-emerald-600 text-sm group-hover:scale-110 transition-transform mb-1"></i>
                    <span className="text-xs font-bold text-emerald-700 leading-tight">
                      {t("explore_cv_templates", "Khám phá mẫu CV")}
                    </span>
                  </Link>
                </div>

              </div>
            </div>

            {/* 5. CARD 3: HOẠT ĐỘNG CỦA BẠN */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-gray-900">
                {t("your_activities", "Hoạt động của bạn")}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* 1. Việc làm đã ứng tuyển */}
                <Link
                  to="/candidate/my-applications"
                  className="bg-blue-50/60 hover:bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-center justify-between transition-all group cursor-pointer"
                >
                  <div>
                    <span className="text-xs font-semibold text-gray-600 block">{t("applied_jobs_stat", "Việc làm đã ứng tuyển")}</span>
                    <span className="text-2xl font-black text-blue-600 mt-1 block leading-none">
                      {stats.appliedJobsCount}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-lg group-hover:scale-105 transition-transform">
                    <i className="fas fa-paper-plane"></i>
                  </div>
                </Link>

                {/* 2. Việc làm đã lưu */}
                <Link
                  to="/candidate/my-applications"
                  className="bg-emerald-50/60 hover:bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center justify-between transition-all group cursor-pointer"
                >
                  <div>
                    <span className="text-xs font-semibold text-gray-600 block">{t("saved_jobs_stat", "Việc làm đã lưu")}</span>
                    <span className="text-2xl font-black text-emerald-700 mt-1 block leading-none">
                      {stats.savedJobsCount}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-lg group-hover:scale-105 transition-transform">
                    <i className="fas fa-heart"></i>
                  </div>
                </Link>

                {/* 3. Lời mời công việc */}
                <Link
                  to="/candidate/job-invitations"
                  className="bg-emerald-50/60 hover:bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center justify-between transition-all group cursor-pointer"
                >
                  <div>
                    <span className="text-xs font-semibold text-gray-600 block">{t("job_invitations_stat", "Lời mời công việc")}</span>
                    <span className="text-2xl font-black text-emerald-600 mt-1 block leading-none">
                      {stats.jobInvitationsCount}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-lg group-hover:scale-105 transition-transform">
                    <i className="fas fa-envelope-open-text"></i>
                  </div>
                </Link>

              </div>
            </div>

          </main>

        </div>
      </div>
    </div>
  );
}
