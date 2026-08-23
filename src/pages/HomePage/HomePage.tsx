import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import jobService from 'services/jobService';
import profileService from 'services/profileService';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  // Search State
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [savedJobs, setSavedJobs] = useState<number[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [, setLoading] = useState(false);

  // Initial Mock Jobs matching the image in case backend is empty
  const defaultJobs = [
    {
      id: 1,
      title: 'Senior Java Developer (Spring Boot, Microservices)',
      companyName: 'FPT Software',
      companyLogo: 'https://ui-avatars.com/api/?name=FPT&background=f0fdf4&color=00b14f&size=100&bold=true',
      salary: 'LƯƠNG THỎA THUẬN',
      salaryType: 'orange',
      skills: ['Java', 'Spring Boot', 'Microservices'],
      location: 'Hà Nội',
      postedAgo: '2 ngày trước',
      badge: '',
    },
    {
      id: 2,
      title: 'Frontend Engineer (React/TypeScript)',
      companyName: 'VNG Corporation',
      companyLogo: 'https://ui-avatars.com/api/?name=VNG&background=fff7ed&color=ea580c&size=100&bold=true',
      salary: 'UP TO $2000',
      salaryType: 'green',
      skills: ['ReactJS', 'TypeScript', 'Redux'],
      location: 'Hồ Chí Minh',
      postedAgo: '5 giờ trước',
      badge: 'NEW',
    },
    {
      id: 3,
      title: 'Data Scientist (Python, Machine Learning)',
      companyName: 'Viettel Cyberspace',
      companyLogo: 'https://ui-avatars.com/api/?name=VT&background=fef2f2&color=dc2626&size=100&bold=true',
      salary: 'UP TO 40M VNĐ',
      salaryType: 'green',
      skills: ['Python', 'Machine Learning', 'AI'],
      location: 'Hà Nội',
      postedAgo: '1 ngày trước',
      badge: '',
    },
  ];

  // Employers matching the 6 grid cards
  const topEmployers = [
    { id: 1, name: 'FPT Software', logoText: 'FPT', color: '#00b14f' },
    { id: 2, name: 'VNG Corporation', logoText: 'VNG', color: '#ea580c' },
    { id: 3, name: 'Viettel Group', logoText: 'VT', color: '#dc2626' },
    { id: 4, name: 'VNPT Technology', logoText: 'VNPT', color: '#2563eb' },
    { id: 5, name: 'CMC Global', logoText: 'CMC', color: '#0284c7' },
    { id: 6, name: 'TMA Solutions', logoText: 'TMA', color: '#7c3aed' },
  ];

  // Blog Articles matching Image 3
  const blogArticles = [
    {
      id: 1,
      tag: 'PHỎNG VẤN',
      title: 'Top 20 câu hỏi phỏng vấn Spring Boot thường gặp nhất 2024',
      desc: 'Tổng hợp các câu hỏi từ cơ bản đến nâng cao giúp bạn tự tin chinh phục nhà tuyển dụng trong buổi phỏng vấn Java Backend.',
      date: '12/05/2024',
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 2,
      tag: 'KỸ NĂNG',
      title: 'Lộ trình học ReactJS từ con số 0 đến có việc làm sau 6 tháng',
      desc: 'Hướng dẫn chi tiết từng bước học tập, tài liệu tham khảo và cách xây dựng portfolio để ứng tuyển vị trí Frontend Developer.',
      date: '10/05/2024',
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80',
    },
    {
      id: 3,
      tag: 'ĐỊNH HƯỚNG',
      title: 'Thị trường IT 2024: Cơ hội nào cho Fresher & Junior?',
      desc: 'Phân tích xu hướng tuyển dụng, những ngôn ngữ lập trình được săn đón và lời khuyên cho người mới bắt đầu sự nghiệp.',
      date: '08/05/2024',
      image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
    },
  ];

  useEffect(() => {
    const loadRealJobs = async () => {
      setLoading(true);
      try {
        const res = await jobService.searchJobs('', 'ALL', '', '', '', 0, 3);
        if (res && res.content && res.content.length > 0) {
          const rawJobs = res.content;
          const uniqueCompanyIds = [...new Set(rawJobs.map((j: any) => j.companyId).filter(Boolean))];

          const companyInfos = await Promise.all(
            uniqueCompanyIds.map(async (id: any) => {
              try {
                const comp = await profileService.getCompanyById(id);
                return { id, data: comp };
              } catch {
                return { id, data: null };
              }
            })
          );

          const companyMap: any = {};
          companyInfos.forEach((item) => {
            if (item.data) companyMap[item.id] = item.data;
          });

          const enriched = rawJobs.map((j: any, idx: number) => {
            const comp = companyMap[j.companyId];
            return {
              id: j.id,
              title: j.title,
              companyName: comp?.name || j.companyName || defaultJobs[idx % 3].companyName,
              companyLogo: comp?.logoUrl || defaultJobs[idx % 3].companyLogo,
              salary: j.salary || j.stipend || defaultJobs[idx % 3].salary,
              salaryType: idx === 0 ? 'orange' : 'green',
              skills: j.skills?.map((s: any) => typeof s === 'object' ? s.skillName || s.name : s) || defaultJobs[idx % 3].skills,
              location: j.location || 'Hà Nội',
              postedAgo: '2 ngày trước',
              badge: idx === 1 ? 'NEW' : '',
            };
          });
          setJobs(enriched);
        } else {
          setJobs(defaultJobs);
        }
      } catch (err) {
        setJobs(defaultJobs);
      } finally {
        setLoading(false);
      }
    };
    loadRealJobs();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/student/jobs?keyword=${encodeURIComponent(keyword)}&city=${encodeURIComponent(location)}`);
  };

  const handleTagClick = (tag: string) => {
    setKeyword(tag);
    navigate(`/student/jobs?keyword=${encodeURIComponent(tag)}`);
  };

  const toggleSaveJob = (id: number) => {
    if (savedJobs.includes(id)) {
      setSavedJobs(savedJobs.filter((j) => j !== id));
    } else {
      setSavedJobs([...savedJobs, id]);
    }
  };

  const displayJobs = jobs.length > 0 ? jobs : defaultJobs;

  return (
    <div className="bg-[#f4fcef] min-h-screen text-[#161d16] font-sans antialiased overflow-x-hidden">
      
      {/* Decorative Background Blur */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#00b14f]/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4 pointer-events-none" />
      <div className="absolute top-40 left-0 w-[500px] h-[500px] bg-[#fb7800]/5 rounded-full blur-[100px] -translate-x-1/2 pointer-events-none" />

      {/* ================= HERO SECTION (Image 1) ================= */}
      <section className="w-full pt-12 pb-20 relative z-10 flex flex-col items-center justify-center min-h-[58vh]">
        <div className="max-w-[1200px] mx-auto px-4 w-full text-center flex flex-col items-center">
          
          {/* Hero Main Heading */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#161d16] mb-4 max-w-4xl tracking-tight leading-tight">
            Khám phá{' '}
            <span className="text-[#00b14f] relative inline-block">
              1.500+ Việc làm IT
              <svg 
                className="absolute -bottom-1.5 left-0 w-full text-[#fb7800]" 
                preserveAspectRatio="none" 
                style={{ height: '6px' }} 
                viewBox="0 0 100 10"
              >
                <path d="M0 5 Q 50 10 100 5 Q 50 0 0 5 Z" fill="currentColor" />
              </svg>
            </span>
            <br />
            dành riêng cho bạn
          </h1>

          <p className="text-sm sm:text-base text-[#3d4a3d] max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
            Nền tảng tuyển dụng chuyên biệt dành cho kỹ sư phần mềm, chuyên gia dữ liệu và sinh viên IT tài năng.
          </p>

          {/* Search Box Container */}
          <div className="w-full max-w-4xl bg-white p-2 sm:p-2.5 rounded-2xl shadow-xl flex flex-col md:flex-row gap-2 transition-all duration-300 hover:shadow-2xl border border-gray-100">
            
            {/* Keyword Field */}
            <div className="flex-1 flex items-center bg-[#ffffff] px-4 py-3 rounded-xl border border-gray-100 group focus-within:ring-2 focus-within:ring-[#00b14f] transition-all">
              <i className="fas fa-search text-gray-400 mr-3 text-sm group-focus-within:text-[#00b14f]"></i>
              <input
                type="text"
                className="w-full bg-transparent border-none outline-none text-sm text-gray-900 placeholder:text-gray-400 font-medium"
                placeholder="Từ khóa, Chức danh, Kỹ năng (VD: Java, React...)"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
              />
            </div>

            {/* Location Dropdown */}
            <div className="w-full md:w-64 flex items-center bg-[#ffffff] px-4 py-3 rounded-xl border border-gray-100 relative cursor-pointer group hover:bg-gray-50 transition-colors">
              <i className="fas fa-map-marker-alt text-gray-400 mr-2.5 text-sm group-hover:text-[#00b14f]"></i>
              <select
                className="w-full bg-transparent border-none outline-none text-sm text-gray-800 font-medium appearance-none cursor-pointer pr-6"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option value="">Tất cả địa điểm</option>
                <option value="Hà Nội">Hà Nội</option>
                <option value="Hồ Chí Minh">Hồ Chí Minh</option>
                <option value="Đà Nẵng">Đà Nẵng</option>
              </select>
              <i className="fas fa-chevron-down absolute right-4 text-xs text-gray-400 pointer-events-none"></i>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSearch}
              className="bg-[#00b14f] hover:bg-[#008c3e] text-white font-bold text-sm px-8 py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer"
            >
              <span>Tìm kiếm</span>
            </button>
          </div>

          {/* Trending Tech Tags */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-gray-500 uppercase font-bold tracking-wider mr-1">
              XU HƯỚNG:
            </span>
            {['Java', 'ReactJS', '.NET', 'Tester', 'Python'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagClick(tag)}
                className="px-4 py-1.5 bg-[#dde5d9]/60 hover:bg-[#00b14f]/15 hover:text-[#00b14f] text-[#3d4a3d] font-medium rounded-full transition-colors cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* ================= SECTION 1: VIỆC LÀM TỐT NHẤT (Image 2) ================= */}
      <section className="w-full py-14 bg-[#eef6ea] relative">
        <div className="max-w-[1200px] mx-auto px-4">
          
          {/* Header Row */}
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#161d16] flex items-center gap-2.5">
                <span>Việc làm tốt nhất</span>
                <span className="bg-red-100 text-red-600 text-[11px] px-2.5 py-0.5 rounded-full uppercase tracking-wider font-extrabold">
                  HOT
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Cơ hội tuyệt vời từ các công ty công nghệ hàng đầu
              </p>
            </div>

            <Link
              to="/student/jobs"
              className="hidden md:flex items-center gap-1.5 text-sm font-bold text-[#00b14f] hover:text-[#008c3e] transition-colors group"
            >
              <span>Xem tất cả</span>
              <i className="fas fa-arrow-right text-xs group-hover:translate-x-1 transition-transform"></i>
            </Link>
          </div>

          {/* 3 Job Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayJobs.slice(0, 3).map((job) => {
              const isSaved = savedJobs.includes(job.id);
              return (
                <div
                  key={job.id}
                  className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden h-full border border-gray-100"
                >
                  {/* Top Decorative Green Line on Hover */}
                  <div className="absolute top-0 left-0 w-full h-1 bg-[#00b14f] transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />

                  <div>
                    {/* Card Header: Logo & Badge/Save */}
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 p-2 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <img
                          src={job.companyLogo}
                          alt={job.companyName}
                          className="w-full h-full object-contain rounded-lg"
                        />
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <span
                          className={`text-[11px] px-2.5 py-1 rounded-md uppercase font-bold tracking-wide ${
                            job.salaryType === 'orange'
                              ? 'bg-amber-50 text-amber-700 border border-amber-100'
                              : 'bg-emerald-50 text-[#00b14f] border border-emerald-100'
                          }`}
                        >
                          {job.salary}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSaveJob(job.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
                          title="Lưu tin"
                        >
                          <i className={`${isSaved ? 'fas text-red-500' : 'far'} fa-heart text-base`}></i>
                        </button>
                      </div>
                    </div>

                    {/* Job Title */}
                    <Link to={`/student/jobs/${job.id}`}>
                      <h3 className="text-base font-bold text-gray-900 group-hover:text-[#00b14f] transition-colors line-clamp-1 mb-1">
                        {job.title}
                      </h3>
                    </Link>

                    {/* Company Name */}
                    <p className="text-xs font-semibold text-gray-500 mb-4 line-clamp-1">
                      {job.companyName}
                    </p>

                    {/* Tech Skill Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {job.skills?.slice(0, 3).map((skill: string, idx: number) => (
                        <span
                          key={idx}
                          className="bg-[#dde5d9]/60 text-gray-700 text-[11px] font-medium px-3 py-1 rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer: Meta */}
                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-100 text-xs text-gray-500">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1.5">
                        <i className="fas fa-map-marker-alt text-gray-400 text-[11px]"></i>
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <i className="far fa-clock text-gray-400 text-[11px]"></i>
                        {job.postedAgo}
                      </span>
                    </div>

                    {job.badge && (
                      <span className="bg-[#ffd9dd] text-[#af294c] text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                        {job.badge}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile view all link */}
          <div className="mt-8 flex justify-center md:hidden">
            <Link
              to="/student/jobs"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-[#00b14f] text-[#00b14f] font-bold text-xs rounded-xl hover:bg-[#00b14f] hover:text-white transition-colors"
            >
              Xem thêm việc làm
            </Link>
          </div>

        </div>
      </section>

      {/* ================= SECTION 2: NHÀ TUYỂN DỤNG HÀNG ĐẦU (Image 2) ================= */}
      <section className="w-full py-16 bg-white relative overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4">
          
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#161d16] mb-2">
              Nhà tuyển dụng hàng đầu
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 font-normal">
              Hàng trăm doanh nghiệp tin tưởng IT-Job để tìm kiếm nhân tài
            </p>
          </div>

          {/* 6 Logo Grid Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {topEmployers.map((emp) => (
              <Link
                key={emp.id}
                to={`/companies`}
                className="bg-white border border-gray-200/80 rounded-2xl p-5 flex flex-col items-center justify-center aspect-square hover:shadow-md hover:border-[#00b14f]/50 transition-all group"
              >
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center font-extrabold text-lg text-white shadow-sm group-hover:scale-105 transition-transform"
                  style={{ backgroundColor: emp.color }}
                >
                  {emp.logoText}
                </div>
                <span className="text-xs font-bold text-gray-700 group-hover:text-[#00b14f] mt-3 text-center truncate w-full">
                  {emp.name}
                </span>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* ================= SECTION 3: CẨM NANG NGHỀ NGHIỆP (Image 3) ================= */}
      <section className="w-full py-16 bg-[#eef6ea]">
        <div className="max-w-[1200px] mx-auto px-4">
          
          {/* Header Row */}
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#161d16]">
                Cẩm nang nghề nghiệp
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                Kinh nghiệm phỏng vấn và phát triển sự nghiệp IT
              </p>
            </div>

            <Link
              to="/interview-practice"
              className="hidden md:flex items-center gap-1.5 text-sm font-bold text-[#00b14f] hover:text-[#008c3e] transition-colors group"
            >
              <span>Đọc thêm</span>
              <i className="fas fa-arrow-right text-xs group-hover:translate-x-1 transition-transform"></i>
            </Link>
          </div>

          {/* 3 Blog Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogArticles.map((article) => (
              <div
                key={article.id}
                className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
              >
                {/* Thumbnail with Pill Tag */}
                <div className="w-full h-48 relative overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-md text-gray-900 text-[11px] font-bold tracking-wider uppercase shadow-sm">
                    {article.tag}
                  </div>
                </div>

                {/* Article Content */}
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-base font-bold text-gray-900 group-hover:text-[#00b14f] transition-colors line-clamp-2 mb-2 leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mb-4 leading-relaxed">
                    {article.desc}
                  </p>
                  <div className="mt-auto flex items-center text-gray-400 text-xs font-medium">
                    <i className="far fa-calendar-alt mr-2 text-[11px]"></i>
                    <span>{article.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ================= SECTION 4: FOOTER (Image 3) ================= */}
      <footer className="w-full bg-[#e8f0e4] py-14 border-t border-gray-200/60">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
            
            {/* Col 1: Brand */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-[#00b14f] flex items-center justify-center text-white text-sm shadow">
                  <i className="fas fa-terminal"></i>
                </div>
                <span className="font-extrabold text-xl text-[#00b14f] tracking-tight">IT-Job</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed mb-4">
                Nền tảng kết nối nhân tài IT hàng đầu cho sinh viên và chuyên gia công nghệ tại Việt Nam.
              </p>
              <div className="flex gap-3 text-[#00b14f]">
                <a href="#" className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm hover:bg-[#00b14f] hover:text-white transition-colors">
                  <i className="fas fa-share-alt text-xs"></i>
                </a>
                <a href="#" className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm hover:bg-[#00b14f] hover:text-white transition-colors">
                  <i className="fas fa-globe text-xs"></i>
                </a>
                <a href="#" className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm hover:bg-[#00b14f] hover:text-white transition-colors">
                  <i className="fas fa-envelope text-xs"></i>
                </a>
              </div>
            </div>

            {/* Col 2: Về IT-Job */}
            <div>
              <h4 className="font-bold text-sm text-gray-900 mb-3">Về IT-Job</h4>
              <ul className="space-y-2 text-xs text-gray-600">
                <li><a href="#" className="hover:text-[#00b14f] transition-colors">Giới thiệu</a></li>
                <li><a href="#" className="hover:text-[#00b14f] transition-colors">Tin tuyển dụng</a></li>
                <li><a href="#" className="hover:text-[#00b14f] transition-colors">Liên hệ</a></li>
                <li><a href="#" className="hover:text-[#00b14f] transition-colors">Hỏi đáp</a></li>
              </ul>
            </div>

            {/* Col 3: Chính sách */}
            <div>
              <h4 className="font-bold text-sm text-gray-900 mb-3">Chính sách</h4>
              <ul className="space-y-2 text-xs text-gray-600">
                <li><a href="#" className="hover:text-[#00b14f] transition-colors">Quy định bảo mật</a></li>
                <li><a href="#" className="hover:text-[#00b14f] transition-colors">Thỏa thuận sử dụng</a></li>
                <li><a href="#" className="hover:text-[#00b14f] transition-colors">Giải quyết tranh chấp</a></li>
                <li><a href="#" className="hover:text-[#00b14f] transition-colors">Quy chế hoạt động</a></li>
              </ul>
            </div>

            {/* Col 4: Liên hệ */}
            <div>
              <h4 className="font-bold text-sm text-gray-900 mb-3">Liên hệ</h4>
              <div className="space-y-2 text-xs text-gray-600">
                <p className="flex items-center gap-2">
                  <i className="fas fa-phone-alt text-[#00b14f] text-[11px]"></i>
                  <span>0123 456 789</span>
                </p>
                <p className="flex items-center gap-2">
                  <i className="fas fa-envelope text-[#00b14f] text-[11px]"></i>
                  <span>contact@it-job.edu.vn</span>
                </p>
                <p className="flex items-center gap-2">
                  <i className="fas fa-map-marker-alt text-[#00b14f] text-[11px]"></i>
                  <span>Hà Đông, Hà Nội</span>
                </p>
              </div>
            </div>

          </div>

          {/* Copyright Bottom */}
          <div className="pt-6 border-t border-gray-300/60 text-center text-xs text-gray-500 font-medium">
            © 2024 IT-Job. All rights reserved. Designed for IT Excellence.
          </div>
        </div>
      </footer>

    </div>
  );
};

export default HomePage;
