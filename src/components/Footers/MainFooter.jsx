import React from "react";
import { Link } from "react-router-dom";

export default function MainFooter() {
  return (
    <footer className="bg-gray-900 text-gray-400 text-sm pt-14 pb-8 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-gray-800">
          
          {/* Col 1: Brand & Intro */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow">
                <i className="fas fa-terminal text-base"></i>
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Job<span className="text-emerald-500">_PTIT</span>
              </span>
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed">
              Nền tảng kết nối việc làm và cơ hội thực tập IT chất lượng cao dành cho sinh viên và lập trình viên tài năng tại Việt Nam.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition-colors">
                <i className="fab fa-facebook-f text-xs"></i>
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition-colors">
                <i className="fab fa-linkedin-in text-xs"></i>
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition-colors">
                <i className="fab fa-github text-xs"></i>
              </a>
            </div>
          </div>

          {/* Col 2: Candidates */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Dành cho Ứng viên</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/student/jobs" className="hover:text-emerald-400 transition-colors">Việc làm IT mới nhất</Link></li>
              <li><Link to="/companies" className="hover:text-emerald-400 transition-colors">Danh sách Công ty IT</Link></li>
              <li><Link to="/student/cv-templates" className="hover:text-emerald-400 transition-colors">Mẫu CV IT Chuẩn</Link></li>
              <li><Link to="/interview-practice" className="hover:text-emerald-400 transition-colors">Luyện tập Phỏng vấn</Link></li>
              <li><Link to="/student/my-applications" className="hover:text-emerald-400 transition-colors">Trạng thái Ứng tuyển</Link></li>
            </ul>
          </div>

          {/* Col 3: Employers */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Dành cho Doanh nghiệp</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/auth/register?role=employer" className="hover:text-emerald-400 transition-colors">Đăng ký Nhà tuyển dụng</Link></li>
              <li><Link to="/employer/create-job" className="hover:text-emerald-400 transition-colors">Đăng tin Tuyển dụng</Link></li>
              <li><Link to="/employer/dashboard" className="hover:text-emerald-400 transition-colors">Quản lý Ứng viên</Link></li>
              <li><Link to="/employer/profile" className="hover:text-emerald-400 transition-colors">Quảng bá Thương hiệu</Link></li>
            </ul>
          </div>

          {/* Col 4: Contact & Office */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Liên hệ & Hỗ trợ</h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-start gap-2">
                <i className="fas fa-map-marker-alt text-emerald-500 mt-0.5"></i>
                <span>Học viện Công nghệ Bưu chính Viễn thông (PTIT), Hà Nội</span>
              </li>
              <li className="flex items-center gap-2">
                <i className="fas fa-envelope text-emerald-500"></i>
                <span>contact@jobptit.vn</span>
              </li>
              <li className="flex items-center gap-2">
                <i className="fas fa-phone-alt text-emerald-500"></i>
                <span>+84 (024) 3756 2186</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} Job_PTIT. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-gray-400">Điều khoản dịch vụ</a>
            <a href="#" className="hover:text-gray-400">Chính sách bảo mật</a>
            <a href="#" className="hover:text-gray-400">Quy chế hoạt động</a>
          </div>
        </div>
      </div>
    </footer>
  );
}