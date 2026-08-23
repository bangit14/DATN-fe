import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";

const TEMPLATES = [
  {
    id: "modern-tech",
    name: "Modern Tech Developer",
    category: "Fullstack / Backend",
    accentColor: "bg-emerald-600",
    badge: "Phổ biến nhất",
    previewImg: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=600&q=80",
    description: "Thiết kế hiện đại, bố cục 2 cột tối ưu cho lập trình viên Java, React, NodeJS muốn làm nổi bật kỹ năng và dự án.",
  },
  {
    id: "minimal-clean",
    name: "Minimal Clean ATS",
    category: "Frontend / Mobile",
    accentColor: "bg-blue-600",
    badge: "Chuẩn ATS",
    previewImg: "https://images.unsplash.com/photo-1586282391129-76a6df230234?auto=format&fit=crop&w=600&q=80",
    description: "Tối giản, trang nhã, dễ quét nội dung, tối ưu hóa điểm đọc từ các hệ thống tự động lọc hồ sơ ATS.",
  },
  {
    id: "fresher-intern",
    name: "Fresher & Student PTIT",
    category: "Thực tập sinh / Fresher",
    accentColor: "bg-amber-600",
    badge: "Dành cho SV",
    previewImg: "https://images.unsplash.com/photo-1512486130939-2c4f79935e4f?auto=format&fit=crop&w=600&q=80",
    description: "Tập trung làm nổi bật điểm số GPA, đề tài nghiên cứu, đồ án tốt nghiệp và hoạt động ngoại khóa.",
  },
  {
    id: "senior-lead",
    name: "Senior Software Architect",
    category: "Senior / DevOps",
    accentColor: "bg-purple-600",
    badge: "Chuyên sâu",
    previewImg: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    description: "Bố cục cao cấp tập trung vào thành tựu kinh nghiệm, các chứng chỉ quốc tế và năng lực quản lý dự án.",
  }
];

export default function CVTemplates() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const categories = ["ALL", "Fullstack / Backend", "Frontend / Mobile", "Thực tập sinh / Fresher", "Senior / DevOps"];

  const filtered = selectedCategory === "ALL" 
    ? TEMPLATES 
    : TEMPLATES.filter(t => t.category === selectedCategory);

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3">
            <CandidateAccountSidebar />
          </div>

          {/* Right Main Content */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6">
            
            {/* Header Banner */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                    Kho Mẫu CV IT Chuyên Nghiệp
                  </h1>
                  <p className="text-xs text-gray-500 mt-1">
                    Chọn mẫu CV chuẩn IT, chỉnh sửa thông tin trực tuyến và xuất file PDF chỉ trong 5 phút
                  </p>
                </div>

                <Link
                  to="/student/my-cvs"
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs px-4 py-2 rounded-xl transition-colors flex items-center gap-2 flex-shrink-0"
                >
                  <i className="fas fa-folder-open"></i>
                  <span>CV đã tạo của tôi</span>
                </Link>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-2 mt-6 flex-wrap">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      selectedCategory === cat
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {cat === "ALL" ? "Tất cả mẫu CV" : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Template Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((tpl) => (
                <div 
                  key={tpl.id}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-lg hover:border-emerald-500 transition-all duration-200 flex flex-col justify-between group"
                >
                  <div>
                    {/* Thumbnail Image */}
                    <div className="relative h-48 bg-gray-100 overflow-hidden">
                      <img 
                        src={tpl.previewImg} 
                        alt={tpl.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-3 right-3 text-[10px] font-bold bg-white/90 backdrop-blur-sm text-emerald-800 px-2.5 py-1 rounded-full shadow-sm">
                        {tpl.badge}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block mb-1">
                        {tpl.category}
                      </span>
                      <h3 className="text-base font-bold text-gray-900 group-hover:text-emerald-600 transition-colors">
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="px-6 pb-6 pt-2 border-t border-gray-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/student/cv-builder?template=${tpl.id}`)}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs py-2.5 rounded-xl shadow transition-all flex items-center justify-center gap-2"
                    >
                      <i className="fas fa-pen-nib text-xs"></i>
                      <span>Sử dụng mẫu này</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </main>

        </div>
      </div>
    </div>
  );
}
