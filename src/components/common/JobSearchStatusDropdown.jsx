import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";

export default function JobSearchStatusDropdown({ currentStatusId = "ACTIVE_SEARCH", onStatusChange }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const statuses = [
    {
      id: "ACTIVE_SEARCH",
      title: t("status_active_search_title", "Đang chủ động tìm việc"),
      desc: t("status_active_search_desc", "Sẵn sàng ứng tuyển và bắt đầu công việc mới ngay"),
      icon: "fas fa-search",
      iconColor: "text-blue-600",
      badgeColor: "bg-blue-50 text-blue-700 border-blue-200"
    },
    {
      id: "CONSIDERING",
      title: t("status_considering_title", "Xem xét khi cơ hội phù hợp"),
      desc: t("status_considering_desc", "Sẽ cân nhắc nếu có công việc hoặc đãi ngộ phù hợp"),
      icon: "far fa-eye",
      iconColor: "text-amber-600",
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200"
    },
    {
      id: "EXPLORING",
      title: t("status_exploring_title", "Chỉ tìm hiểu thị trường"),
      desc: t("status_exploring_desc", "Chưa có ý định chuyển việc, chỉ theo dõi thị trường tuyển dụng"),
      icon: "fas fa-chart-bar",
      iconColor: "text-emerald-600",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200"
    }
  ];

  const activeStatus = statuses.find(s => s.id === currentStatusId) || statuses[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`text-[11px] font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 transition-all cursor-pointer hover:shadow-xs ${activeStatus.badgeColor}`}
      >
        <i className={`${activeStatus.icon} text-[10px]`}></i>
        <span>{activeStatus.title}</span>
        <i className="fas fa-chevron-down text-[8px] ml-0.5 opacity-70"></i>
      </button>

      {/* Rich Dropdown Panel */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 py-3 z-50 animate-fadeIn divide-y divide-gray-100">
          
          {/* Header */}
          <div className="px-4 pb-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">
              {t("job_search_status_header", "TRẠNG THÁI TÌM VIỆC")}
            </span>
          </div>

          {/* Options */}
          <div className="py-1">
            {statuses.map((status) => {
              const isSelected = status.id === activeStatus.id;
              return (
                <button
                  key={status.id}
                  type="button"
                  onClick={() => {
                    if (onStatusChange) onStatusChange(status.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 flex items-start gap-3 transition-colors cursor-pointer ${
                    isSelected ? "bg-red-50/60" : "hover:bg-gray-50"
                  }`}
                >
                  <div className={`mt-0.5 text-sm ${status.iconColor}`}>
                    <i className={status.icon}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`text-xs font-bold leading-tight ${isSelected ? "text-red-700" : "text-gray-900"}`}>
                      {status.title}
                    </h4>
                    <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                      {status.desc}
                    </p>
                  </div>
                  {isSelected && (
                    <i className="fas fa-check text-red-600 text-xs mt-1"></i>
                  )}
                </button>
              );
            })}
          </div>

        </div>
      )}
    </div>
  );
}
