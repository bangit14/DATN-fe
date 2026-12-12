import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import jobService from "services/jobService";
import { SAMPLE_CV_DATA } from "components/CVTemplates/cvSampleData";
import { CATEGORY_TREE } from "constants/jobDirectoryData";
import "./HomePage.css";

const CITIES = ["Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ"];
const CATS_PER_PAGE = 6;
const JOBS_PER_PAGE = 12;
const MAX_DOTS = 10;

// What the job list can be filtered by: each maps to one parameter of GET /jobs/search.
const FILTERS = {
  location: { vi: "Địa điểm", en: "Location",
    options: ["Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ", "Bình Dương", "Đồng Nai", "Bắc Ninh", "Khánh Hòa", "Remote"].map((v) => ({ value: v, vi: v, en: v })) },
  level: { vi: "Cấp bậc", en: "Level",
    options: [["INTERN", "Thực tập sinh", "Intern"], ["FRESHER", "Mới tốt nghiệp", "Fresher"], ["JUNIOR", "Junior", "Junior"], ["MIDDLE", "Middle", "Middle"], ["SENIOR", "Senior", "Senior"]]
      .map(([value, vi, en]) => ({ value, vi, en })) },
  workMode: { vi: "Hình thức làm việc", en: "Work mode",
    options: [["ONSITE", "Tại văn phòng", "On site"], ["HYBRID", "Linh hoạt (Hybrid)", "Hybrid"], ["REMOTE", "Làm từ xa", "Remote"]]
      .map(([value, vi, en]) => ({ value, vi, en })) },
  industry: { vi: "Ngành nghề", en: "Industry",
    options: CATEGORY_TREE.map((c) => ({ value: c.keyword, vi: c.vi, en: c.en })) },
};
const WORK_MODE_LABEL = Object.fromEntries(FILTERS.workMode.options.map((o) => [o.value, o]));

// The sample match report: 5 of 6 requirements met, so the score is 5/6 = 83%.
const MATCH = [
  ["Facebook Ads", true], ["Google Ads", true], ["Google Analytics", true],
  ["Viết nội dung (copywriting)", true], ["Từ 1 năm kinh nghiệm", true], ["SEO", false],
];

// The search summary carries no salary today; show one only when the job has it.
const formatSalary = (job, t) => {
  if (job.salaryNegotiable) return t("hp_salary_negotiable", "Thỏa thuận");
  const min = job.minSalary ? Number(job.minSalary) : 0;
  const max = job.maxSalary ? Number(job.maxSalary) : 0;
  const fmt = (n) => (job.currency === "VND" || !job.currency ? `${Math.round(n / 1e6)} ${t("hp_million", "triệu")}` : `$${n}`);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (max) return t("hp_salary_up_to", "Tới {{v}}", { v: fmt(max) });
  if (min) return t("hp_salary_from", "Từ {{v}}", { v: fmt(min) });
  return "";
};

const timeAgo = (iso, t) => {
  const ms = Date.now() - new Date(iso).getTime();
  if (!iso || Number.isNaN(ms) || ms < 0) return "";
  const hours = Math.floor(ms / 36e5);
  if (hours < 1) return t("hp_just_now", "Vừa đăng");
  if (hours < 24) return t("hp_hours_ago", "{{n}} giờ trước", { n: hours });
  return t("hp_days_ago", "{{n}} ngày trước", { n: Math.floor(hours / 24) });
};

const Chevron = ({ dir = "right" }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"
    style={{ transform: dir === "left" ? "rotate(180deg)" : dir === "down" ? "rotate(90deg)" : undefined }}>
    <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const jobsLink = (keyword) => `/jobs?keyword=${encodeURIComponent(keyword)}`;

function CvSheet({ isEn }) {
  const cv = SAMPLE_CV_DATA;
  const job = cv.experiences[0];
  return (
    <article className="vh-sheet vh-sheet--cv" data-ui aria-label={isEn ? "Sample CV" : "CV mẫu"}>
      <h3>{cv.fullName}</h3>
      <p className="sub">{cv.title} · {cv.address}</p>
      <h4>{isEn ? "Summary" : "Giới thiệu"}</h4>
      <p>{cv.summary}</p>
      <h4>{isEn ? "Skills" : "Kỹ năng"}</h4>
      <ul className="chips">{cv.skills[0].items.map((s) => <li key={s}>{s}</li>)}</ul>
      <h4>{isEn ? "Experience" : "Kinh nghiệm"}</h4>
      <p><b>{job.role}</b> · {job.company}</p>
      <p className="sub">{job.duration}</p>
      <p>{job.desc}</p>
      <h4>{isEn ? "Education" : "Học vấn"}</h4>
      <p>{cv.educations[0].school} · {cv.educations[0].major}</p>
    </article>
  );
}

function MatchSheet({ isEn }) {
  const met = MATCH.filter(([, ok]) => ok).length;
  const score = Math.round((met / MATCH.length) * 100);
  return (
    <article className="vh-sheet vh-sheet--match" data-ui aria-label={isEn ? "Sample match report" : "Báo cáo phù hợp mẫu"}>
      <p className="sub">{SAMPLE_CV_DATA.fullName} × Chuyên viên Digital Marketing</p>
      <div className="score"><b>{score}%</b><span>{isEn ? "match" : "phù hợp"}</span></div>
      <div className="bar" role="img" aria-label={`${score}%`}><i style={{ width: `${score}%` }} /></div>
      <h4>{isEn ? `${met} of ${MATCH.length} requirements met` : `Đáp ứng ${met} trên ${MATCH.length} yêu cầu`}</h4>
      <ul className="req">
        {MATCH.map(([req, ok]) => (
          <li key={req}><span>{req}</span><span className={ok ? "ok" : "miss"}>{ok ? (isEn ? "Has it" : "Đã có") : (isEn ? "Missing" : "Còn thiếu")}</span></li>
        ))}
      </ul>
      <h4>{isEn ? "To raise the score" : "Để tăng điểm"}</h4>
      <p>{isEn ? "Add an SEO course or a project where you ranked a page." : "Bổ sung khoá học SEO hoặc một dự án bạn từng đưa trang web lên top tìm kiếm."}</p>
    </article>
  );
}

function StatusSheet({ isEn }) {
  const steps = isEn
    ? [["Applied", "02/12, 21:14", true], ["Employer viewed your CV", "04/12, 09:02", true], ["Invited to interview", "Fri 12/12, 10:00", true], ["Result", "", false]]
    : [["Đã nộp hồ sơ", "02/12, 21:14", true], ["Nhà tuyển dụng đã xem CV", "04/12, 09:02", true], ["Mời phỏng vấn", "Thứ Sáu 12/12, 10:00", true], ["Kết quả", "", false]];
  return (
    <article className="vh-sheet vh-sheet--status" data-ui aria-label={isEn ? "Sample application status" : "Trạng thái ứng tuyển mẫu"}>
      <p className="sub">Chuyên viên Digital Marketing</p>
      <h3>Công ty TNHH Bán lẻ Ánh Dương</h3>
      <ul className="steps" style={{ marginTop: 16 }}>
        {steps.map(([label, when, done]) => (
          <li key={label} className={done ? "done" : ""}>{label}{when && <time>{when}</time>}</li>
        ))}
      </ul>
    </article>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isEn = (i18n.resolvedLanguage || i18n.language || "vi").startsWith("en");
  const rootRef = useRef(null);
  const railRef = useRef(null);
  const filterRef = useRef(null);

  const [keyword, setKeyword] = useState("");
  const [city, setCity] = useState("");
  // Category tree: which page of parents, which parent is open.
  const [catPage, setCatPage] = useState(0);
  const [openCat, setOpenCat] = useState(null);
  // Job list: filter kind, its value, page.
  const [filterBy, setFilterBy] = useState("location");
  const [filterValue, setFilterValue] = useState("");
  const [filterMenu, setFilterMenu] = useState(false);
  const [page, setPage] = useState(0);
  const [jobs, setJobs] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalJobs, setTotalJobs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [sheet, setSheet] = useState("match");

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const v = filterValue;
    try {
      const res = await jobService.searchJobs(
        filterBy === "industry" ? v : "",
        filterBy === "workMode" && v ? v : "ALL",
        filterBy === "location" ? v : "",
        "", "", page, JOBS_PER_PAGE,
        filterBy === "level" ? v : "",
      );
      const total = res?.totalElements ?? 0;
      if (!v) setTotalJobs(total || null);
      setTotalPages(res?.totalPages ?? Math.ceil(total / JOBS_PER_PAGE));
      setJobs((res?.content || []).map((j) => ({
        id: j.id,
        title: j.title,
        companyName: j.companyName || "",
        logo: j.companyLogo || "",
        location: j.location || "",
        workMode: j.workMode || "",
        salary: formatSalary(j, t),
        postedAgo: timeAgo(j.publishedAt || j.createdAt, t),
      })));
    } catch (err) {
      console.error("Home: could not load jobs", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [t, filterBy, filterValue, page]);

  useEffect(() => { load(); }, [load]);

  // Entrances: each [data-rise] rises once as it enters. Content stays visible if this never runs.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return undefined;
    root.classList.add("vh-anim");
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    root.querySelectorAll("[data-rise]:not(.is-in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [loading]);

  // The "filter by" menu closes on a click outside it or on Escape.
  useEffect(() => {
    if (!filterMenu) return undefined;
    const onDown = (e) => { if (!filterRef.current?.contains(e.target)) setFilterMenu(false); };
    const onKey = (e) => { if (e.key === "Escape") setFilterMenu(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [filterMenu]);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/jobs?keyword=${encodeURIComponent(keyword)}&city=${encodeURIComponent(city)}`);
  };

  const showCat = (i) => setOpenCat(i);
  const catPages = Math.ceil(CATEGORY_TREE.length / CATS_PER_PAGE);
  const pageCats = CATEGORY_TREE.slice(catPage * CATS_PER_PAGE, (catPage + 1) * CATS_PER_PAGE);
  const cat = openCat === null ? null : CATEGORY_TREE[openCat];
  const label = (o) => (isEn ? o.en : o.vi);

  const chooseFilter = (kind) => { setFilterBy(kind); setFilterValue(""); setPage(0); setFilterMenu(false); railRef.current?.scrollTo({ left: 0 }); };
  const chooseValue = (v) => { setFilterValue(v); setPage(0); };
  const scrollRail = (dir) => railRef.current?.scrollBy({ left: dir * 280, behavior: "smooth" });
  const dots = Math.min(totalPages, MAX_DOTS);

  const sheets = [
    ["cv", isEn ? "Your CV" : "CV của bạn"],
    ["match", isEn ? "Match score" : "Điểm phù hợp"],
    ["status", isEn ? "Application status" : "Trạng thái ứng tuyển"],
  ];

  return (
    <div className="vh-home" ref={rootRef}>
      {/* HERO: title, wide search, the category tree beside its most searched titles */}
      <section className="vh-hero" aria-labelledby="vh-h1">
        <div className="vh-wrap">
          <h1 id="vh-h1" className="vh-hero__title" data-rise>
            {isEn ? "Jobs in every trade" : "Việc làm cho mọi ngành nghề"}
          </h1>
          <p className="vh-hero__lead" data-rise style={{ "--i": 1 }}>
            {isEn
              ? "Search jobs, build a CV, and see how well it matches each job before you apply."
              : "Tìm việc, tạo CV và biết CV của bạn khớp bao nhiêu với từng tin tuyển dụng trước khi nộp."}
            {totalJobs ? (
              <b> {isEn ? `${totalJobs.toLocaleString()} jobs open now.` : `${totalJobs.toLocaleString("vi-VN")} việc làm đang tuyển.`}</b>
            ) : null}
          </p>
          <form className="vh-search" onSubmit={handleSearch} role="search" data-rise style={{ "--i": 2 }}>
            <label className="vh-sr" htmlFor="vh-kw">{isEn ? "Job title, skill or company" : "Vị trí tuyển dụng, kỹ năng, tên công ty"}</label>
            <input id="vh-kw" value={keyword} onChange={(e) => setKeyword(e.target.value)}
              placeholder={isEn ? "Job title, skill or company" : "Vị trí tuyển dụng, kỹ năng, tên công ty"} />
            <label className="vh-sr" htmlFor="vh-city">{isEn ? "City" : "Địa điểm"}</label>
            <select id="vh-city" value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">{isEn ? "All cities" : "Tất cả địa điểm"}</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button type="submit" className="vh-btn">{isEn ? "Search" : "Tìm kiếm"}</button>
          </form>

          <div className="vh-trades" data-rise style={{ "--i": 3 }}
            onMouseLeave={() => setOpenCat(null)}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpenCat(null); }}>
            <nav className="vh-cats" aria-label={isEn ? "Job categories" : "Danh mục ngành nghề"}>
              <ul>
                {pageCats.map((c, k) => {
                  const i = catPage * CATS_PER_PAGE + k;
                  return (
                    <li key={c.vi}>
                      <button type="button" className="vh-cat" aria-expanded={openCat === i} aria-controls="vh-cat-panel"
                        onMouseEnter={() => showCat(i)} onFocus={() => showCat(i)}
                        onClick={() => (openCat === i ? setOpenCat(null) : showCat(i))}>
                        <span>{label(c)}</span><Chevron />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="vh-cats__foot">
                <span>{catPage + 1}/{catPages}</span>
                <span className="vh-cats__arrows">
                  <button type="button" className="vh-round" aria-label={isEn ? "Previous categories" : "Nhóm ngành trước"}
                    disabled={catPage === 0} onClick={() => { setCatPage(catPage - 1); setOpenCat(null); }}><Chevron dir="left" /></button>
                  <button type="button" className="vh-round" aria-label={isEn ? "More categories" : "Nhóm ngành tiếp"}
                    disabled={catPage === catPages - 1} onClick={() => { setCatPage(catPage + 1); setOpenCat(null); }}><Chevron /></button>
                </span>
              </div>
            </nav>

            <div className="vh-cats__right">
              {cat ? (
                <div id="vh-cat-panel" className="vh-panel" aria-label={label(cat)}>
                  <div className="vh-panel__row">
                    <p className="vh-panel__label">{isEn ? "Searched a lot" : "Được tìm kiếm nhiều"}</p>
                    <ul className="vh-panel__chips">
                      {cat.popular.map((x) => <li key={x}><Link className="vh-pchip vh-pchip--hot" to={jobsLink(x)}>{x}</Link></li>)}
                    </ul>
                  </div>
                  {cat.groups.map((g) => (
                    <div key={g.name} className="vh-panel__row">
                      <Link className="vh-panel__label" to={jobsLink(g.name)}>{g.name}</Link>
                      <ul className="vh-panel__chips">
                        {g.items.map((x) => <li key={x}><Link className="vh-pchip" to={jobsLink(x)}>{x}</Link></li>)}
                      </ul>
                    </div>
                  ))}
                  <Link className="vh-link vh-panel__all" to={jobsLink(cat.keyword)}>
                    {isEn ? `All ${cat.en} jobs` : `Xem tất cả việc làm ${cat.vi}`}
                  </Link>
                </div>
              ) : (
                // Nothing hovered: the most searched titles of every trade on this page of the list.
                <div className="vh-panel vh-panel--overview" aria-labelledby="vh-hot-h">
                  <h2 id="vh-hot-h" className="vh-panel__title">{isEn ? "Searched a lot" : "Được tìm kiếm nhiều"}</h2>
                  {pageCats.map((c) => (
                    <div key={c.vi} className="vh-panel__row">
                      <Link className="vh-panel__label" to={jobsLink(c.keyword)}>{label(c)}</Link>
                      <ul className="vh-panel__chips">
                        {c.popular.map((x, k) => (
                          <li key={x}><Link className={`vh-pchip${k < 2 ? " vh-pchip--hot" : ""}`} to={jobsLink(x)}>{x}</Link></li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* LATEST JOBS: real data, one filter kind at a time, paged */}
      <section className="vh-section vh-jobs" aria-labelledby="vh-jobs-h">
        <div className="vh-wrap">
          <div className="vh-jobs__head">
            <h2 id="vh-jobs-h" className="vh-h2" data-rise>{isEn ? "Latest jobs" : "Việc làm mới nhất"}</h2>
            <Link to="/jobs" className="vh-link" data-rise style={{ "--i": 1 }}>{isEn ? "See all jobs" : "Xem tất cả"}</Link>
          </div>

          <div className="vh-toolbar">
            <div className="vh-filterby" ref={filterRef}>
              <button type="button" className="vh-filterby__btn" aria-haspopup="true" aria-expanded={filterMenu}
                onClick={() => setFilterMenu(!filterMenu)}>
                <span className="vh-filterby__muted">{isEn ? "Filter by:" : "Lọc theo:"}</span>
                <span>{label(FILTERS[filterBy])}</span>
                <Chevron dir="down" />
              </button>
              {filterMenu && (
                <ul className="vh-filterby__menu">
                  {Object.entries(FILTERS).map(([kind, f]) => (
                    <li key={kind}>
                      <button type="button" aria-pressed={filterBy === kind} onClick={() => chooseFilter(kind)}>{label(f)}</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="vh-rail">
              <button type="button" className="vh-round" aria-label={isEn ? "Scroll left" : "Cuộn sang trái"} onClick={() => scrollRail(-1)}><Chevron dir="left" /></button>
              <div className="vh-rail__track" ref={railRef} role="group" aria-label={label(FILTERS[filterBy])}>
                {[{ value: "", vi: "Tất cả", en: "All" }, ...FILTERS[filterBy].options].map((o) => (
                  <button key={o.value || "all"} type="button" className="vh-chip" aria-pressed={filterValue === o.value} onClick={() => chooseValue(o.value)}>
                    {label(o)}
                  </button>
                ))}
              </div>
              <button type="button" className="vh-round" aria-label={isEn ? "Scroll right" : "Cuộn sang phải"} onClick={() => scrollRail(1)}><Chevron /></button>
            </div>
          </div>

          {loading ? (
            <p className="vh-jobs__state">{isEn ? "Loading jobs…" : "Đang tải việc làm…"}</p>
          ) : error ? (
            <p className="vh-jobs__state">
              {isEn ? "Jobs could not be loaded." : "Chưa tải được việc làm."}
              <button type="button" className="vh-btn vh-btn--small" onClick={load}>{isEn ? "Try again" : "Thử lại"}</button>
            </p>
          ) : jobs.length === 0 ? (
            <p className="vh-jobs__state">{isEn ? "No open jobs match this filter yet." : "Chưa có tin tuyển dụng nào khớp bộ lọc này."}</p>
          ) : (
            <ul className="vh-jobs__grid">
              {jobs.map((job, i) => (
                <li key={job.id} data-rise style={{ "--i": i % 3 }}>
                  <Link to={`/jobs/${job.id}`} className="vh-job">
                    <span className="vh-job__logo" aria-hidden="true">
                      {(job.companyName || job.title).trim().charAt(0)}
                    </span>
                    <span className="vh-job__body">
                      <span className="vh-job__title">{job.title}</span>
                      {job.companyName && <span className="vh-job__company">{job.companyName}</span>}
                      <span className="vh-job__tags">
                        {job.salary && <span className="vh-tag vh-tag--salary">{job.salary}</span>}
                        {job.location && <span className="vh-tag">{job.location}</span>}
                        {WORK_MODE_LABEL[job.workMode] && <span className="vh-tag">{label(WORK_MODE_LABEL[job.workMode])}</span>}
                        {job.postedAgo && <span className="vh-job__when">{job.postedAgo}</span>}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {totalPages > 1 && !error && (
            <nav className="vh-pager" aria-label={isEn ? "Job list pages" : "Trang danh sách việc làm"}>
              <button type="button" className="vh-round vh-round--green" aria-label={isEn ? "Previous page" : "Trang trước"}
                disabled={page === 0} onClick={() => setPage(page - 1)}><Chevron dir="left" /></button>
              <span className="vh-pager__dots">
                {Array.from({ length: dots }, (_, i) => (
                  <button key={i} type="button" className="vh-dot" aria-label={isEn ? `Page ${i + 1}` : `Trang ${i + 1}`}
                    aria-current={page === i ? "page" : undefined} onClick={() => setPage(i)} />
                ))}
              </span>
              <button type="button" className="vh-round vh-round--green" aria-label={isEn ? "Next page" : "Trang sau"}
                disabled={page >= Math.min(totalPages, MAX_DOTS) - 1} onClick={() => setPage(page + 1)}><Chevron /></button>
            </nav>
          )}
        </div>
      </section>

      {/* WHAT VIECHUB MAKES: CV, match score, application status */}
      <section className="vh-section vh-made" aria-labelledby="vh-made-h">
        <div className="vh-wrap vh-made__grid">
          <div className="vh-made__index">
            <h2 id="vh-made-h" className="vh-h2" data-rise>{isEn ? "From CV to interview" : "Từ CV đến buổi phỏng vấn"}</h2>
            <div className="vh-made__picks" role="group" aria-label={isEn ? "Choose what to see" : "Chọn phần muốn xem"}>
              {sheets.map(([id, label], i) => (
                <button key={id} type="button" className="vh-made__pick" aria-pressed={sheet === id}
                  onClick={() => setSheet(id)} data-rise style={{ "--i": i + 1 }}>{label}</button>
              ))}
            </div>
            <p className="vh-made__note" data-rise style={{ "--i": 4 }}>
              {sheet === "cv" && (isEn ? "Build a CV from a template and export it as a PDF." : "Tạo CV từ mẫu có sẵn và xuất ra PDF để nộp ở bất cứ đâu.")}
              {sheet === "match" && (isEn ? "Each job shows how well your CV meets its requirements, and what is missing." : "Mỗi tin tuyển dụng cho biết CV của bạn đáp ứng bao nhiêu yêu cầu, và còn thiếu gì.")}
              {sheet === "status" && (isEn ? "Follow every application, from sent to interview." : "Theo dõi từng hồ sơ, từ lúc nộp đến khi được mời phỏng vấn.")}
            </p>
            <Link className="vh-btn" to={sheet === "cv" ? "/cv-templates" : "/jobs"} data-rise style={{ "--i": 5 }}>
              {sheet === "cv" ? (isEn ? "Make a CV" : "Tạo CV ngay") : (isEn ? "Browse jobs" : "Xem việc làm")}
            </Link>
          </div>
          <div className="vh-made__stage" aria-live="polite">
            {sheet === "cv" && <CvSheet key="cv" isEn={isEn} />}
            {sheet === "match" && <MatchSheet key="match" isEn={isEn} />}
            {sheet === "status" && <StatusSheet key="status" isEn={isEn} />}
          </div>
        </div>
      </section>

      {/* CTA for employers */}
      <section className="vh-cta" aria-labelledby="vh-cta-h">
        <div className="vh-wrap vh-cta__grid">
          <h2 id="vh-cta-h" className="vh-h2" data-rise>{isEn ? "Hiring?" : "Bạn đang tuyển người?"}</h2>
          <div>
            <p data-rise style={{ "--i": 1 }}>
              {isEn
                ? "Upload your job description file and ViecHub reads the requirements and ranks the CVs for you."
                : "Tải lên file mô tả công việc, ViecHub tự đọc yêu cầu và xếp hạng CV ứng viên giúp bạn."}
            </p>
            <Link to="/employer/login" className="vh-btn" data-rise style={{ "--i": 2 }}>
              {isEn ? "Post a job" : "Đăng tin tuyển dụng"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
