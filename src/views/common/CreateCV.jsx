import { useTranslation } from "react-i18next";
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "context/AuthContext";
import TemplateFormal from "components/CVTemplates/TemplateFormal";
import TemplateFresh from "components/CVTemplates/TemplateFresh";
import TemplateModernBanner from "components/CVTemplates/TemplateModernBanner";
import TemplateCleanATS from "components/CVTemplates/TemplateCleanATS";
import { SAMPLE_CV_DATA } from "components/CVTemplates/cvSampleData";

const CV_PREVIEWS = [
  { id: "formal", name: "Formal", badge: "Trang trọng", accent: "#0284c7", Component: TemplateFormal },
  { id: "fresh", name: "Fresh", badge: "Fresher / Junior", accent: "#059669", Component: TemplateFresh },
  { id: "modern-tech", name: "Modern", badge: "Hiện đại", accent: "#111827", Component: TemplateModernBanner },
  { id: "minimal-ats", name: "Minimal ATS", badge: "Tối ưu ATS", accent: "#2563eb", Component: TemplateCleanATS },
];

const STEPS = [
  { icon: "fa-right-to-bracket", title: ["create_cv_015", "Tạo tài khoản hoặc đăng nhập"], text: ["create_cv_016", "Đăng nhập ViecHub để lưu CV và dùng lại mỗi lần ứng tuyển."] },
  { icon: "fa-user-pen", title: ["create_cv_017", "Hoàn thiện hồ sơ"], text: ["create_cv_018", "Điền thông tin, học vấn, kinh nghiệm và kỹ năng. CV được điền sẵn từ hồ sơ của bạn."] },
  { icon: "fa-file-arrow-down", title: ["create_cv_019", "Chọn mẫu và tải CV"], text: ["create_cv_020", "Chọn mẫu, màu và ngôn ngữ Việt hoặc Anh, rồi tải CV về dạng PDF."] },
  { icon: "fa-briefcase", title: ["create_cv_021", "Ứng tuyển"], text: ["create_cv_022", "Nộp CV vào tin tuyển dụng và xem CV khớp bao nhiêu trước khi gửi."] },
];

export default function CreateCV() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [activeIndex, setActiveIndex] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const activeTemplate = CV_PREVIEWS[activeIndex];

  const visibleSlides = useMemo(() => CV_PREVIEWS.map((template, index) => {
    const delta = (index - activeIndex + CV_PREVIEWS.length) % CV_PREVIEWS.length;
    const position = delta === CV_PREVIEWS.length - 1 ? -1 : delta === 1 ? 1 : delta === 0 ? 0 : 2;
    return { ...template, position };
  }), [activeIndex]);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % CV_PREVIEWS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const moveSlide = (direction) => {
    setActiveIndex((current) => direction === "next"
      ? (current + 1) % CV_PREVIEWS.length
      : (current - 1 + CV_PREVIEWS.length) % CV_PREVIEWS.length);
  };

  const handleCreateCV = () => {
    const destination = `/candidate/cv-builder?template=${activeTemplate.id}`;
    if (!isLoggedIn) {
      navigate(`/auth/login?redirect=${encodeURIComponent(destination)}`);
      return;
    }
    navigate(destination);
  };

  return (
    <main
      className="relative min-h-[calc(100vh-76px)] overflow-hidden bg-[#f3fbf6] text-slate-900"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(74,100,74,0.16),transparent_62%),linear-gradient(112deg,#f8fcf9_15%,#e8f7ed_100%)]" />

      <section className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-5 pb-0 pt-16 text-center sm:px-8 sm:pt-20">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700 shadow-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(74,100,74,0.45)]" />
          {t("create_cv_001", "CV cho mọi ngành nghề")}
        </div>

        <h1 className="max-w-4xl text-4xl font-black leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          {t("create_cv_002", "Xây dựng CV")}
          <br />
          {t("create_cv_003", "chuẩn gu nhà tuyển dụng")}
        </h1>
        <p className="mt-6 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
          {t("create_cv_004", "Chọn một mẫu CV, điền thông tin của bạn và xuất PDF để ứng tuyển ở bất kỳ ngành nào.")}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button type="button" onClick={handleCreateCV} className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-700 via-emerald-600 to-green-400 px-6 py-3 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(74,100,74,0.32)] transition hover:-translate-y-0.5 hover:brightness-110">
            <i className="fas fa-wand-magic-sparkles text-xs" />
            {t("create_cv_005", "Tạo CV ngay")}
          </button>
          <button type="button" onClick={() => navigate("/cv-templates/studio")} className="inline-flex min-w-44 items-center justify-center gap-2 rounded-lg border border-emerald-600 px-6 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50">
            <i className="fas fa-layer-group text-xs" />
            {t("create_cv_006", "Xem các mẫu CV")}
          </button>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3 text-xs text-slate-600">
          <span className="rounded-full border border-emerald-100 bg-white/80 px-3 py-1.5 shadow-sm"><i className="fas fa-check text-emerald-600" /> {t("create_cv_007", "Chuẩn ATS")}</span>
          <span className="rounded-full border border-emerald-100 bg-white/80 px-3 py-1.5 shadow-sm"><i className="fas fa-check text-emerald-600" /> {t("create_cv_008", "Mọi ngành nghề")}</span>
          <span className="rounded-full border border-emerald-100 bg-white/80 px-3 py-1.5 shadow-sm"><i className="fas fa-check text-emerald-600" /> {t("create_cv_009", "Xuất PDF nhanh")}</span>
        </div>
      </section>

      <section className="relative z-10 mx-auto mt-5 max-w-7xl px-0 sm:mt-8 sm:px-6">
        <div className="pointer-events-none absolute bottom-0 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-emerald-200/50 blur-[100px]" />
        <div className="relative h-[650px] overflow-hidden sm:h-[680px]">
          {visibleSlides.map(({ id, name, badge, accent, Component, position }) => {
            const isActive = position === 0;
            return (
              <button
                key={id}
                type="button"
                aria-label={t("create_cv_010", "Xem mẫu CV {{v0}}", { v0: name })}
                onClick={() => setActiveIndex(CV_PREVIEWS.findIndex((item) => item.id === id))}
                className={`absolute top-3 text-left transition-all duration-500 ease-out ${isActive ? "cursor-default" : "cursor-pointer"}`}
                style={{
                  top: isActive ? "10px" : "95px",
                  left: position === 0 ? "50%" : position === -1 ? "calc(50% - 330px)" : position === 1 ? "calc(50% + 330px)" : "150%",
                  width: "700px",
                  height: "980px",
                  transform: `translateX(-50%) scale(${isActive ? 0.58 : 0.38}) rotate(${position === -1 ? "-4deg" : position === 1 ? "4deg" : "0deg"})`,
                  transformOrigin: "top center",
                  opacity: isActive ? 1 : 0.72,
                  zIndex: isActive ? 20 : 10,
                  pointerEvents: position === 2 ? "none" : "auto",
                }}
              >
                <div className="relative overflow-hidden rounded-xl bg-white shadow-[0_25px_80px_rgba(15,23,42,0.25)] ring-1 ring-slate-200">
                  <div className="absolute left-4 top-4 z-10 rounded-full px-3 py-1 text-xs font-extrabold text-white shadow-lg" style={{ backgroundColor: accent }}>
                    {t(`cv_badge_${id}`, badge)}
                  </div>
                  <Component data={SAMPLE_CV_DATA} themeColor={accent} />
                </div>
              </button>
            );
          })}

          <button type="button" aria-label={t("create_cv_011", "Mẫu CV trước")} onClick={() => moveSlide("previous")} className="absolute left-4 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-200 bg-white/90 text-emerald-700 shadow-lg backdrop-blur-md transition hover:bg-emerald-50 sm:left-10">
            <i className="fas fa-chevron-left" />
          </button>
          <button type="button" aria-label={t("create_cv_012", "Mẫu CV tiếp theo")} onClick={() => moveSlide("next")} className="absolute right-4 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-200 bg-white/90 text-emerald-700 shadow-lg backdrop-blur-md transition hover:bg-emerald-50 sm:right-10">
            <i className="fas fa-chevron-right" />
          </button>
        </div>

        <div className="relative z-30 -mt-2 flex flex-col items-center gap-3 pb-12">
          <div className="flex items-center gap-2">
            {CV_PREVIEWS.map((template, index) => (
              <button key={template.id} type="button" aria-label={t("create_cv_013", "Chọn mẫu {{v0}}", { v0: template.name })} onClick={() => setActiveIndex(index)} className={`h-2 rounded-full transition-all ${index === activeIndex ? "w-8 bg-emerald-400" : "w-2 bg-emerald-200 hover:bg-emerald-300"}`} />
            ))}
          </div>
          <p className="text-xs font-semibold text-slate-500">{activeTemplate.name} {t("create_cv_014", "· Chọn mẫu để xem trước")}</p>
        </div>
      </section>

      <section className="relative z-10 border-t border-emerald-100 bg-white px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            {t("create_cv_023", "Tạo CV hoàn chỉnh với")} <span className="text-emerald-600">{t("create_cv_024", "4 bước")}</span>
          </h2>
          <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li
                key={step.icon}
                className={`relative overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-b from-emerald-50/70 to-white p-6 pt-24 shadow-sm ${index % 2 ? "lg:mt-16" : ""}`}
              >
                <span aria-hidden="true" className="absolute right-4 top-2 text-7xl font-black leading-none text-emerald-100">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-lg text-white shadow-[0_8px_20px_rgba(0,135,61,0.25)]">
                  <i className={`fas ${step.icon}`} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-base font-extrabold text-slate-900">{t(...step.title)}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{t(...step.text)}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex justify-center">
            <button type="button" onClick={handleCreateCV} className="inline-flex min-w-48 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-8 py-3 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(0,135,61,0.28)] transition hover:-translate-y-0.5 hover:bg-emerald-700">
              {t("create_cv_005", "Tạo CV ngay")}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
