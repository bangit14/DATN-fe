import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import profileService from "services/profileService";
import CompanyCard from "components/Cards/CompanyCard";
import EmptyState from "components/common/EmptyState";

export default function CompanyList() {
  const { t } = useTranslation();
  const [companies, setCompanies] = useState([]);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("");

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        const data = await profileService.getAllCompanies();
        const list = Array.isArray(data) ? data : (data?.content || []);
        setCompanies(list);
        setFilteredCompanies(list);
      } catch (error) {
        console.error("Error loading companies:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  useEffect(() => {
    let result = companies;
    if (searchTerm.trim()) {
      result = result.filter((c) =>
        c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.address?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (selectedIndustry) {
      result = result.filter((c) => c.industry === selectedIndustry);
    }
    setFilteredCompanies(result);
  }, [searchTerm, selectedIndustry, companies]);

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-20">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-gray-900 text-white py-12 mb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-4 py-1.5 rounded-full text-xs font-semibold mb-4">
            <i className="fas fa-building"></i>
            <span>Doanh nghiệp công nghệ đối tác</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Khám phá các <span className="text-emerald-400">Công ty IT</span> hàng đầu
          </h1>
          <p className="text-sm text-gray-300 max-w-2xl mx-auto font-light mb-8">
            Tìm hiểu văn hóa, môi trường làm việc và các cơ hội việc làm IT hấp dẫn từ các nhà tuyển dụng công nghệ uy tín.
          </p>

          {/* Search Box */}
          <div className="bg-white rounded-2xl p-2.5 shadow-xl max-w-3xl mx-auto flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 focus-within:border-emerald-500 focus-within:bg-white transition-all">
              <i className="fas fa-search text-gray-400 mr-3 text-sm"></i>
              <input
                type="text"
                placeholder="Nhập tên công ty, từ khóa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 font-medium"
              />
            </div>

            <div className="sm:w-56 flex items-center bg-gray-50 px-3 py-2 rounded-xl border border-gray-100">
              <select
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-gray-800 font-medium cursor-pointer"
              >
                <option value="">Tất cả ngành nghề</option>
                <option value="Phát triển phần mềm">Phát triển phần mềm</option>
                <option value="Thương mại điện tử">Thương mại điện tử</option>
                <option value="Fintech / Tài chính">Fintech / Tài chính</option>
                <option value="Trí tuệ nhân tạo (AI)">Trí tuệ nhân tạo (AI)</option>
              </select>
            </div>
          </div>

        </div>
      </div>

      {/* Main Companies Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center justify-between mb-6">
          <p className="text-xs font-bold text-gray-600">
            Hiển thị <span className="text-emerald-600 font-extrabold">{filteredCompanies.length}</span> công ty phù hợp
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center text-gray-400 bg-white rounded-2xl border border-gray-200">
            <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-3"></i>
            <p className="text-sm font-medium">Đang tải danh sách doanh nghiệp...</p>
          </div>
        ) : filteredCompanies.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompanies.map((comp) => (
              <CompanyCard key={comp.id} company={comp} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="fas fa-building"
            title="Không tìm thấy công ty nào"
            description="Hãy thử nhập từ khóa khác để tìm kiếm doanh nghiệp mong muốn."
            actionText="Xem tất cả công ty"
            onAction={() => {
              setSearchTerm("");
              setSelectedIndustry("");
            }}
          />
        )}

      </div>

    </div>
  );
}