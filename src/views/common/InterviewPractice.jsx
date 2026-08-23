import React, { useState } from "react";
import { Link } from "react-router-dom";

const QUESTIONS_DATA = [
  {
    id: 1,
    category: "Java & Spring Boot",
    level: "Fresher / Junior",
    question: "Sự khác biệt giữa abstract class và interface trong Java 8+ là gì?",
    answersCount: 12,
    difficulty: "Medium",
    hint: "Từ Java 8, Interface có thể chứa default method và static method. Điểm khác biệt mấu chốt nằm ở đa kế thừa trạng thái (state) và constructor.",
    sampleAnswer: "1. Abstract Class: Có thể có constructor, thuộc tính trạng thái (instance variables), chỉ hỗ trợ đơn kế thừa.\n2. Interface: Không có constructor hay state, hỗ trợ đa kế thừa (multiple inheritance of type). Từ Java 8 có thêm default/static method để mở rộng mà không làm hỏng các class triển khai cũ.",
  },
  {
    id: 2,
    category: "ReactJS & Frontend",
    level: "Fresher / Junior",
    question: "Giải thích cơ chế Virtual DOM và quá trình Reconciliation trong React?",
    answersCount: 8,
    difficulty: "Medium",
    hint: "Virtual DOM là bản sao nhẹ của Real DOM trong bộ nhớ. React so sánh 2 cây Virtual DOM bằng thuật toán Diffing (O(n)).",
    sampleAnswer: "Khi state thay đổi, React tạo một cây Virtual DOM mới, so sánh với cây cũ (Diffing Algorithm) để tìm ra các node thay đổi, sau đó gom lại và cập nhật tối thiểu vào Real DOM (Reconciliation/Batching) giúp tăng hiệu năng rõ rệt.",
  },
  {
    id: 3,
    category: "Cơ sở dữ liệu & SQL",
    level: "Junior / Middle",
    question: "B-Tree Index hoạt động như thế nào trong PostgreSQL / MySQL và khi nào không nên đánh Index?",
    answersCount: 15,
    difficulty: "Hard",
    hint: "B-Tree giữ dữ liệu theo thứ tự đã sắp xếp dạng cây cân bằng. Đánh index làm chậm tốc độ INSERT/UPDATE/DELETE và tốn dung lượng ổ đĩa.",
    sampleAnswer: "B-Tree chia dữ liệu thành các node lá liên kết với nhau, giúp tìm kiếm với độ phức tạp O(log N). Không nên đánh Index trên các cột có cardinality thấp (như giới tính nam/nữ), bảng quá nhỏ (< 1000 records) hoặc bảng có tần suất ghi liên tục (High Write Throughput).",
  },
  {
    id: 4,
    category: "Hệ thống & Microservices",
    level: "Middle / Senior",
    question: "Làm thế nào để đảm bảo tính nhất quán dữ liệu giữa các Microservices (Saga Pattern vs 2PC)?",
    answersCount: 9,
    difficulty: "Hard",
    hint: "Hai-phase commit (2PC) là giải pháp đồng bộ và dễ gây nghẽn. Saga Pattern sử dụng chuỗi các local transaction kèm compensating transaction để rollback khi có lỗi.",
    sampleAnswer: "Trong kiến trúc phân tán hiện đại, Saga Pattern (Choreography hoặc Orchestration) được ưu tiên sử dụng. Khi một bước trong workflow thất bại, hệ thống phát sinh các giao dịch bù trừ (Compensating Transactions) để hoàn tác dữ liệu về trạng thái hợp lệ.",
  },
];

export default function InterviewPractice() {
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedLevel, setSelectedLevel] = useState("ALL");
  const [expandedId, setExpandedId] = useState(null);

  const categories = ["ALL", "Java & Spring Boot", "ReactJS & Frontend", "Cơ sở dữ liệu & SQL", "Hệ thống & Microservices"];
  const levels = ["ALL", "Fresher / Junior", "Junior / Middle", "Middle / Senior"];

  const filtered = QUESTIONS_DATA.filter((q) => {
    const matchCat = selectedCategory === "ALL" || q.category === selectedCategory;
    const matchLvl = selectedLevel === "ALL" || q.level === selectedLevel;
    return matchCat && matchLvl;
  });

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-20">
      
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-gray-900 text-white py-12 mb-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-4 py-1.5 rounded-full text-xs font-semibold mb-4">
            <i className="fas fa-brain"></i>
            <span>Ngân hàng câu hỏi phỏng vấn kỹ thuật IT</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Luyện tập Phỏng Vấn IT Thực Chiến
          </h1>
          <p className="text-sm text-gray-300 max-w-2xl mx-auto font-light mb-6">
            Tổng hợp các câu hỏi phỏng vấn kỹ thuật cốt lõi thường gặp nhất tại các doanh nghiệp IT hàng đầu kèm đáp án mẫu và giải thích chi tiết.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Filters Box */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-gray-500 mr-2">Chủ đề:</span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {cat === "ALL" ? "Tất cả chủ đề" : cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500">Cấp độ:</span>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-800 outline-none cursor-pointer"
            >
              {levels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === "ALL" ? "Tất cả cấp bậc" : lvl}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {filtered.map((item, index) => {
            const isExpanded = expandedId === item.id;
            return (
              <div 
                key={item.id}
                className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:border-emerald-500 transition-all space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 uppercase">
                        {item.category}
                      </span>
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                        {item.level}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-gray-900">
                      Câu {index + 1}: {item.question}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 flex-shrink-0"
                  >
                    <span>{isExpanded ? "Đóng đáp án" : "Xem câu trả lời"}</span>
                    <i className={`fas fa-chevron-${isExpanded ? "up" : "down"} text-[10px]`}></i>
                  </button>
                </div>

                {/* Expanded Answer Breakdown */}
                {isExpanded && (
                  <div className="pt-4 border-t border-gray-100 space-y-3 animate-fadeIn">
                    <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 leading-relaxed flex items-start gap-2.5">
                      <i className="fas fa-lightbulb text-amber-500 mt-0.5 flex-shrink-0"></i>
                      <div>
                        <strong>Gợi ý tư duy trả lời:</strong> {item.hint}
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-xs sm:text-sm text-gray-800 leading-relaxed space-y-1">
                      <h4 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-1">
                        Đáp án chuẩn & Điểm cộng:
                      </h4>
                      <p className="whitespace-pre-line text-gray-700">
                        {item.sampleAnswer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>

    </div>
  );
}
