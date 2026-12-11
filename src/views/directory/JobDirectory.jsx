import React, { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import skillService from "services/skillService";
import profileService from "services/profileService";
import {
  DIRECTORY_CATEGORIES,
  ALL_SKILLS_DATA,
  ALL_SPECIALTIES_DATA,
  ALL_LEVELS_DATA,
  ALL_COMPANIES_DATA,
  ALL_INDUSTRIES_DATA,
  ALL_LOCATIONS_DATA
} from "constants/jobDirectoryData";

const LETTER_GROUPS = [
  { label: "Tất cả", key: "ALL" },
  { label: "#ABC", letters: ["#", "A", "B", "C"] },
  { label: "DEF", letters: ["D", "E", "F"] },
  { label: "GHI", letters: ["G", "H", "I"] },
  { label: "JKL", letters: ["J", "K", "L"] },
  { label: "MNO", letters: ["M", "N", "O"] },
  { label: "PQR", letters: ["P", "Q", "R"] },
  { label: "STUV", letters: ["S", "T", "U", "V"] },
  { label: "WXYZ", letters: ["W", "X", "Y", "Z"] },
];

export default function JobDirectory() {
  const { category = "skills" } = useParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isEn = (i18n.resolvedLanguage || i18n.language || "vi").startsWith("en");

  // State
  const [activeCategory, setActiveCategory] = useState(category);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLetterGroup, setSelectedLetterGroup] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // Backend Data State
  const [beSkills, setBeSkills] = useState([]);
  const [beSpecialties, setBeSpecialties] = useState([]);
  const [beCompanies, setBeCompanies] = useState({});

  // Synchronize category from URL param
  useEffect(() => {
    if (category && category !== activeCategory) {
      setActiveCategory(category);
      setCurrentPage(1);
      setSearchQuery("");
      setSelectedLetterGroup("ALL");
    }
  }, [category]);

  // Fetch BE data on mount and category change
  useEffect(() => {
    const fetchBackendData = async () => {
      setLoading(true);
      try {
        if (activeCategory === "skills") {
          // Call BE Skill API
          const res = await skillService.searchSkills("", 1, 1000);
          const skillList = res?.list || res?.data || (Array.isArray(res) ? res : []);
          const names = skillList.map((s) => s.name || s.skillName).filter(Boolean);
          if (names.length > 0) {
            // Combine with default catalog and deduplicate
            const combined = Array.from(new Set([...names, ...ALL_SKILLS_DATA]));
            setBeSkills(combined.sort((a, b) => a.localeCompare(b, "vi", { sensitivity: "base" })));
          } else {
            setBeSkills(ALL_SKILLS_DATA);
          }
        } else if (activeCategory === "specialties") {
          // Call BE Categories & Skills API
          try {
            const catRes = await skillService.getAllCategories(1, 100);
            const categories = catRes?.list || catRes?.data || (Array.isArray(catRes) ? catRes : []);
            if (categories.length > 0) {
              const mapped = categories.map((cat) => ({
                categoryVi: cat.name || cat.categoryName,
                categoryEn: cat.name || cat.categoryName,
                items: Array.isArray(cat.skills)
                  ? cat.skills.map((s) => s.name)
                  : ["Lập Trình Viên " + (cat.name || ""), "Chuyên Viên " + (cat.name || "")]
              }));
              // Merge with ALL_SPECIALTIES_DATA
              setBeSpecialties([...ALL_SPECIALTIES_DATA, ...mapped]);
            } else {
              setBeSpecialties(ALL_SPECIALTIES_DATA);
            }
          } catch {
            setBeSpecialties(ALL_SPECIALTIES_DATA);
          }
        } else if (activeCategory === "companies") {
          // Call BE Companies API
          const compRes = await profileService.getAllCompanies();
          const companies = Array.isArray(compRes) ? compRes : (compRes?.content || compRes?.data || []);
          const beCompNames = companies.map((c) => c.name).filter(Boolean);
          
          // Merge BE companies into alphabetical structure
          const merged = { ...ALL_COMPANIES_DATA };
          beCompNames.forEach((name) => {
            const firstChar = name.trim().charAt(0).toUpperCase();
            const key = /[0-9]/.test(firstChar) ? "#" : (/[A-Z]/.test(firstChar) ? firstChar : "#");
            if (!merged[key]) merged[key] = [];
            if (!merged[key].includes(name)) {
              merged[key] = [name, ...merged[key]];
            }
          });
          setBeCompanies(merged);
        }
      } catch (err) {
        console.error("Error loading directory data from BE:", err);
        setBeSkills(ALL_SKILLS_DATA);
        setBeSpecialties(ALL_SPECIALTIES_DATA);
        setBeCompanies(ALL_COMPANIES_DATA);
      } finally {
        setLoading(false);
      }
    };

    fetchBackendData();
  }, [activeCategory]);

  // Handle category switch
  const handleCategoryChange = (catId) => {
    setActiveCategory(catId);
    setCurrentPage(1);
    setSearchQuery("");
    setSelectedLetterGroup("ALL");
    navigate(`/job-directory/${catId}`);
  };

  // Reset page when search or letter group changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedLetterGroup]);

  // Page titles matching screenshots
  const getPageTitle = () => {
    switch (activeCategory) {
      case "skills":
        return isEn ? "Search Jobs by Skill" : "Tìm việc làm theo kỹ năng";
      case "specialties":
        return isEn ? "Search Jobs by Specialty" : "Tìm việc làm theo chuyên môn";
      case "levels":
        return isEn ? "Search Jobs by Level & Role" : "Tìm việc làm theo cấp bậc";
      case "companies":
        return isEn ? "Search Jobs by Company Name" : "Tìm việc làm theo tên công ty";
      case "industries":
        return isEn ? "Search Jobs by Industry" : "Tìm việc làm theo ngành nghề";
      case "locations":
        return isEn ? "Search Jobs by Location & Work Mode" : "Tìm việc làm theo thành phố";
      default:
        return isEn ? "Job Directory" : "Danh mục việc làm";
    }
  };

  // Item click handler -> navigate to JobList with appropriate search param
  const handleItemClick = (type, item) => {
    if (type === "skills") {
      navigate(`/jobs?skill=${encodeURIComponent(item)}`);
    } else if (type === "companies") {
      navigate(`/companies?search=${encodeURIComponent(item)}`);
    } else if (type === "locations") {
      const locName = typeof item === "string" ? item : item.nameVi;
      if (locName.toLowerCase().includes("remote")) {
        navigate(`/jobs?workMode=REMOTE`);
      } else if (locName.toLowerCase().includes("hybrid")) {
        navigate(`/jobs?workMode=HYBRID`);
      } else {
        const cityOnly = locName.split(" ")[0].replace("(", "").trim();
        navigate(`/jobs?location=${encodeURIComponent(cityOnly)}`);
      }
    } else {
      // specialties, levels, industries
      const keywordVal = typeof item === "string" ? item : (isEn ? item.nameEn : item.nameVi);
      navigate(`/jobs?keyword=${encodeURIComponent(keywordVal)}`);
    }
  };

  // 1. Process Skills Data (Pagination: 48 items per page)
  const SKILLS_PAGE_SIZE = 48;
  const rawSkillsSource = beSkills.length > 0 ? beSkills : ALL_SKILLS_DATA;
  const filteredSkills = useMemo(() => {
    if (!searchQuery.trim()) return rawSkillsSource;
    const q = searchQuery.toLowerCase();
    return rawSkillsSource.filter((s) => s.toLowerCase().includes(q));
  }, [searchQuery, rawSkillsSource]);

  // 2. Process Specialties Data (Pagination: 5 categories per page)
  const SPECIALTIES_PAGE_SIZE = 5;
  const rawSpecialtiesSource = beSpecialties.length > 0 ? beSpecialties : ALL_SPECIALTIES_DATA;
  const filteredSpecialties = useMemo(() => {
    if (!searchQuery.trim()) return rawSpecialtiesSource;
    const q = searchQuery.toLowerCase();
    return rawSpecialtiesSource.map((cat) => {
      const matchesCat = (cat.categoryVi + " " + cat.categoryEn).toLowerCase().includes(q);
      if (matchesCat) return cat;
      const matchedItems = cat.items.filter((it) => it.toLowerCase().includes(q));
      if (matchedItems.length > 0) {
        return { ...cat, items: matchedItems };
      }
      return null;
    }).filter(Boolean);
  }, [searchQuery, rawSpecialtiesSource]);

  // 3. Process Levels Data (Pagination: 24 items per page)
  const LEVELS_PAGE_SIZE = 24;
  const filteredLevels = useMemo(() => {
    if (!searchQuery.trim()) return ALL_LEVELS_DATA;
    const q = searchQuery.toLowerCase();
    return ALL_LEVELS_DATA.filter((l) => l.toLowerCase().includes(q));
  }, [searchQuery]);

  // 4. Process Companies Data (Grouped by letter, Pagination: 3 letter sections per page)
  const COMPANIES_PAGE_SIZE = 3;
  const rawCompaniesSource = Object.keys(beCompanies).length > 0 ? beCompanies : ALL_COMPANIES_DATA;
  const filteredCompaniesGroups = useMemo(() => {
    let result = [];
    const q = searchQuery.toLowerCase().trim();

    // Determine allowed letters
    let allowedLetters = null;
    if (selectedLetterGroup !== "ALL") {
      const groupObj = LETTER_GROUPS.find((g) => g.label === selectedLetterGroup);
      if (groupObj && groupObj.letters) {
        allowedLetters = groupObj.letters;
      }
    }

    Object.keys(rawCompaniesSource).sort().forEach((letter) => {
      if (allowedLetters && !allowedLetters.includes(letter)) return;
      let list = rawCompaniesSource[letter] || [];
      if (q) {
        list = list.filter((c) => c.toLowerCase().includes(q));
      }
      if (list.length > 0) {
        result.push({ letter, companies: list });
      }
    });

    return result;
  }, [searchQuery, selectedLetterGroup, rawCompaniesSource]);

  // 5. Process Industries Data (Pagination: 12 items per page)
  const INDUSTRIES_PAGE_SIZE = 12;
  const filteredIndustries = useMemo(() => {
    if (!searchQuery.trim()) return ALL_INDUSTRIES_DATA;
    const q = searchQuery.toLowerCase();
    return ALL_INDUSTRIES_DATA.filter(
      (ind) => ind.nameVi.toLowerCase().includes(q) || ind.nameEn.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // 6. Process Locations Data (Pagination: 12 items per page)
  const LOCATIONS_PAGE_SIZE = 12;
  const filteredLocations = useMemo(() => {
    if (!searchQuery.trim()) return ALL_LOCATIONS_DATA;
    const q = searchQuery.toLowerCase();
    return ALL_LOCATIONS_DATA.filter(
      (loc) =>
        loc.nameVi.toLowerCase().includes(q) ||
        loc.nameEn.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Pagination calculation based on active category
  const { totalPages, currentItemsCount, totalItemsCount } = useMemo(() => {
    switch (activeCategory) {
      case "skills": {
        const total = filteredSkills.length;
        return {
          totalPages: Math.ceil(total / SKILLS_PAGE_SIZE) || 1,
          currentItemsCount: Math.min(filteredSkills.length, SKILLS_PAGE_SIZE),
          totalItemsCount: total
        };
      }
      case "specialties": {
        const total = filteredSpecialties.length;
        const totalRoles = filteredSpecialties.reduce((acc, c) => acc + c.items.length, 0);
        return {
          totalPages: Math.ceil(total / SPECIALTIES_PAGE_SIZE) || 1,
          currentItemsCount: Math.min(filteredSpecialties.length, SPECIALTIES_PAGE_SIZE),
          totalItemsCount: totalRoles
        };
      }
      case "levels": {
        const total = filteredLevels.length;
        return {
          totalPages: Math.ceil(total / LEVELS_PAGE_SIZE) || 1,
          currentItemsCount: Math.min(filteredLevels.length, LEVELS_PAGE_SIZE),
          totalItemsCount: total
        };
      }
      case "companies": {
        const totalLetters = filteredCompaniesGroups.length;
        const totalComps = filteredCompaniesGroups.reduce((acc, g) => acc + g.companies.length, 0);
        return {
          totalPages: Math.ceil(totalLetters / COMPANIES_PAGE_SIZE) || 1,
          currentItemsCount: Math.min(totalLetters, COMPANIES_PAGE_SIZE),
          totalItemsCount: totalComps
        };
      }
      case "industries": {
        const total = filteredIndustries.length;
        return {
          totalPages: Math.ceil(total / INDUSTRIES_PAGE_SIZE) || 1,
          currentItemsCount: Math.min(filteredIndustries.length, INDUSTRIES_PAGE_SIZE),
          totalItemsCount: total
        };
      }
      case "locations": {
        const total = filteredLocations.length;
        return {
          totalPages: Math.ceil(total / LOCATIONS_PAGE_SIZE) || 1,
          currentItemsCount: Math.min(filteredLocations.length, LOCATIONS_PAGE_SIZE),
          totalItemsCount: total
        };
      }
      default:
        return { totalPages: 1, currentItemsCount: 0, totalItemsCount: 0 };
    }
  }, [
    activeCategory,
    filteredSkills,
    filteredSpecialties,
    filteredLevels,
    filteredCompaniesGroups,
    filteredIndustries,
    filteredLocations
  ]);

  // Paginated slices
  const paginatedSkills = useMemo(() => {
    const start = (currentPage - 1) * SKILLS_PAGE_SIZE;
    return filteredSkills.slice(start, start + SKILLS_PAGE_SIZE);
  }, [filteredSkills, currentPage]);

  const paginatedSpecialties = useMemo(() => {
    const start = (currentPage - 1) * SPECIALTIES_PAGE_SIZE;
    return filteredSpecialties.slice(start, start + SPECIALTIES_PAGE_SIZE);
  }, [filteredSpecialties, currentPage]);

  const paginatedLevels = useMemo(() => {
    const start = (currentPage - 1) * LEVELS_PAGE_SIZE;
    return filteredLevels.slice(start, start + LEVELS_PAGE_SIZE);
  }, [filteredLevels, currentPage]);

  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * COMPANIES_PAGE_SIZE;
    return filteredCompaniesGroups.slice(start, start + COMPANIES_PAGE_SIZE);
  }, [filteredCompaniesGroups, currentPage]);

  const paginatedIndustries = useMemo(() => {
    const start = (currentPage - 1) * INDUSTRIES_PAGE_SIZE;
    return filteredIndustries.slice(start, start + INDUSTRIES_PAGE_SIZE);
  }, [filteredIndustries, currentPage]);

  const paginatedLocations = useMemo(() => {
    const start = (currentPage - 1) * LOCATIONS_PAGE_SIZE;
    return filteredLocations.slice(start, start + LOCATIONS_PAGE_SIZE);
  }, [filteredLocations, currentPage]);

  return (
    <div className="bg-white min-h-screen pt-20 pb-24 text-gray-800">
      
      {/* Top Breadcrumb & Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-gray-500 py-4 mb-2">
          <Link to="/" className="hover:text-emerald-600 transition-colors">
            {t("home_button", "Trang chủ")}
          </Link>
          <span className="text-gray-300">/</span>
          <Link to="/jobs" className="hover:text-emerald-600 transition-colors">
            {t("jobs_nav", "Việc làm")}
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-800 font-semibold">{getPageTitle()}</span>
        </nav>

        {/* Category Tabs Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none border-b border-gray-100">
          {DIRECTORY_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? "bg-red-50 text-red-600 border border-red-200 shadow-xs font-bold"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-transparent"
                }`}
              >
                <i className={`${cat.icon} text-xs ${isSelected ? "text-red-500" : "text-gray-400"}`}></i>
                <span>{isEn ? cat.labelEn : cat.labelVi}</span>
              </button>
            );
          })}
        </div>

        {/* Screen Header Title matching Screenshot exact font & style */}
        <div className="mb-4 pb-2 border-b border-gray-200">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {getPageTitle()}
          </h1>
        </div>

        {/* Company Quick-Jump Alphabet Bar (Image 5 style: clean inline text links) */}
        {activeCategory === "companies" && (
          <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold text-gray-800">
            {LETTER_GROUPS.map((grp, idx) => {
              const isActive = selectedLetterGroup === grp.label;
              return (
                <React.Fragment key={grp.label}>
                  <button
                    type="button"
                    onClick={() => setSelectedLetterGroup(grp.label)}
                    className={`hover:text-red-600 transition-colors cursor-pointer ${
                      isActive ? "text-red-600 underline font-extrabold" : "text-gray-700"
                    }`}
                  >
                    {grp.label}
                  </button>
                  {idx < LETTER_GROUPS.length - 1 && (
                    <span className="text-gray-400 select-none">-</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* Loading Indicator */}
        {loading && (
          <div className="py-6 text-center text-gray-400 flex items-center justify-center gap-2">
            <i className="fas fa-circle-notch fa-spin text-emerald-600"></i>
            <span className="text-xs font-medium">{isEn ? "Syncing data from server..." : "Đang đồng bộ dữ liệu từ hệ thống..."}</span>
          </div>
        )}

        {/* MAIN DATA RENDERERS */}

        {/* 1. SKILLS (Image 2: 4 columns matrix) */}
        {activeCategory === "skills" && (
          <div>
            {paginatedSkills.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-3.5 py-2">
                {paginatedSkills.map((skill, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleItemClick("skills", skill)}
                    className="text-left text-sm font-medium text-gray-800 hover:text-red-600 hover:underline transition-colors py-1 cursor-pointer truncate"
                    title={skill}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-16 text-center text-gray-400">
                <i className="fas fa-search text-3xl mb-3 text-gray-300"></i>
                <p className="text-sm font-medium">{isEn ? "No skills found matching search." : "Không tìm thấy kỹ năng nào phù hợp."}</p>
              </div>
            )}
          </div>
        )}

        {/* 2. SPECIALTIES (Image 3: Grouped by category with bold headers, 3 columns) */}
        {activeCategory === "specialties" && (
          <div className="space-y-8 py-2">
            {paginatedSpecialties.length > 0 ? (
              paginatedSpecialties.map((cat, catIdx) => (
                <div key={catIdx} className="border-b border-gray-100 pb-6 last:border-b-0">
                  <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    <span>{isEn ? cat.categoryEn : cat.categoryVi}</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3.5 pl-4">
                    {cat.items.map((item, itIdx) => (
                      <button
                        key={itIdx}
                        type="button"
                        onClick={() => handleItemClick("specialties", item)}
                        className="text-left text-sm font-medium text-gray-800 hover:text-red-600 hover:underline transition-colors py-1 cursor-pointer truncate"
                        title={item}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-16 text-center text-gray-400">
                <i className="fas fa-search text-3xl mb-3 text-gray-300"></i>
                <p className="text-sm font-medium">{isEn ? "No specialties found." : "Không tìm thấy chuyên môn nào phù hợp."}</p>
              </div>
            )}
          </div>
        )}

        {/* 3. LEVELS (Image 4: 3 columns matrix) */}
        {activeCategory === "levels" && (
          <div>
            {paginatedLevels.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3.5 py-2">
                {paginatedLevels.map((level, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleItemClick("levels", level)}
                    className="text-left text-sm font-medium text-gray-800 hover:text-red-600 hover:underline transition-colors py-1 cursor-pointer truncate"
                    title={level}
                  >
                    {level}
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-16 text-center text-gray-400">
                <i className="fas fa-search text-3xl mb-3 text-gray-300"></i>
                <p className="text-sm font-medium">{isEn ? "No levels or roles found." : "Không tìm thấy cấp bậc nào phù hợp."}</p>
              </div>
            )}
          </div>
        )}

        {/* 4. COMPANIES (Image 5: Alphabetical letter headers with 2 columns) */}
        {activeCategory === "companies" && (
          <div className="space-y-8 py-2">
            {paginatedCompanies.length > 0 ? (
              paginatedCompanies.map((grp) => (
                <div key={grp.letter} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="w-8 h-8 rounded-lg bg-gray-900 text-white font-extrabold text-sm flex items-center justify-center shadow-xs">
                      {grp.letter}
                    </span>
                    <span className="h-px flex-1 bg-gray-200"></span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-3 pl-2">
                    {grp.companies.map((comp, cIdx) => (
                      <button
                        key={cIdx}
                        type="button"
                        onClick={() => handleItemClick("companies", comp)}
                        className="text-left text-sm font-medium text-gray-800 hover:text-red-600 hover:underline transition-colors py-1 cursor-pointer truncate"
                        title={comp}
                      >
                        {comp}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-16 text-center text-gray-400">
                <i className="fas fa-search text-3xl mb-3 text-gray-300"></i>
                <p className="text-sm font-medium">{isEn ? "No companies found." : "Không tìm thấy công ty nào phù hợp."}</p>
              </div>
            )}
          </div>
        )}

        {/* 5. INDUSTRIES (3 columns with icons and descriptions) */}
        {activeCategory === "industries" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 py-2">
            {paginatedIndustries.map((ind, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleItemClick("industries", isEn ? ind.nameEn : ind.nameVi)}
                className="p-4 rounded-xl border border-gray-200 hover:border-red-400 hover:shadow-md transition-all text-left flex items-center gap-3.5 group bg-white cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center text-lg flex-shrink-0 group-hover:scale-110 transition-transform">
                  <i className={ind.icon}></i>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-gray-800 group-hover:text-red-600 transition-colors truncate">
                    {isEn ? ind.nameEn : ind.nameVi}
                  </h4>
                  <p className="text-[11px] text-gray-400 font-medium">
                    {isEn ? "Explore opportunities in every field" : "Cơ hội việc làm mọi ngành"}
                  </p>
                </div>
                <i className="fas fa-chevron-right text-gray-300 group-hover:text-red-500 text-xs transition-colors"></i>
              </button>
            ))}
          </div>
        )}

        {/* 6. LOCATIONS (3 columns with location info & job counts) */}
        {activeCategory === "locations" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 py-2">
            {paginatedLocations.map((loc, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleItemClick("locations", loc)}
                className="p-4 rounded-xl border border-gray-200 hover:border-emerald-500 hover:shadow-md transition-all text-left flex items-start gap-3.5 group bg-white cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-lg flex-shrink-0 group-hover:scale-110 transition-transform mt-0.5">
                  <i className="fas fa-map-marker-alt"></i>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-gray-800 group-hover:text-emerald-600 transition-colors truncate">
                    {isEn ? loc.nameEn : loc.nameVi}
                  </h4>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* PAGINATION CONTROLS (Numbered pagination matching standard UI) */}
        {totalPages > 1 && (
          <div className="mt-12 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            
            <p className="text-xs font-semibold text-gray-500">
              {isEn ? "Page" : "Trang"}{" "}
              <strong className="text-gray-900 font-bold">{currentPage}</strong>{" "}
              {isEn ? "of" : "trên"}{" "}
              <strong className="text-gray-900 font-bold">{totalPages}</strong>
            </p>

            <div className="flex items-center gap-1.5">
              
              {/* First Page */}
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => {
                  setCurrentPage(1);
                  window.scrollTo({ top: 100, behavior: "smooth" });
                }}
                className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                  currentPage === 1
                    ? "text-gray-300 cursor-not-allowed bg-gray-50"
                    : "text-gray-700 bg-white border border-gray-200 hover:bg-gray-100"
                }`}
                title={isEn ? "First Page" : "Trang đầu"}
              >
                <i className="fas fa-angle-double-left"></i>
              </button>

              {/* Prev Page */}
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(p - 1, 1));
                  window.scrollTo({ top: 100, behavior: "smooth" });
                }}
                className={`px-3 h-8 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  currentPage === 1
                    ? "text-gray-300 cursor-not-allowed bg-gray-50"
                    : "text-gray-700 bg-white border border-gray-200 hover:bg-gray-100"
                }`}
              >
                <i className="fas fa-chevron-left text-[10px]"></i>
                <span className="hidden sm:inline">{isEn ? "Prev" : "Trước"}</span>
              </button>

              {/* Page Numbers */}
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => {
                  if (totalPages <= 7) return true;
                  if (p === 1 || p === totalPages) return true;
                  return Math.abs(p - currentPage) <= 2;
                })
                .map((p, pIdx, arr) => {
                  const isGapBefore = pIdx > 0 && p - arr[pIdx - 1] > 1;
                  const isActive = p === currentPage;
                  return (
                    <React.Fragment key={p}>
                      {isGapBefore && (
                        <span className="px-1 text-gray-400 font-bold text-xs">...</span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentPage(p);
                          window.scrollTo({ top: 100, behavior: "smooth" });
                        }}
                        className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? "bg-red-600 text-white shadow-sm font-extrabold"
                            : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
                        }`}
                      >
                        {p}
                      </button>
                    </React.Fragment>
                  );
                })}

              {/* Next Page */}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(p + 1, totalPages));
                  window.scrollTo({ top: 100, behavior: "smooth" });
                }}
                className={`px-3 h-8 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  currentPage === totalPages
                    ? "text-gray-300 cursor-not-allowed bg-gray-50"
                    : "text-gray-700 bg-white border border-gray-200 hover:bg-gray-100"
                }`}
              >
                <span className="hidden sm:inline">{isEn ? "Next" : "Sau"}</span>
                <i className="fas fa-chevron-right text-[10px]"></i>
              </button>

              {/* Last Page */}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => {
                  setCurrentPage(totalPages);
                  window.scrollTo({ top: 100, behavior: "smooth" });
                }}
                className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                  currentPage === totalPages
                    ? "text-gray-300 cursor-not-allowed bg-gray-50"
                    : "text-gray-700 bg-white border border-gray-200 hover:bg-gray-100"
                }`}
                title={isEn ? "Last Page" : "Trang cuối"}
              >
                <i className="fas fa-angle-double-right"></i>
              </button>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}
