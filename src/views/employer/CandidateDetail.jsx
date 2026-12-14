import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { safeUrl } from "utils/safeUrl";

import applyingService from "services/applyingService";
import profileService from "services/profileService";
import cvService from "services/cvService";

export default function CandidateDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { t } = useTranslation();
  
  const [application, setApplication] = useState(null);
  const [candidate, setCandidate] = useState(null);
  const [cvUrl, setCvUrl] = useState("");
  const [loading, setLoading] = useState(true);

  // Modal xác nhận (Duyệt/Từ chối)
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState(null);
  const [note, setNote] = useState("");

  // Lấy User hiện tại (Nhà tuyển dụng) từ localStorage

useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        setLoading(true);
        // 1. Lấy chi tiết đơn ứng tuyển
        const appRes = await applyingService.getApplicationDetail(id);
        const appPayload = appRes.data.data;

        if (active) {
            setApplication(appPayload);
            
            // --- SỬA Ở ĐÂY: Lấy CV URL từ đơn ứng tuyển ---
            if (appPayload.cvUrl) {
                setCvUrl(appPayload.cvUrl);
            }
            // ----------------------------------------------
        }

        // 2. Lấy thông tin sinh viên (để hiện avatar, tên, sđt...)
        if (appPayload && appPayload.candidateUserId) {
          try {
            const profileRes = await profileService.getCandidateById(appPayload.candidateUserId);
            let profileData = profileRes.data ? profileRes.data.data : profileRes;

            if (active) {
              setCandidate(profileData);
              
              // --- QUAN TRỌNG: XÓA hoặc COMMENT dòng này ---
              // Nếu application chưa có cvUrl (fallback) thì mới lấy của profile
              if (!appPayload.cvUrl && profileData.cvUrl) {
                 setCvUrl(profileData.cvUrl);
              }
              // ---------------------------------------------
            }
          } catch (e) {
            console.error("Lỗi tải profile ứng viên", e);
          }
        }
      } catch (error) {
        toast.error(t('profile_fetch_error'));
      } finally {
        if (active) setLoading(false);
      }
    }

    if (id) fetchData();

    return () => {
      active = false;
      if (cvUrl && typeof cvUrl === 'string' && cvUrl.startsWith("blob:")) {
        URL.revokeObjectURL(cvUrl);
      }
    };
  }, [id, t]);

  const openConfirmModal = (actionType) => {
    setModalAction(actionType);
    setNote(actionType === "SHORTLISTED" 
        ? t("candidate_detail_001", "Hồ sơ ấn tượng, mời bạn tham gia phỏng vấn.") 
        : t("candidate_detail_002", "Cảm ơn bạn đã ứng tuyển, nhưng hồ sơ chưa phù hợp."));
    setShowModal(true);
  };

  const handleSubmitStatus = async () => {
    if (!note.trim()) {
        toast.warning(t('note_required_msg') || t("candidate_detail_003", "Vui lòng nhập ghi chú"));
        return;
    }
    try {
        await applyingService.updateStatus(id, modalAction, note);
        setApplication(prev => ({ ...prev, status: modalAction }));
        
        if (modalAction === "SHORTLISTED") toast.success(t('approve_success_msg'));
        else toast.error(t('reject_success_msg'));

        setShowModal(false);
    } catch (error) {
        console.error(error);
        toast.error(t('update_error') || t("candidate_detail_004", "Có lỗi xảy ra"));
    }
  };

  // Render Logic
  if (loading) return <div className="p-10 text-center text-blueGray-500 font-bold">{t('loading')}</div>;
  if (!application) return <div className="p-10 text-center text-red-500">{t('application_not_found')}</div>;

  const candidateInfo = candidate || {};
  const displayName = candidateInfo.fullName || candidateInfo.name || application.candidateName || t('default_candidate_name');
  const displayJob = application.jobTitle || t('default_job_title');
  
  let displayAvatar = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80";
  if (candidateInfo.avatarUrl) displayAvatar = candidateInfo.avatarUrl;
  else if (candidateInfo.avatar) displayAvatar = candidateInfo.avatar;
  else if (application.candidateAvatar) displayAvatar = application.candidateAvatar;

  const displayAddress = candidateInfo.address || t('no_address');
  const displayPhone = candidateInfo.phone || candidateInfo.phoneNumber || t('no_phone');

  return (
    <div className="bg-blueGray-100 min-h-screen pt-24 pb-20 relative">
      <div className="container mx-auto px-4">
        
        {/* HEADER & ACTION BAR */}
        <div className="flex flex-wrap justify-between items-center bg-white p-6 rounded-xl shadow-lg mb-8 border-l-4 border-emerald-500">
            {/* ... Giữ nguyên phần Header ... */}
            <div className="flex items-center mb-4 md:mb-0">
                <button onClick={() => navigate(-1)} className="mr-4 text-blueGray-400 hover:text-blueGray-600">
                    <i className="fas fa-arrow-left text-xl"></i>
                </button>
                <div>
                    <h2 className="text-2xl font-bold text-blueGray-700">{displayName}</h2>
                    <p className="text-sm text-blueGray-500">
                        {t('position_label')}: <span className="font-semibold text-emerald-600">{displayJob}</span> 
                        • {t('applied_date_label')}: {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString("vi-VN") : "N/A"}
                    </p>
                </div>
            </div>

            <div className="flex gap-3">
                 {/* ... Giữ nguyên các nút Duyệt/Từ chối ... */}
                {(application.status === "SUBMITTED" || application.status === "VIEWED" || application.status === "PENDING") && (
                    <>
                        <button onClick={() => openConfirmModal("REJECTED")} className="bg-white border border-red-500 text-red-500 hover:bg-red-50 font-bold uppercase text-xs px-4 py-2 rounded shadow outline-none transition-all">
                            <i className="fas fa-times mr-2"></i> {t('reject')}
                        </button>
                        <button onClick={() => openConfirmModal("SHORTLISTED")} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold uppercase text-xs px-6 py-2 rounded shadow outline-none transition-all">
                            <i className="fas fa-check mr-2"></i> {t('approve_shortlist')}
                        </button>
                    </>
                )}
                {/* ... Các trạng thái khác giữ nguyên ... */}
                {application.status === "SHORTLISTED" && (
                      <div className="flex items-center text-emerald-600 bg-emerald-100 px-4 py-2 rounded-lg font-bold border border-emerald-200">
                          <i className="fas fa-list-check mr-2"></i> {t('status_shortlisted')}
                      </div>
                )}
                {application.status === "INTERVIEWING" && (
                      <div className="flex items-center text-emerald-600 bg-emerald-100 px-4 py-2 rounded-lg font-bold border border-emerald-200">
                          <i className="fas fa-calendar-check mr-2"></i> {t('status_interview_sent')}
                      </div>
                )}
                {application.status === "REJECTED" && (
                      <div className="flex items-center text-red-600 bg-red-100 px-4 py-2 rounded-lg font-bold border border-red-200">
                          <i className="fas fa-user-times mr-2"></i> {t('status_rejected')}
                      </div>
                )}
            </div>
        </div>

        <div className="flex flex-wrap">
            {/* CỘT TRÁI */}
            <div className="w-full lg:w-4/12 px-4 mb-8 lg:mb-0">
                <div className="sticky top-24 space-y-6">
                    <div className="relative flex flex-col min-w-0 break-words bg-white w-full mb-6 shadow-xl rounded-lg">
                        <div className="px-6 py-6">
                            <div className="flex flex-wrap justify-center">
                                <div className="w-32 h-32 rounded-full overflow-hidden shadow-xl border-4 border-white -mt-16 bg-white">
                                    <img alt="..." src={displayAvatar} className="w-full h-full object-cover"/>
                                </div>
                            </div>
                            <div className="text-center mt-4">
                                <h3 className="text-xl font-semibold text-blueGray-700 mb-2">{displayName}</h3>
                                <div className="text-sm text-blueGray-400 font-bold uppercase">
                                    <i className="fas fa-map-marker-alt mr-2 text-lg"></i> {displayAddress}
                                </div>
                            </div>
                            <div className="mt-6 py-6 border-t border-blueGray-200 flex flex-col space-y-3">
                                <InfoRow icon="fas fa-phone" label={t("candidate_detail_005", "SĐT")} value={displayPhone} />
                            </div>

                        </div>
                    </div>
                    
                    {/* Cover Letter */}
                    <div className="bg-white p-6 rounded-lg shadow-xl">
                        <h4 className="text-lg font-bold text-blueGray-700 mb-3 border-b pb-2">{t('cover_letter')}</h4>
                        <p className="text-blueGray-600 text-sm italic bg-blueGray-50 p-3 rounded border border-blueGray-100">
                            "{application.coverLetter || t('no_cover_letter')}"
                        </p>
                    </div>
                </div>
            </div>

            {/* CỘT PHẢI (CV) - Giữ nguyên */}
            <div className="w-full lg:w-8/12 px-4">
                <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-blueGray-100">
                      <div className="px-6 py-4 bg-blueGray-50 border-b border-blueGray-100 flex justify-between items-center">
                          <div className="flex items-center">
                             <i className="fas fa-file-pdf text-red-500 text-xl mr-3"></i>
                             <h3 className="font-bold text-blueGray-700 text-lg">{t('cv_preview')}</h3>
                          </div>
                          {cvUrl && (
                              <a href={safeUrl(cvUrl)} download={`CV_${displayName}.pdf`} target="_blank" rel="noreferrer" className="bg-white border border-blueGray-300 text-blueGray-700 hover:text-emerald-600 text-xs font-bold uppercase px-3 py-2 rounded shadow transition-all">
                                 <i className="fas fa-download mr-1"></i> {t('download')}
                              </a>
                          )}
                      </div>
                    
                      <div className="w-full bg-blueGray-100 relative" style={{ height: "85vh", minHeight: "800px" }}>
                           {cvUrl ? (
                              <iframe src={`${cvUrl}#toolbar=0&navpanes=0&scrollbar=0`} title="CV Preview" className="w-full h-full border-0"/>
                           ) : (
                              <div className="flex h-full items-center justify-center text-blueGray-500">
                                  <div className="text-center">
                                      {application.cvId ? t('downloading_cv') : t('no_cv_candidate')}
                                  </div>
                              </div>
                           )}
                      </div>
                </div>
            </div>
        </div>

        {/* Modal Xác nhận - Giữ nguyên */}
        {showModal && (
            <>
                <div className="justify-center items-center flex overflow-x-hidden overflow-y-auto fixed inset-0 z-50 outline-none focus:outline-none">
                    <div className="relative w-full my-6 mx-auto max-w-lg px-4">
                        <div className="border-0 rounded-lg shadow-lg relative flex flex-col w-full bg-white outline-none focus:outline-none">
                            {/* ... Phần nội dung Modal giữ nguyên ... */}
                            <div className="flex items-start justify-between p-5 border-b border-solid border-blueGray-200 rounded-t">
                                <h3 className="text-2xl font-semibold text-blueGray-700">
                                    {modalAction === "SHORTLISTED" ? (t('confirm_approve_title') || t("candidate_detail_006", "Xác nhận duyệt")) : (t('confirm_reject_title') || t("candidate_detail_007", "Xác nhận từ chối"))}
                                </h3>
                                <button className="p-1 ml-auto bg-transparent border-0 text-black opacity-5 float-right text-3xl leading-none font-semibold outline-none focus:outline-none" onClick={() => setShowModal(false)}>
                                    <span className="text-black opacity-5 h-6 w-6 text-2xl block outline-none focus:outline-none">×</span>
                                </button>
                            </div>
                            <div className="relative p-6 flex-auto">
                                <p className="my-2 text-blueGray-500 text-md leading-relaxed">
                                    {modalAction === "SHORTLISTED" 
                                        ? (t('approve_prompt_msg') || t("candidate_detail_008", "Bạn có muốn duyệt hồ sơ này? Hãy nhập lời nhắn cho ứng viên:")) 
                                        : (t('reject_prompt_msg') || t("candidate_detail_009", "Bạn có chắc chắn từ chối? Hãy nhập lý do:"))}
                                </p>
                                <textarea
                                    className="w-full mt-2 px-3 py-3 placeholder-blueGray-300 text-blueGray-600 relative bg-white rounded text-sm border border-blueGray-300 outline-none focus:outline-none focus:ring shadow-inner"
                                    rows="4"
                                    placeholder={t('enter_note_placeholder') || t("candidate_detail_010", "Nhập nội dung...")}
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                ></textarea>
                            </div>
                            <div className="flex items-center justify-end p-6 border-t border-solid border-blueGray-200 rounded-b">
                                <button className="text-red-500 background-transparent font-bold uppercase px-6 py-2 text-sm outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" type="button" onClick={() => setShowModal(false)}>
                                    {t('close') || t("candidate_detail_011", "Đóng")}
                                </button>
                                <button className={`${modalAction === "SHORTLISTED" ? "bg-emerald-500 active:bg-emerald-600" : "bg-red-500 active:bg-red-600"} text-white font-bold uppercase text-sm px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150`} type="button" onClick={handleSubmitStatus}>
                                    {t('confirm') || t("candidate_detail_012", "Xác nhận")}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="opacity-25 fixed inset-0 z-40 bg-black"></div>
            </>
        )}

      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
    return (
        <div className="flex items-start">
            <div className="w-8 text-center text-blueGray-400"><i className={icon}></i></div>
            <div><span className="text-xs font-bold text-blueGray-400 uppercase block">{label}</span><span className="text-sm font-semibold text-blueGray-700">{value}</span></div>
        </div>
    )
}