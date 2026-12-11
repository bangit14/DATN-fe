// Directory data for every industry. Real companies, skills and specialties from the backend are merged in by JobDirectory.

export const DIRECTORY_CATEGORIES = [
  { id: "skills", labelVi: "Việc làm theo kỹ năng", labelEn: "Jobs by Skill", icon: "fas fa-check-circle" },
  { id: "specialties", labelVi: "Việc làm theo chuyên môn", labelEn: "Jobs by Specialty", icon: "fas fa-briefcase" },
  { id: "levels", labelVi: "Việc làm theo cấp bậc / hình thức", labelEn: "Jobs by Level & Type", icon: "fas fa-user-graduate" },
  { id: "industries", labelVi: "Việc làm theo ngành nghề", labelEn: "Jobs by Industry", icon: "fas fa-industry" },
  { id: "locations", labelVi: "Việc làm theo thành phố", labelEn: "Jobs by Location", icon: "fas fa-map-marker-alt" },
  { id: "companies", labelVi: "Việc làm theo tên công ty", labelEn: "Jobs by Company", icon: "fas fa-building" },
];

export const ALL_SKILLS_DATA = ["3ds Max", "5S / Kaizen", "Adobe Illustrator", "Adobe InDesign", "Adobe Photoshop", "Adobe Premiere", "After Effects", "An toàn lao động", "AutoCAD", "Barista", "BIM", "Bán hàng B2B", "Bán hàng B2C", "Bán hàng online", "Báo cáo số liệu", "Báo cáo tài chính", "Bảo hiểm xã hội", "Bảo trì thiết bị", "C&B (Lương thưởng phúc lợi)", "Canva", "CapCut", "CATIA", "Chuẩn mực kế toán VAS", "Chăm sóc bệnh nhân", "Chăm sóc khách hàng", "Chăm sóc đại lý", "Chẩn đoán hình ảnh", "Chụp ảnh", "Chứng chỉ ACCA", "Chứng chỉ CPA", "Chứng từ xuất nhập khẩu", "Content Marketing", "Copywriting", "Digital Marketing", "Dinh dưỡng", "Dược lâm sàng", "Dự toán công trình", "Dựng phim", "E-learning", "Email Marketing", "Facebook Ads", "Fast Accounting", "Gia sư", "Giao nhận (Forwarding)", "Giao tiếp", "Giám sát thi công", "Giải quyết vấn đề", "Giảng dạy mầm non", "Giảng dạy tiếng Anh", "Giảng dạy tiểu học", "GMP / GSP", "Google Ads", "Google Workspace", "Hành chính văn phòng", "Hướng dẫn viên du lịch", "Hệ thống điện công nghiệp", "IELTS", "IFRS", "Incoterms", "ISO 9001", "Java", "JavaScript", "Kiểm thử phần mềm", "Kiểm toán nội bộ", "KOL / KOC Marketing", "Kế toán công nợ", "Kế toán kho", "Kế toán thuế", "Kế toán tổng hợp", "Kết cấu công trình", "Lean Manufacturing", "Luật lao động", "Luật đất đai", "Luật đầu tư", "Làm việc nhóm", "Lãnh đạo", "Lập kế hoạch cung ứng", "Lập kế hoạch kinh doanh", "Lập kế hoạch sản xuất", "Lập ngân sách", "Lễ tân", "Lễ tân khách sạn", "Marketing Automation", "MEP", "Microsoft Excel", "Microsoft PowerPoint", "Microsoft Word", "MISA", "Mua hàng (Purchasing)", "Mua sắm hành chính", "Nghiên cứu thị trường", "Nhập liệu", "NodeJS", "Nấu ăn / Bếp", "Pha chế (Bartender)", "Pháp chế ngân hàng", "Phát triển thị trường", "Phân tích nghiệp vụ (BA)", "Phân tích tài chính", "Phục vụ nhà hàng", "PLC", "Power BI", "Python", "Quan hệ công chúng (PR)", "Quay phim", "Quản lý buồng phòng", "Quản lý chất lượng (QC)", "Quản lý doanh số", "Quản lý dòng tiền", "Quản lý dự án xây dựng", "Quản lý F&B", "Quản lý hồ sơ", "Quản lý key account", "Quản lý kho", "Quản lý kênh phân phối", "Quản lý lịch làm việc", "Quản lý lớp học", "Quản lý nhà hàng", "Quản lý nhà thuốc", "Quản lý thời gian", "Quản lý tồn kho", "Quản trị mạng", "Quản trị rủi ro", "ReactJS", "Revit", "SAP FI/CO", "SketchUp", "Social Media", "SolidWorks", "Soạn thảo hợp đồng", "Soạn thảo văn bản", "SQL", "Sơ cấp cứu", "Sở hữu trí tuệ", "Telesales", "Thiết kế bao bì", "Thiết kế bài giảng", "Thiết kế cơ khí", "Thiết kế kiến trúc", "Thiết kế nội thất", "Thiết kế thời trang", "Thiết kế đồ hoạ", "Thuyết trình", "Thích nghi", "Thư ký / Trợ lý", "Thẩm định tín dụng", "Thủ tục hải quan", "TikTok Ads", "Tiếng Hàn", "Tiếng Nhật", "Tiếng Trung", "TOEIC", "Trade Marketing", "Trình dược viên", "Tuyển dụng", "Tuân thủ pháp luật", "Tư duy phản biện", "Tư vấn bán hàng", "Tư vấn pháp luật doanh nghiệp", "Tư vấn tuyển sinh", "Tố tụng", "Tổ chức sự kiện", "Viết kịch bản video", "Văn hoá doanh nghiệp", "Vận hành máy CNC", "Vật lý trị liệu", "Vẽ minh hoạ", "Xuất nhập khẩu", "Xây dựng thương hiệu", "Xét nghiệm", "Xử lý khiếu nại", "Điều dưỡng", "Điều hành tour", "Điều phối vận tải", "Điện lạnh / HVAC", "Đo đạc / Trắc địa", "Đàm phán", "Đào tạo kỹ năng mềm", "Đào tạo nội bộ", "Đánh giá hiệu suất (KPI)", "Đăng ký thuốc", "Đảm bảo chất lượng (QA)", "Đặt phòng / Booking"];

export const ALL_SPECIALTIES_DATA = [
  { categoryVi: "Kế toán / Tài chính", categoryEn: "Accounting & Finance", items: ["Kế toán tổng hợp", "Kế toán thuế", "Kế toán trưởng", "Kiểm toán viên", "Chuyên viên phân tích tài chính", "Giao dịch viên ngân hàng", "Chuyên viên tín dụng"] },
  { categoryVi: "Kinh doanh / Bán hàng", categoryEn: "Sales", items: ["Nhân viên kinh doanh", "Tư vấn bán hàng", "Telesales", "Quản lý khu vực", "Giám sát bán hàng", "Trưởng phòng kinh doanh"] },
  { categoryVi: "Marketing / Truyền thông", categoryEn: "Marketing & Communications", items: ["Chuyên viên Digital Marketing", "Content Writer", "Chuyên viên PR", "Brand Manager", "Trade Marketing", "Social Media Executive"] },
  { categoryVi: "Nhân sự / Hành chính", categoryEn: "HR & Administration", items: ["Chuyên viên tuyển dụng", "Chuyên viên C&B", "Chuyên viên đào tạo", "Nhân viên hành chính", "Lễ tân", "Thư ký / Trợ lý giám đốc"] },
  { categoryVi: "Kỹ thuật / Sản xuất", categoryEn: "Engineering & Manufacturing", items: ["Kỹ sư cơ khí", "Kỹ sư điện", "Kỹ thuật viên bảo trì", "Nhân viên QC", "Quản đốc xưởng", "Kỹ sư tự động hoá"] },
  { categoryVi: "Xây dựng / Kiến trúc", categoryEn: "Construction & Architecture", items: ["Kiến trúc sư", "Kỹ sư kết cấu", "Kỹ sư dự toán", "Giám sát công trình", "Thiết kế nội thất", "Chỉ huy trưởng công trình"] },
  { categoryVi: "Y tế / Dược", categoryEn: "Healthcare & Pharmacy", items: ["Điều dưỡng", "Dược sĩ", "Trình dược viên", "Kỹ thuật viên xét nghiệm", "Bác sĩ đa khoa", "Chuyên viên dinh dưỡng"] },
  { categoryVi: "Giáo dục / Đào tạo", categoryEn: "Education & Training", items: ["Giáo viên tiếng Anh", "Giáo viên mầm non", "Trợ giảng", "Tư vấn tuyển sinh", "Chuyên viên đào tạo nội bộ"] },
  { categoryVi: "Nhà hàng / Khách sạn / Du lịch", categoryEn: "Hospitality & Tourism", items: ["Lễ tân khách sạn", "Đầu bếp", "Barista / Bartender", "Quản lý nhà hàng", "Hướng dẫn viên du lịch", "Điều hành tour"] },
  { categoryVi: "Logistics / Xuất nhập khẩu", categoryEn: "Logistics", items: ["Nhân viên xuất nhập khẩu", "Nhân viên chứng từ", "Quản lý kho", "Điều phối vận tải", "Nhân viên mua hàng"] },
  { categoryVi: "Thiết kế / Sáng tạo", categoryEn: "Design & Creative", items: ["Thiết kế đồ hoạ", "Dựng phim / Video Editor", "Nhiếp ảnh gia", "Thiết kế thời trang", "Hoạ sĩ minh hoạ"] },
  { categoryVi: "Luật / Pháp lý", categoryEn: "Legal", items: ["Chuyên viên pháp chế", "Luật sư", "Trợ lý luật sư", "Chuyên viên tuân thủ"] },
  { categoryVi: "Chăm sóc khách hàng", categoryEn: "Customer Service", items: ["Nhân viên chăm sóc khách hàng", "Tổng đài viên", "Trưởng nhóm CSKH"] },
  { categoryVi: "Công nghệ thông tin", categoryEn: "Information Technology", items: ["Lập trình viên", "Kiểm thử phần mềm", "Phân tích nghiệp vụ (BA)", "Quản trị hệ thống", "Chuyên viên dữ liệu"] },
];

export const ALL_LEVELS_DATA = ["Thực tập sinh", "Mới tốt nghiệp", "Nhân viên", "Chuyên viên", "Chuyên viên cao cấp", "Trưởng nhóm", "Giám sát", "Trưởng phòng", "Phó giám đốc", "Giám đốc", "Làm bán thời gian", "Làm theo ca", "Cộng tác viên", "Làm việc từ xa", "Lao động phổ thông", "Công nhân kỹ thuật"];

// Only companies that really hire on ViecHub: JobDirectory fills this from the backend.
export const ALL_COMPANIES_DATA = {};

export const ALL_INDUSTRIES_DATA = [
  { nameVi: "Kế toán / Kiểm toán", nameEn: "Accounting & Audit", icon: "fas fa-calculator" },
  { nameVi: "Marketing / Truyền thông / Quảng cáo", nameEn: "Marketing & Communications", icon: "fas fa-bullhorn" },
  { nameVi: "Bán hàng / Kinh doanh", nameEn: "Sales & Business Development", icon: "fas fa-handshake" },
  { nameVi: "Nhân sự / Tuyển dụng", nameEn: "Human Resources", icon: "fas fa-users" },
  { nameVi: "Hành chính / Văn phòng", nameEn: "Administration & Office", icon: "fas fa-folder-open" },
  { nameVi: "Luật / Pháp lý", nameEn: "Legal", icon: "fas fa-balance-scale" },
  { nameVi: "Cơ khí / Điện / Kỹ thuật", nameEn: "Mechanical & Electrical Engineering", icon: "fas fa-cogs" },
  { nameVi: "Xây dựng / Kiến trúc", nameEn: "Construction & Architecture", icon: "fas fa-hard-hat" },
  { nameVi: "Dược phẩm / Thiết bị y tế", nameEn: "Pharmaceuticals & Medical Devices", icon: "fas fa-pills" },
  { nameVi: "Nhà hàng / Khách sạn / Du lịch", nameEn: "Hospitality & Tourism", icon: "fas fa-concierge-bell" },
  { nameVi: "Nông nghiệp / Thực phẩm", nameEn: "Agriculture & Food", icon: "fas fa-seedling" },
  { nameVi: "Dệt may / Thời trang", nameEn: "Textiles & Fashion", icon: "fas fa-tshirt" },
  { nameVi: "Năng lượng / Môi trường", nameEn: "Energy & Environment", icon: "fas fa-solar-panel" },
  { nameVi: "Báo chí / Xuất bản / Nội dung", nameEn: "Media & Publishing", icon: "fas fa-newspaper" },
  { nameVi: "Thiết kế / Nghệ thuật", nameEn: "Design & Arts", icon: "fas fa-palette" },
  { nameVi: "Chăm sóc khách hàng", nameEn: "Customer Service", icon: "fas fa-headset" },
  { nameVi: "Vận tải / Hàng không / Hàng hải", nameEn: "Transport, Aviation & Maritime", icon: "fas fa-plane" },
  { nameVi: "Ô tô / Xe máy", nameEn: "Automotive", icon: "fas fa-car" },
  { nameVi: "Công nghệ thông tin", nameEn: "Information Technology", icon: "fas fa-laptop-code" },
  { nameVi: "Hoá chất / Vật liệu", nameEn: "Chemicals & Materials", icon: "fas fa-flask" },
];

export const ALL_LOCATIONS_DATA = [
  { nameVi: "Hà Nội", nameEn: "Hanoi" },
  { nameVi: "TP. Hồ Chí Minh", nameEn: "Ho Chi Minh City" },
  { nameVi: "Đà Nẵng", nameEn: "Da Nang" },
  { nameVi: "Hải Phòng", nameEn: "Hai Phong" },
  { nameVi: "Cần Thơ", nameEn: "Can Tho" },
  { nameVi: "Bình Dương", nameEn: "Binh Duong" },
  { nameVi: "Đồng Nai", nameEn: "Dong Nai" },
  { nameVi: "Bắc Ninh", nameEn: "Bac Ninh" },
  { nameVi: "Quảng Ninh", nameEn: "Quang Ninh" },
  { nameVi: "Khánh Hòa", nameEn: "Khanh Hoa" },
  { nameVi: "Thừa Thiên Huế", nameEn: "Hue" },
  { nameVi: "Nghệ An", nameEn: "Nghe An" },
  { nameVi: "Thanh Hóa", nameEn: "Thanh Hoa" },
  { nameVi: "Lâm Đồng", nameEn: "Lam Dong" },
  { nameVi: "Bà Rịa - Vũng Tàu", nameEn: "Ba Ria - Vung Tau" },
  { nameVi: "Làm việc từ xa", nameEn: "Remote" },
];

// The home page's category tree: parent -> "searched a lot" -> groups -> job titles. Every leaf is a search keyword.
export const CATEGORY_TREE = [
  { vi: "Kinh doanh / Bán hàng", en: "Sales & Business", keyword: "Kinh doanh",
    popular: ["Nhân viên kinh doanh", "Nhân viên bán hàng", "Tư vấn bán hàng", "Telesales", "Sales Admin", "Sales Online"],
    groups: [
      { name: "Sales Logistics / Xuất nhập khẩu", items: ["Sales Logistics", "Kinh doanh chuyển phát nhanh", "Sales xuất nhập khẩu"] },
      { name: "Sales Bất động sản", items: ["Môi giới bất động sản", "Sales dự án", "Tư vấn căn hộ"] },
      { name: "Sales Xây dựng / Nội thất", items: ["Kinh doanh vật liệu xây dựng", "Kinh doanh nội thất"] },
      { name: "Quản lý bán hàng", items: ["Giám sát bán hàng", "Quản lý khu vực", "Trưởng phòng kinh doanh", "Quản lý cửa hàng"] },
    ] },
  { vi: "Marketing / PR / Quảng cáo", en: "Marketing, PR & Advertising", keyword: "Marketing",
    popular: ["Digital Marketing", "Content Marketing", "Facebook Ads", "SEO", "Social Media", "Trade Marketing"],
    groups: [
      { name: "Digital Marketing", items: ["Performance Marketing", "Google Ads", "TikTok Ads", "Email Marketing"] },
      { name: "Nội dung", items: ["Content Writer", "Copywriter", "Biên tập viên", "Viết kịch bản video"] },
      { name: "Thương hiệu / PR", items: ["Brand Manager", "Chuyên viên PR", "Tổ chức sự kiện"] },
      { name: "Nghiên cứu thị trường", items: ["Market Research", "Phân tích dữ liệu marketing"] },
    ] },
  { vi: "Chăm sóc khách hàng / Vận hành", en: "Customer Service & Operations", keyword: "Chăm sóc khách hàng",
    popular: ["Nhân viên chăm sóc khách hàng", "Tổng đài viên", "Customer Success", "Nhân viên vận hành"],
    groups: [
      { name: "Chăm sóc khách hàng", items: ["CSKH qua điện thoại", "CSKH online", "Trưởng nhóm CSKH"] },
      { name: "Vận hành", items: ["Điều phối đơn hàng", "Vận hành sàn thương mại điện tử", "Quản lý vận hành"] },
    ] },
  { vi: "Nhân sự / Hành chính / Pháp chế", en: "HR, Admin & Legal", keyword: "Nhân sự",
    popular: ["Chuyên viên tuyển dụng", "Nhân viên hành chính", "Chuyên viên C&B", "Lễ tân", "Thư ký"],
    groups: [
      { name: "Nhân sự", items: ["Tuyển dụng", "C&B", "Đào tạo và phát triển", "HRBP"] },
      { name: "Hành chính / Văn phòng", items: ["Hành chính văn phòng", "Trợ lý giám đốc", "Văn thư lưu trữ"] },
      { name: "Pháp chế", items: ["Chuyên viên pháp chế", "Luật sư", "Chuyên viên tuân thủ"] },
    ] },
  { vi: "Kế toán / Tài chính / Ngân hàng", en: "Accounting, Finance & Banking", keyword: "Kế toán",
    popular: ["Kế toán tổng hợp", "Kế toán thuế", "Kế toán công nợ", "Kiểm toán", "Giao dịch viên"],
    groups: [
      { name: "Kế toán", items: ["Kế toán kho", "Kế toán nội bộ", "Kế toán trưởng"] },
      { name: "Kiểm toán", items: ["Kiểm toán viên", "Kiểm toán nội bộ"] },
      { name: "Ngân hàng", items: ["Chuyên viên tín dụng", "Chuyên viên quan hệ khách hàng", "Thẩm định tín dụng"] },
      { name: "Tài chính / Đầu tư", items: ["Phân tích tài chính", "Chuyên viên đầu tư", "Quản lý dòng tiền"] },
    ] },
  { vi: "Công nghệ thông tin", en: "Information Technology", keyword: "Công nghệ thông tin",
    popular: ["Lập trình viên", "Kiểm thử phần mềm", "Business Analyst", "IT Helpdesk", "Chuyên viên dữ liệu"],
    groups: [
      { name: "Phát triển phần mềm", items: ["Java", "ReactJS", "NodeJS", "Python", "Mobile"] },
      { name: "Dữ liệu", items: ["Data Analyst", "Data Engineer", "Power BI"] },
      { name: "Hạ tầng", items: ["Quản trị mạng", "Quản trị hệ thống", "DevOps"] },
    ] },
  { vi: "Sản xuất / Kỹ thuật", en: "Manufacturing & Engineering", keyword: "Sản xuất",
    popular: ["Nhân viên QC", "Kỹ sư cơ khí", "Kỹ thuật viên bảo trì", "Kỹ sư điện", "Vận hành máy CNC"],
    groups: [
      { name: "Quản lý sản xuất", items: ["Quản đốc xưởng", "Kế hoạch sản xuất", "Lean / 5S"] },
      { name: "Chất lượng", items: ["QA", "QC", "ISO 9001"] },
      { name: "Cơ điện", items: ["Điện công nghiệp", "PLC / Tự động hoá", "Điện lạnh / HVAC"] },
    ] },
  { vi: "Xây dựng / Kiến trúc", en: "Construction & Architecture", keyword: "Xây dựng",
    popular: ["Kỹ sư xây dựng", "Giám sát công trình", "Kiến trúc sư", "Kỹ sư dự toán", "Kỹ sư MEP"],
    groups: [
      { name: "Thiết kế", items: ["Thiết kế kiến trúc", "Thiết kế nội thất", "BIM / Revit"] },
      { name: "Thi công", items: ["Chỉ huy trưởng", "Kỹ sư kết cấu", "Đo đạc / Trắc địa"] },
      { name: "Quản lý dự án", items: ["Quản lý dự án xây dựng", "Hồ sơ thanh quyết toán"] },
    ] },
  { vi: "Giáo dục / Đào tạo", en: "Education & Training", keyword: "Giáo viên",
    popular: ["Giáo viên tiếng Anh", "Giáo viên mầm non", "Trợ giảng", "Tư vấn tuyển sinh", "Gia sư"],
    groups: [
      { name: "Giảng dạy", items: ["Giáo viên tiểu học", "Giáo viên THCS / THPT", "Giảng viên đại học"] },
      { name: "Ngoại ngữ", items: ["IELTS", "Tiếng Nhật", "Tiếng Hàn", "Tiếng Trung"] },
      { name: "Đào tạo doanh nghiệp", items: ["Đào tạo nội bộ", "Thiết kế bài giảng", "E-learning"] },
    ] },
  { vi: "Nhà hàng / Khách sạn / Du lịch", en: "Hospitality & Tourism", keyword: "Nhà hàng",
    popular: ["Đầu bếp", "Phục vụ", "Lễ tân khách sạn", "Barista", "Hướng dẫn viên du lịch"],
    groups: [
      { name: "Nhà hàng / F&B", items: ["Quản lý nhà hàng", "Pha chế", "Phụ bếp"] },
      { name: "Khách sạn", items: ["Buồng phòng", "Đặt phòng / Booking", "Quản lý khách sạn"] },
      { name: "Du lịch", items: ["Điều hành tour", "Sales tour", "Vé máy bay"] },
    ] },
  { vi: "Vận tải / Logistics / Xuất nhập khẩu", en: "Transport, Logistics & Trade", keyword: "Logistics",
    popular: ["Nhân viên xuất nhập khẩu", "Nhân viên chứng từ", "Quản lý kho", "Thủ tục hải quan", "Mua hàng"],
    groups: [
      { name: "Xuất nhập khẩu", items: ["Chứng từ xuất nhập khẩu", "Giao nhận (Forwarding)", "Khai báo hải quan"] },
      { name: "Kho vận", items: ["Thủ kho", "Kế hoạch cung ứng", "Quản lý tồn kho"] },
      { name: "Vận tải", items: ["Điều phối vận tải", "Tài xế", "Giao hàng"] },
    ] },
  { vi: "Y tế / Dược", en: "Healthcare & Pharmacy", keyword: "Y tế",
    popular: ["Điều dưỡng", "Dược sĩ", "Trình dược viên", "Kỹ thuật viên xét nghiệm"],
    groups: [
      { name: "Khám chữa bệnh", items: ["Bác sĩ đa khoa", "Bác sĩ răng hàm mặt", "Vật lý trị liệu"] },
      { name: "Dược", items: ["Dược sĩ nhà thuốc", "Đăng ký thuốc", "Quản lý nhà thuốc"] },
    ] },
  { vi: "Thiết kế / Sáng tạo", en: "Design & Creative", keyword: "Thiết kế",
    popular: ["Thiết kế đồ hoạ", "Video Editor", "Thiết kế nội thất", "UI/UX"],
    groups: [
      { name: "Đồ hoạ", items: ["Thiết kế bao bì", "Vẽ minh hoạ", "Motion Graphic"] },
      { name: "Hình ảnh / Video", items: ["Quay phim", "Chụp ảnh", "Dựng phim"] },
      { name: "Thời trang", items: ["Thiết kế thời trang", "Rập mẫu"] },
    ] },
  { vi: "Bất động sản", en: "Real Estate", keyword: "Bất động sản",
    popular: ["Môi giới bất động sản", "Quản lý tòa nhà", "Chuyên viên pháp lý dự án"],
    groups: [
      { name: "Kinh doanh", items: ["Sales dự án", "Cho thuê văn phòng"] },
      { name: "Vận hành", items: ["Quản lý vận hành tòa nhà", "Kỹ thuật tòa nhà"] },
    ] },
  { vi: "Lao động phổ thông", en: "General Labour", keyword: "Lao động phổ thông",
    popular: ["Công nhân", "Bảo vệ", "Tạp vụ", "Phụ kho", "Phụ hồ"],
    groups: [
      { name: "Nhà máy", items: ["Công nhân may", "Công nhân lắp ráp", "Đóng gói"] },
      { name: "Dịch vụ", items: ["Giao hàng", "Bốc xếp", "Giúp việc"] },
    ] },
];
