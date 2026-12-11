import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "context/AuthContext";

const INTERVIEW_QUESTIONS_DATA = [
  {
    id: 1,
    category: "Công nghệ thông tin",
    level: "Fresher / Junior",
    difficulty: "Medium",
    question: "Sự khác biệt giữa Abstract Class và Interface trong Java 8+ là gì?",
    hint: "Từ Java 8, Interface có thêm default method và static method. Điểm khác biệt cốt lõi nằm ở constructor, state (thuộc tính đối tượng) và đa kế thừa.",
    sampleAnswer: `1. Abstract Class:
- Có thể có constructor và các trường trạng thái (instance variables / state).
- Lớp con chỉ kế thừa đơn (Single Inheritance).
- Thích hợp khi các class con có mối quan hệ bản chất "IS-A" và cần tái sử dụng mã nguồn chung.

2. Interface:
- Không có constructor và tất cả biến đều là public static final.
- Hỗ trợ đa kế thừa kiểu (Multiple Inheritance of Type).
- Từ Java 8 có default & static method để mở rộng thư viện mà không làm hỏng class cũ. Từ Java 9 có private method.
- Thích hợp để định nghĩa hợp đồng hành vi (Contract / Capability: "CAN-DO").`,
    codeSnippet: `// Interface Java 8+
public interface PaymentService {
    void processPayment(double amount); // Abstract
    
    default void logTransaction(String txId) { // Default
        System.out.println("Default log: " + txId);
    }
}`
  },
  {
    id: 3,
    category: "Công nghệ thông tin",
    level: "Junior / Middle",
    difficulty: "Hard",
    question: "B-Tree Index hoạt động như thế nào trong RDBMS và khi nào không nên đánh Index?",
    hint: "B-Tree là cây cân bằng tự sắp xếp. Đánh index giúp tăng tốc SELECT nhưng làm chậm INSERT, UPDATE, DELETE và tốn dung lượng bộ nhớ.",
    sampleAnswer: `1. Cơ chế hoạt động của B-Tree Index:
- Dữ liệu được tổ chức theo cấu trúc cây cân bằng (B-Tree/B+Tree) với các node lá liên kết tuần tự.
- Khi truy vấn (WHERE col = value hoặc BETWEEN), hệ thống tìm kiếm từ Node gốc qua các Node trung gian đến Node lá chỉ mất độ phức tạp O(log N) thay vì quét toàn bộ bảng (Table Scan - O(N)).

2. Khi nào KHÔNG nên đánh Index:
- Bảng có dữ liệu quá nhỏ (dưới vài trăm dòng, Table Scan còn nhanh hơn).
- Cột có độ phân biệt (Cardinality) rất thấp (ví dụ: giới tính 'Nam/Nữ', trạng thái 0/1).
- Bảng có tần suất GHI liên tục (High Write/Insert Rate) nhưng ít khi đọc, vì mỗi lần ghi đều phải tái cân bằng cây Index.
- Cột thường xuyên bị cập nhật (Update liên tục).`,
    codeSnippet: `-- Tạo composite index tối ưu cho tìm kiếm kết hợp
CREATE INDEX idx_jobs_status_created 
ON job_posts (status, created_at DESC);`
  },
  {
    id: 6,
    category: "Câu hỏi chung",
    level: "Tất cả cấp bậc",
    difficulty: "Easy",
    question: "Phương pháp STAR là gì và áp dụng thế nào để trả lời câu hỏi tình huống phỏng vấn?",
    hint: "STAR viết tắt của: Situation (Tình huống) - Task (Nhiệm vụ) - Action (Hành động) - Result (Kết quả có số liệu đo lường).",
    sampleAnswer: `Phương pháp STAR giúp cấu trúc câu trả lời mạch lạc và thuyết phục:
1. S - Situation (Tình huống):
- Nêu bối cảnh cụ thể của dự án/thử thách mà bạn gặp phải (ở đâu, khi nào, vấn đề là gì).
2. T - Task (Nhiệm vụ):
- Trách nhiệm và mục tiêu cụ thể bạn cần giải quyết trong tình huống đó.
3. A - Action (Hành động):
- Những bước giải pháp cụ thể mà BẠN đã trực tiếp thực hiện (dùng công nghệ gì, làm việc nhóm ra sao, vượt qua khó khăn thế nào).
4. R - Result (Kết quả):
- Thành tựu đạt được, tốt nhất nên có số liệu chứng minh (ví dụ: giảm 40% thời gian tải trang, tăng 99.9% uptime, bàn giao đúng hạn trước 3 ngày).`,
    codeSnippet: null
  },
  {
    id: 7,
    category: "Câu hỏi chung",
    level: "Tất cả cấp bậc",
    difficulty: "Easy",
    question: "Hãy giới thiệu ngắn về bản thân bạn.",
    hint: "Nói trong khoảng 1–2 phút: hiện tại bạn làm gì, đã làm được gì nổi bật, và vì sao vị trí này là bước tiếp theo hợp lý.",
    sampleAnswer: `Cấu trúc gợi ý: Hiện tại – Quá khứ – Tương lai.
1. Hiện tại: vai trò, lĩnh vực, một con số thể hiện quy mô công việc.
2. Quá khứ: một hai kết quả liên quan trực tiếp đến vị trí đang ứng tuyển.
3. Tương lai: điều bạn muốn làm tiếp và vì sao công ty này phù hợp.
Tránh kể lại toàn bộ CV; chọn những gì nhà tuyển dụng cần nghe.`,
    codeSnippet: null
  },
  {
    id: 8,
    category: "Câu hỏi chung",
    level: "Tất cả cấp bậc",
    difficulty: "Medium",
    question: "Điểm yếu lớn nhất của bạn là gì?",
    hint: "Chọn một điểm yếu thật nhưng không phải yêu cầu cốt lõi của vị trí, và nói bạn đang khắc phục nó thế nào.",
    sampleAnswer: `1. Nêu điểm yếu cụ thể (ví dụ: ngại trình bày trước đông người).
2. Cho thấy bạn nhận ra nó qua một tình huống thật.
3. Kể việc bạn đang làm để cải thiện (tham gia câu lạc bộ thuyết trình, chủ động trình bày trong họp nhóm).
4. Nêu tiến bộ đã thấy được.
Tránh các câu sáo rỗng như “tôi quá cầu toàn”.`,
    codeSnippet: null
  },
  {
    id: 9,
    category: "Kinh doanh & Bán hàng",
    level: "Nhân viên / Chuyên viên",
    difficulty: "Medium",
    question: "Bạn xử lý thế nào khi khách hàng từ chối vì giá cao?",
    hint: "Đừng giảm giá ngay. Hỏi để hiểu khách so sánh với gì, rồi đưa lại giá trị về đúng nhu cầu của họ.",
    sampleAnswer: `1. Lắng nghe và xác nhận mối quan tâm của khách.
2. Hỏi khách đang so sánh với lựa chọn nào và tiêu chí nào quan trọng nhất.
3. Làm rõ giá trị: chi phí trên mỗi lần dùng, bảo hành, dịch vụ sau bán.
4. Nếu cần, đưa phương án phù hợp ngân sách (gói nhỏ hơn, trả góp) thay vì giảm giá.
5. Kể một ví dụ thật bạn đã chốt được đơn theo cách này.`,
    codeSnippet: null
  },
  {
    id: 10,
    category: "Kế toán & Tài chính",
    level: "Nhân viên / Chuyên viên",
    difficulty: "Medium",
    question: "Phân biệt chi phí được trừ và không được trừ khi tính thuế TNDN?",
    hint: "Chi phí được trừ phải thực tế phát sinh, liên quan đến hoạt động kinh doanh và có hoá đơn, chứng từ hợp lệ.",
    sampleAnswer: `1. Chi phí được trừ: phát sinh thực tế, phục vụ hoạt động sản xuất kinh doanh, có hoá đơn chứng từ hợp pháp; khoản thanh toán từ 20 triệu đồng phải qua ngân hàng.
2. Chi phí không được trừ: thiếu chứng từ, khấu hao tài sản không dùng cho kinh doanh, tiền phạt vi phạm hành chính, chi vượt định mức theo quy định.
3. Trong thực tế: rà soát chứng từ cuối kỳ, lập bảng điều chỉnh giữa lợi nhuận kế toán và thu nhập chịu thuế.`,
    codeSnippet: null
  },
  {
    id: 11,
    category: "Marketing",
    level: "Nhân viên / Chuyên viên",
    difficulty: "Medium",
    question: "Bạn đo hiệu quả một chiến dịch quảng cáo như thế nào?",
    hint: "Bắt đầu từ mục tiêu kinh doanh, chọn chỉ số tương ứng, và so với mức chuẩn trước khi chạy.",
    sampleAnswer: `1. Xác định mục tiêu: nhận biết, thu hút khách tiềm năng hay doanh số.
2. Chọn chỉ số: tiếp cận và tần suất cho nhận biết; CPL và tỷ lệ chuyển đổi cho khách tiềm năng; ROAS và doanh thu cho bán hàng.
3. Đặt mức chuẩn và nhóm đối chứng nếu có thể.
4. Theo dõi theo tuần, tắt nhóm quảng cáo kém, dồn ngân sách cho nhóm tốt.
5. Báo cáo bằng con số kinh doanh, không chỉ lượt thích.`,
    codeSnippet: null
  },
  {
    id: 12,
    category: "Chăm sóc khách hàng",
    level: "Tất cả cấp bậc",
    difficulty: "Easy",
    question: "Kể về một lần bạn xử lý khách hàng đang rất bực tức.",
    hint: "Dùng phương pháp STAR, nhấn vào cách bạn lắng nghe, giữ bình tĩnh và kết quả cuối cùng.",
    sampleAnswer: `S: Khách gọi đến vì đơn hàng giao trễ ba ngày và đòi huỷ.
T: Giữ khách và giải quyết trong ngày.
A: Để khách nói hết, xin lỗi đúng vấn đề, kiểm tra ngay trạng thái đơn, đề xuất giao hoả tốc miễn phí và gọi lại khi hàng đến.
R: Khách nhận hàng hôm sau, giữ đơn và đánh giá 5 sao; tôi đề xuất quy trình báo trước cho khách khi đơn có nguy cơ trễ.`,
    codeSnippet: null
  },
  {
    id: 13,
    category: "Nhân sự & Hành chính",
    level: "Nhân viên / Chuyên viên",
    difficulty: "Medium",
    question: "Bạn làm gì khi một vị trí cần tuyển gấp nhưng ít ứng viên?",
    hint: "Mở rộng nguồn, làm rõ lại yêu cầu với quản lý, và rút ngắn quy trình phỏng vấn.",
    sampleAnswer: `1. Ngồi lại với quản lý để tách yêu cầu bắt buộc và mong muốn.
2. Mở thêm nguồn: giới thiệu nội bộ, cộng đồng nghề, trường đại học, ứng viên cũ trong kho hồ sơ.
3. Viết lại tin tuyển dụng rõ quyền lợi và mức lương.
4. Gộp vòng phỏng vấn, hẹn lịch trong 48 giờ.
5. Theo dõi số liệu từng nguồn để lần sau tuyển nhanh hơn.`,
    codeSnippet: null
  },
  {
    id: 14,
    category: "Kỹ thuật & Sản xuất",
    level: "Kỹ thuật viên / Kỹ sư",
    difficulty: "Medium",
    question: "Một máy trên dây chuyền liên tục dừng, bạn xử lý thế nào?",
    hint: "Ưu tiên an toàn, khoanh vùng nguyên nhân bằng dữ liệu, và có biện pháp tạm thời trước khi sửa tận gốc.",
    sampleAnswer: `1. Đảm bảo an toàn: khoá năng lượng (LOTO) trước khi kiểm tra.
2. Thu thập dữ liệu: thời điểm dừng, mã lỗi, ca làm việc, vật tư đầu vào.
3. Phân tích nguyên nhân gốc bằng 5 Why hoặc biểu đồ xương cá.
4. Biện pháp tạm thời để dây chuyền chạy lại, rồi khắc phục triệt để.
5. Cập nhật lịch bảo trì phòng ngừa và hướng dẫn cho ca sau.`,
    codeSnippet: null
  }
];

const TOPICS = [
  "Tất cả chủ đề",
  "Câu hỏi chung",
  "Kinh doanh & Bán hàng",
  "Kế toán & Tài chính",
  "Marketing",
  "Chăm sóc khách hàng",
  "Nhân sự & Hành chính",
  "Kỹ thuật & Sản xuất",
  "Công nghệ thông tin"
];

const DIFFICULTY_LEVELS = ["Tất cả độ khó", "Easy", "Medium", "Hard"];

export default function InterviewPractice() {
  const { t, i18n } = useTranslation();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const isEn = (i18n.resolvedLanguage || i18n.language || "vi").startsWith("en");

  const [selectedTopic, setSelectedTopic] = useState("Tất cả chủ đề");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Tất cả độ khó");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [expandedId, setExpandedId] = useState(1);
  const [showHintId, setShowHintId] = useState(null);
  const [mockAnswer, setMockAnswer] = useState("");
  const [mockFeedback, setMockFeedback] = useState(null);
  const [isSimulatingAI, setIsSimulatingAI] = useState(false);

  // Filter questions
  const filteredQuestions = useMemo(() => {
    return INTERVIEW_QUESTIONS_DATA.filter((q) => {
      const matchTopic = selectedTopic === "Tất cả chủ đề" || q.category === selectedTopic;
      const matchDiff = selectedDifficulty === "Tất cả độ khó" || q.difficulty === selectedDifficulty;
      const matchSearch =
        !searchKeyword.trim() ||
        q.question.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        q.sampleAnswer.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        q.category.toLowerCase().includes(searchKeyword.toLowerCase());
      return matchTopic && matchDiff && matchSearch;
    });
  }, [selectedTopic, selectedDifficulty, searchKeyword]);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success("Đã sao chép đoạn mã vào clipboard!");
  };

  const handleSimulateAnswer = () => {
    if (!isLoggedIn) {
      navigate(`/auth/login?redirect=${encodeURIComponent("/interview-practice")}`);
      return;
    }
    if (!mockAnswer.trim()) {
      toast.warning("Vui lòng nhập câu trả lời của bạn để AI đánh giá!");
      return;
    }
    setIsSimulatingAI(true);
    setTimeout(() => {
      setIsSimulatingAI(false);
      setMockFeedback({
        score: 8.5,
        strengths: "Nắm vững khái niệm cơ bản, diễn đạt mạch lạc và có ví dụ thực tế.",
        improvements: "Nên bổ sung thêm phân tích về trade-off (ưu/nhược điểm hiệu năng) trong môi trường sản xuất thực tế."
      });
      toast.success("AI đã hoàn thành phân tích câu trả lời của bạn!");
    }, 900);
  };

  return (
    <div className="bg-slate-50 min-h-screen pt-4 pb-20 text-gray-800 font-sans">
      <ToastContainer position="top-right" autoClose={2000} theme="dark" />

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-gray-900 text-white py-14 mb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-4 py-1.5 rounded-full text-xs font-semibold mb-4">
            <i className="fas fa-brain"></i>
            <span>{isEn ? "Interview question bank" : "Ngân hàng câu hỏi phỏng vấn"}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            {isEn ? "Practise your interview" : "Luyện phỏng vấn"}
          </h1>
          <p className="text-sm text-gray-300 max-w-2xl mx-auto font-light mb-8">
            {isEn
              ? "Common interview questions for sales, accounting, marketing, customer service, HR, engineering and IT, each with a hint and a sample answer."
              : "Câu hỏi phỏng vấn thường gặp cho kinh doanh, kế toán, marketing, chăm sóc khách hàng, nhân sự, kỹ thuật và công nghệ thông tin, kèm gợi ý và câu trả lời mẫu."}
          </p>

          {/* Search Box */}
          <div className="bg-white rounded-2xl p-2.5 shadow-xl max-w-3xl mx-auto flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-100 focus-within:border-emerald-500 focus-within:bg-white transition-all">
              <i className="fas fa-search text-gray-400 mr-3 text-sm"></i>
              <input
                type="text"
                placeholder={isEn ? "Search questions by keyword, technology..." : "Tìm kiếm câu hỏi theo từ khóa, công nghệ..."}
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 font-medium"
              />
              {searchKeyword && (
                <button type="button" onClick={() => setSearchKeyword("")} className="text-gray-400 hover:text-gray-600 text-xs">
                  <i className="fas fa-times"></i>
                </button>
              )}
            </div>

            <div className="sm:w-48 flex items-center bg-gray-50 px-3 py-2 rounded-xl border border-gray-100">
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-gray-800 font-medium cursor-pointer"
              >
                {DIFFICULTY_LEVELS.map((diff) => (
                  <option key={diff} value={diff}>{diff}</option>
                ))}
              </select>
            </div>
          </div>

        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Topic Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
          {TOPICS.map((topic) => {
            const isSelected = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? "bg-emerald-600 text-white shadow-sm font-bold"
                    : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-xs sm:text-sm font-bold text-gray-600">
            {isEn ? "Showing " : "Hiển thị "}
            <span className="text-emerald-600 font-extrabold">{filteredQuestions.length}</span>
            {isEn ? " interview questions" : " câu hỏi phỏng vấn thực chiến"}
          </p>
        </div>

        {/* Question Cards Accordion */}
        <div className="space-y-4">
          {filteredQuestions.map((item) => {
            const isExpanded = expandedId === item.id;
            const isHintOpen = showHintId === item.id;

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden shadow-xs ${
                  isExpanded ? "border-emerald-500 ring-2 ring-emerald-500/10" : "border-gray-200 hover:border-gray-300"
                }`}
              >
                {/* Accordion Header */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className="p-5 sm:p-6 flex items-start justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="bg-emerald-50 text-emerald-700 font-bold text-[11px] px-2.5 py-0.5 rounded-md border border-emerald-200">
                        {item.category}
                      </span>
                      <span className="bg-gray-100 text-gray-600 font-semibold text-[11px] px-2.5 py-0.5 rounded-md">
                        {item.level}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                          item.difficulty === "Easy"
                            ? "bg-green-100 text-green-800"
                            : item.difficulty === "Medium"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {item.difficulty}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-snug">
                      {item.question}
                    </h3>
                  </div>

                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-transform flex-shrink-0 ${
                    isExpanded ? "bg-emerald-100 text-emerald-700 rotate-180" : "bg-gray-100 text-gray-400"
                  }`}>
                    <i className="fas fa-chevron-down text-xs"></i>
                  </div>
                </div>

                {/* Accordion Body */}
                {isExpanded && (
                  <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-gray-100 bg-gray-50/50 space-y-4">
                    
                    {/* Hint Section */}
                    {item.hint && (
                      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                        <i className="fas fa-lightbulb text-amber-500 text-sm mt-0.5"></i>
                        <div>
                          <strong className="font-bold">Gợi ý trả lời: </strong>
                          <span>{item.hint}</span>
                        </div>
                      </div>
                    )}

                    {/* Detailed Sample Answer */}
                    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-2">
                          <i className="fas fa-check-circle text-emerald-600"></i>
                          <span>Đáp án mẫu & Phân tích chi tiết</span>
                        </h4>
                      </div>
                      <div className="text-xs sm:text-sm text-gray-700 whitespace-pre-line leading-relaxed font-normal">
                        {item.sampleAnswer}
                      </div>
                    </div>

                    {/* Code Snippet Box (if available) */}
                    {item.codeSnippet && (
                      <div className="bg-[#1e1e2e] text-gray-200 rounded-xl p-4 text-xs font-mono relative overflow-x-auto shadow-inner">
                        <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-700 text-[11px] text-gray-400">
                          <span>Code minh họa</span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(item.codeSnippet)}
                            className="hover:text-emerald-400 transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <i className="fas fa-copy"></i>
                            <span>Sao chép</span>
                          </button>
                        </div>
                        <pre className="overflow-x-auto">{item.codeSnippet}</pre>
                      </div>
                    )}

                    {/* Interactive AI Answer Practice Sandbox */}
                    <div className="bg-white rounded-xl border border-gray-200 p-4">
                      <h4 className="text-xs font-bold text-gray-800 mb-2 flex items-center gap-2">
                        <i className="fas fa-robot text-emerald-600"></i>
                        <span>Luyện trả lời thử & Nhận phản hồi từ AI</span>
                      </h4>
                      <textarea
                        rows="3"
                        placeholder="Nhập câu trả lời theo cách hiểu của bạn để nhận đánh giá..."
                        value={mockAnswer}
                        onChange={(e) => setMockAnswer(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-800 outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      />
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[11px] text-gray-400">Phản hồi tự động theo tiêu chí HR & Tech Lead</span>
                        <button
                          type="button"
                          disabled={isSimulatingAI}
                          onClick={handleSimulateAnswer}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          {isSimulatingAI ? (
                            <>
                              <i className="fas fa-circle-notch fa-spin text-xs"></i>
                              <span>Đang phân tích...</span>
                            </>
                          ) : (
                            <>
                              <i className="fas fa-paper-plane text-xs"></i>
                              <span>Đánh giá câu trả lời</span>
                            </>
                          )}
                        </button>
                      </div>

                      {mockFeedback && (
                        <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1 animate-fadeIn">
                          <div className="flex items-center gap-2 font-bold text-emerald-800">
                            <span>Điểm đánh giá:</span>
                            <span className="bg-emerald-600 text-white px-2 py-0.5 rounded-md text-[11px]">{mockFeedback.score}/10</span>
                          </div>
                          <p className="text-emerald-900"><strong>Điểm tốt:</strong> {mockFeedback.strengths}</p>
                          <p className="text-emerald-900"><strong>Cần cải thiện:</strong> {mockFeedback.improvements}</p>
                        </div>
                      )}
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
