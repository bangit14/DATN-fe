import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import cvService from "services/cvService";
import applyingService from "services/applyingService";
import { getErrorMessage } from "utils/errorHandler";

export default function ApplyModal({ show, setShow, jobPostId, jobTitle }) {
  const { t } = useTranslation(); // 2. Khởi tạo t
  
  const [cvs, setCvs] = useState([]);
  const [selectedCvId, setSelectedCvId] = useState("");
  const [selectedCvName, setSelectedCvName] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load CV list when modal opens
  useEffect(() => {
    if (show) {
      resetForm();
      fetchMyCVs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  const resetForm = () => {
    setErrorMessage("");
    setSuccessMessage("");
    setCoverLetter("");
    setLoading(false);
  };

  const fetchMyCVs = async () => {
    try {
      const res = await cvService.getMyCVs();
      
      // Safe data retrieval logic
      let listCvs = [];
      if (Array.isArray(res)) listCvs = res;
      else if (res.data && Array.isArray(res.data)) listCvs = res.data;
      else if (res.data && res.data.data && Array.isArray(res.data.data)) listCvs = res.data.data;
      else if (res.result && Array.isArray(res.result)) listCvs = res.result;

      setCvs(listCvs);

      if (listCvs.length > 0) {
        // Default to candidate's default CV, otherwise latest CV
        const defaultCv = listCvs.find(cv => cv.default === true || cv.isDefault === true) || listCvs[listCvs.length - 1];
        
        setSelectedCvId(String(defaultCv.id));
        setSelectedCvName(defaultCv.cvName || `CV #${defaultCv.id}`);
      }
    } catch (err) {
      setErrorMessage(t('error')); // General error
    }
  };

  const handleApply = async () => {
    if (!selectedCvId) {
      setErrorMessage(t('no_cv_to_apply'));
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const payload = {
        jobPostId: jobPostId,
        cvId: parseInt(selectedCvId),
        coverLetter: coverLetter,
      };

      await applyingService.applyJob(payload);
      
      setSuccessMessage(t('apply_success_msg'));
      
      setTimeout(() => {
        setShow(false);
      }, 2000);

    } catch (err) {
      setErrorMessage(getErrorMessage(err, t, 'error'));
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <>
      <div className="justify-center items-center flex overflow-x-hidden overflow-y-auto fixed inset-0 z-50 outline-none focus:outline-none">
        <div className="relative w-auto my-6 mx-auto max-w-3xl">
          {/* CONTENT */}
          <div className="border-0 rounded-lg shadow-lg relative flex flex-col w-full bg-white outline-none focus:outline-none min-w-[350px] md:min-w-[500px]">
            
            {/* HEADER */}
            <div className="flex items-start justify-between p-5 border-b border-solid border-blueGray-200 rounded-t">
              <div>
                <h3 className="text-2xl font-semibold text-blueGray-700">
                  {t('apply_now')}
                </h3>
                <p className="text-sm text-blueGray-500 mt-1">
                  {t('position_label')}: <span className="font-bold text-emerald-600">{jobTitle}</span>
                </p>
              </div>
              <button
                className="p-1 ml-auto bg-transparent border-0 text-gray-400 hover:text-gray-700 float-right text-2xl leading-none font-semibold outline-none focus:outline-none transition"
                type="button"
                onClick={() => setShow(false)}
              >
                <span className="h-6 w-6 text-2xl block">×</span>
              </button>
            </div>
            
            {/* BODY */}
            <div className="relative p-6 flex-auto">
              {errorMessage && <div className="bg-red-500 text-white px-4 py-2 rounded mb-4 text-sm">{errorMessage}</div>}
              {successMessage && <div className="bg-emerald-500 text-white px-4 py-2 rounded mb-4 text-sm">{successMessage}</div>}

              <form>
                  {/* --- CV DISPLAY (Default Latest) --- */}
                  <div className="mb-4">
                    <label className="block uppercase text-blueGray-600 text-xs font-bold mb-2">
                        {t('cv_selection_label')}
                    </label>
                    
                    {cvs.length > 0 ? (
                        <div className="space-y-2">
                            <div className="flex items-center gap-3 p-3 bg-lightBlue-50 border border-lightBlue-200 rounded text-blueGray-700">
                                <i className="fas fa-file-pdf text-red-500 text-xl flex-shrink-0"></i>
                                <select
                                    aria-label={t('cv_selection_label')}
                                    value={selectedCvId}
                                    onChange={(e) => {
                                        const nextId = e.target.value;
                                        setSelectedCvId(nextId);
                                        const found = cvs.find((c) => String(c.id) === String(nextId));
                                        setSelectedCvName(found?.cvName || `CV #${nextId}`);
                                    }}
                                    className="flex-1 bg-white border border-gray-200 rounded px-3 py-2 text-sm font-semibold text-blueGray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                >
                                    {cvs.map((cv) => {
                                        const isDef = cv.default === true || cv.isDefault === true;
                                        const label = cv.cvName || `CV #${cv.id}`;
                                        return (
                                            <option key={cv.id} value={String(cv.id)}>
                                                {label}{isDef ? ` (${t('default_tag', 'Mặc định')})` : ""}
                                            </option>
                                        );
                                    })}
                                </select>
                                <span className="text-xs bg-emerald-500 text-white px-2 py-1 rounded uppercase font-bold whitespace-nowrap">
                                  {cvs.find(c => String(c.id) === String(selectedCvId))?.default || cvs.find(c => String(c.id) === String(selectedCvId))?.isDefault
                                    ? t('default_tag', 'Mặc định')
                                    : t('selected_tag', 'Đã chọn')}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="text-sm text-orange-500 bg-orange-100 p-3 rounded border border-orange-200">
                            <i className="fas fa-exclamation-circle mr-2"></i>
                            {t('no_cv_text')} 
                            <Link to="/candidate/cv-management" className="ml-1 font-bold underline text-orange-600 hover:text-orange-800">
                                {t('upload_cv_link')}
                            </Link>
                        </div>
                    )}
                  </div>

                  {/* Cover Letter */}
                  <div className="mb-4">
                    <label className="block uppercase text-blueGray-600 text-xs font-bold mb-2">
                        {t('cover_letter')}
                    </label>
                    <textarea
                        rows="4"
                        className="border-0 px-3 py-3 placeholder-blueGray-300 text-blueGray-600 bg-blueGray-100 rounded text-sm shadow focus:outline-none focus:ring w-full ease-linear transition-all duration-150 resize-none"
                        placeholder={t('cover_letter_placeholder')}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                    />
                  </div>
              </form>
            </div>

            {/* FOOTER */}
            <div className="flex items-center justify-end p-6 border-t border-solid border-blueGray-200 rounded-b">
              <button
                className="text-red-500 background-transparent font-bold uppercase px-6 py-2 text-sm outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"
                type="button"
                onClick={() => setShow(false)}
              >
                {t('close')}
              </button>
              
              {!successMessage && (
                  <button
                    className={`bg-emerald-500 text-white active:bg-emerald-600 font-bold uppercase text-sm px-6 py-3 rounded shadow hover:shadow-lg outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150 ${loading || cvs.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                    type="button"
                    onClick={handleApply}
                    disabled={loading || cvs.length === 0}
                  >
                    {loading ? t('sending') : t('submit_application')}
                  </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="opacity-25 fixed inset-0 z-40 bg-black"></div>
    </>
  );
}