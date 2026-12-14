import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import jobService from "services/jobService";
import profileService from "services/profileService";
import ApplyModal from "components/Modals/ApplyModal";
import { useAuth } from "context/AuthContext";
import moment from "moment";

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    async function fetchJobData() {
      try {
        setLoading(true);
        const jobData = await jobService.getJobDetail(id);

        if (jobData?.companyId && !jobData.company) {
          try {
            const company = await profileService.getCompanyById(jobData.companyId);
            jobData.company = company;
          } catch (err) {
            console.warn("Company fetch failed");
          }
        }
        setJob(jobData);
      } catch (error) {
        toast.error(t("job_detail_001", "Không tìm thấy bài đăng tuyển dụng"));
        navigate("/jobs");
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchJobData();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-16 flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <i className="fas fa-circle-notch fa-spin text-4xl text-emerald-600 mb-3"></i>
          <p className="text-xs font-semibold text-gray-500">{t("job_detail_002", "Đang tải thông tin chi tiết công việc...")}</p>
        </div>
      </div>
    );
  }

  if (!job) return null;

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-20">
      
      {/* Top Banner / Header Card */}
      <div className="bg-white border-b border-gray-200 shadow-sm py-8 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            
            {/* Left: Logo & Job Titles */}
            <div className="flex items-start gap-4">
              <div className="w-20 h-20 rounded-2xl bg-gray-50 border border-gray-100 p-2.5 flex items-center justify-center flex-shrink-0 shadow-sm">
                {job.company?.logoUrl ? (
                  <img src={job.company.logoUrl} alt="logo" className="w-full h-full object-contain rounded-xl" />
                ) : (
                  <i className="fas fa-building text-3xl text-emerald-600" />
                )}
              </div>
              
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                    {job.workMode || "On-site"}
                  </span>
                  <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                    {job.position || t("job_detail_003", "Nhân viên")}
                  </span>
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-100">
                    <i className="fas fa-dollar-sign mr-1"></i>
                    {job.salary || job.stipend || t("job_detail_004", "Thỏa thuận")}
                  </span>
                </div>
                
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">
                  {job.title}
                </h1>

                <p className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                  <Link to={`/companies`} className="hover:text-emerald-600 transition-colors">
                    {job.company?.name || t("job_detail_005", "Doanh nghiệp")}
                  </Link>
                  <span className="text-gray-300">•</span>
                  <span className="text-xs text-gray-400 font-normal flex items-center gap-1">
                    <i className="fas fa-map-marker-alt text-emerald-500"></i>
                    {job.location || t("job_detail_006", "Hà Nội")}
                  </span>
                </p>
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                type="button"
                onClick={() => setIsSaved(!isSaved)}
                className={`p-3 rounded-xl border transition-all flex items-center justify-center ${
                  isSaved
                    ? "bg-red-50 border-red-200 text-red-500"
                    : "bg-white border-gray-200 text-gray-400 hover:text-red-500 hover:bg-gray-50"
                }`}
                title={t("job_detail_007", "Lưu tin tuyển dụng")}
              >
                <i className={`${isSaved ? "fas" : "far"} fa-heart text-base`}></i>
              </button>

              <button
                onClick={() => setShowApplyModal(true)}
                className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm px-8 py-3.5 rounded-xl shadow-md hover:shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
              >
                <i className="fas fa-paper-plane text-xs"></i>
                <span>{t("job_detail_008", "Ứng tuyển ngay")}</span>
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* Main Content Details Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Left Column */}
          <main className="lg:col-span-8 space-y-6">
            
            {/* Job Description Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
                  <i className="fas fa-file-alt text-emerald-600"></i>
                  {job.jdText ? t("job_detail_009", "Nội dung tin tuyển dụng") : t("job_detail_010", "Mô tả công việc")}
                </h2>
                {/* Uploaded JD file: shown as is, since it is exactly what the AI matches CVs against */}
                <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line mt-4">
                  {job.jdText || job.description}
                </div>
              </div>

              {!job.jdText && job.requirements && (
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <i className="fas fa-list-check text-emerald-600"></i>
                    {t("job_detail_011", "Yêu cầu ứng viên")}
                  </h3>
                  <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{job.requirements}</div>
                </div>
              )}

              {/* Requirements & Skills */}
              {job.skills?.length > 0 && (
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <i className="fas fa-code text-emerald-600"></i>
                    {t("job_detail_012", "Yêu cầu kỹ năng & Công nghệ")}
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {job.skills.map((s) => (
                      <div 
                        key={s.id || s.skillName} 
                        className="px-3 py-2 rounded-xl bg-gray-50 border border-gray-200/80 flex flex-col"
                      >
                        <span className="font-bold text-xs text-gray-800">{s.skillName}</span>
                        <span className="text-xs text-gray-400 font-medium">
                          {t("job_detail_013", "Mức độ:")} {s.importanceLevel || t("job_detail_014", "Yêu cầu")} {s.note && `• ${s.note}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Benefits */}
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-base font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <i className="fas fa-gift text-emerald-600"></i>
                  {t("job_detail_015", "Quyền lợi & Đãi ngộ")}
                </h3>
                <ul className="space-y-2 text-sm text-gray-600 list-disc list-inside leading-relaxed">
                  <li>{t("job_detail_016", "Mức lương và phụ cấp cạnh tranh, xét tăng lương định kỳ.")}</li>
                  <li>{t("job_detail_017", "Được hướng dẫn bởi những người có nhiều năm kinh nghiệm trong nghề.")}</li>
                  <li>{t("job_detail_018", "Môi trường làm việc trẻ trung, năng động, khuyến khích sáng tạo và học hỏi.")}</li>
                  <li>{t("job_detail_019", "Tham gia các hoạt động teambuilding, party, du lịch nghỉ mát hàng năm cùng công ty.")}</li>
                </ul>
              </div>

            </div>

            {/* Bottom Apply Card */}
            <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="text-base font-bold text-emerald-900">{t("job_detail_020", "Sẵn sàng gia nhập đội ngũ?")}</h4>
                <p className="text-xs text-emerald-700 mt-1">{t("job_detail_021", "Nộp hồ sơ ngay hôm nay để nhận phản hồi sớm nhất từ nhà tuyển dụng.")}</p>
              </div>
              <button
                onClick={() => setShowApplyModal(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-6 py-3 rounded-xl shadow-md transition-all flex-shrink-0"
              >
                {t("job_detail_022", "Ứng tuyển vị trí này")}
              </button>
            </div>

          </main>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* Company Info Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100">
                {t("job_detail_023", "Thông tin công ty")}
              </h3>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center p-1 flex-shrink-0">
                  {job.company?.logoUrl ? (
                    <img src={job.company.logoUrl} alt="company" className="w-full h-full object-contain rounded-lg" />
                  ) : (
                    <i className="fas fa-building text-gray-400 text-xl" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-gray-900 truncate">
                    {job.company?.name || t("job_detail_005", "Doanh nghiệp")}
                  </h4>
                  <p className="text-xs text-gray-400 truncate">
                    {job.company?.industry || t("job_detail_024", "Phát triển phần mềm")}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 text-xs text-gray-600">
                <div className="flex items-center gap-2">
                  <i className="fas fa-users text-gray-400 w-4"></i>
                  <span>{t("job_detail_025", "Quy mô:")} {job.company?.companySize || t("job_detail_026", "50-150 nhân viên")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <i className="fas fa-map-pin text-gray-400 w-4"></i>
                  <span className="truncate">{job.company?.address || job.location || t("job_detail_006", "Hà Nội")}</span>
                </div>
                {job.company?.websiteUrl && (
                  <div className="flex items-center gap-2">
                    <i className="fas fa-globe text-gray-400 w-4"></i>
                    <a 
                      href={job.company.websiteUrl.startsWith('http') ? job.company.websiteUrl : `https://${job.company.websiteUrl}`}
                      target="_blank" 
                      rel="noreferrer"
                      className="text-emerald-600 hover:underline truncate"
                    >
                      {job.company.websiteUrl}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Job Summary Meta Card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-gray-900 pb-3 border-b border-gray-100">
                {t("job_detail_027", "Tổng quan tin tuyển dụng")}
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-400">{t("job_detail_028", "Hình thức làm việc:")}</span>
                  <span className="font-semibold text-gray-800">{job.workMode || "On-site"}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-400">{t("job_detail_029", "Cấp bậc:")}</span>
                  <span className="font-semibold text-gray-800">{job.position || "Fresher"}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-400">{t("job_detail_030", "Ngày đăng:")}</span>
                  <span className="font-semibold text-gray-800">{moment(job.createdAt).format("DD/MM/YYYY")}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-gray-50">
                  <span className="text-gray-400">{t("job_detail_031", "Hạn nộp hồ sơ:")}</span>
                  <span className="font-semibold text-red-600">{job.expiredAt ? moment(job.expiredAt).format("DD/MM/YYYY") : t("job_detail_032", "Tuyển liên tục")}</span>
                </div>
              </div>
            </div>

          </aside>

        </div>
      </div>

      <ApplyModal 
        show={showApplyModal} 
        setShow={setShowApplyModal} 
        jobPostId={id} 
        jobTitle={job.title} 
      />
    </div>
  );
}