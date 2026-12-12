import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuth } from "context/AuthContext";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";

const DEFAULT_SUBSCRIPTION_STATE = {
  masterEnabled: true,
  preferences: {
    aiJobRecommendations: true,
    aiFrequency: "DAILY",
    applicationStatusUpdates: true,
    employerInvitations: true,
    careerNewsletter: false,
  },
  alerts: [],
};

const LOCATION_OPTIONS = [
  "Toàn quốc",
  "Hà Nội",
  "TP. Hồ Chí Minh",
  "Đà Nẵng",
  "Làm việc từ xa",
];

const WORK_TYPE_LABELS = {
  ALL: "Tất cả hình thức",
  ONSITE: "Tại văn phòng",
  HYBRID: "Linh hoạt (Hybrid)",
  REMOTE: "Làm việc từ xa",
};

const FREQUENCY_LABELS = {
  INSTANT: "Ngay khi có việc mới",
  DAILY: "Hàng ngày",
  WEEKLY: "Hàng tuần",
};

export default function EmailSubscriptions() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const storageKey = `itjob_email_subs_${user?.id || user?.email || "guest"}`;

  const [state, setState] = useState(DEFAULT_SUBSCRIPTION_STATE);
  const [newAlert, setNewAlert] = useState({
    keyword: "",
    location: "Toàn quốc",
    workType: "ALL",
    frequency: "DAILY",
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        setState({
          masterEnabled: parsed.masterEnabled ?? true,
          preferences: {
            ...DEFAULT_SUBSCRIPTION_STATE.preferences,
            ...(parsed.preferences || {}),
          },
          alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
        });
      } else {
        setState(DEFAULT_SUBSCRIPTION_STATE);
      }
    } catch {
      setState(DEFAULT_SUBSCRIPTION_STATE);
    }
  }, [storageKey]);

  const persistState = (nextState, successMessage = "") => {
    setState(nextState);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextState));
      if (successMessage) {
        toast.success(successMessage);
      }
    } catch {
      toast.error(t("email_subscriptions_001", "Không thể lưu tùy chọn vào trình duyệt"));
    }
  };

  const handleToggleMaster = () => {
    const nextEnabled = !state.masterEnabled;
    persistState(
      { ...state, masterEnabled: nextEnabled },
      nextEnabled ? t("email_subscriptions_002", "Đã bật nhận thông báo qua Email") : t("email_subscriptions_003", "Đã tạm dừng tất cả thông báo qua Email")
    );
  };

  const handleTogglePreference = (key) => {
    const nextState = {
      ...state,
      preferences: {
        ...state.preferences,
        [key]: !state.preferences[key],
      },
    };
    persistState(nextState);
  };

  const handleAiFrequencyChange = (value) => {
    const nextState = {
      ...state,
      preferences: {
        ...state.preferences,
        aiFrequency: value,
      },
    };
    persistState(nextState);
  };

  const handleAddAlert = (e) => {
    e.preventDefault();
    const keyword = newAlert.keyword.trim();
    if (!keyword) {
      toast.warning(t("email_subscriptions_004", "Vui lòng nhập từ khóa vị trí hoặc kỹ năng"));
      return;
    }

    const createdAlert = {
      id: `alert-${Date.now()}`,
      keyword,
      location: newAlert.location,
      workType: newAlert.workType,
      frequency: newAlert.frequency,
      active: true,
      createdAt: new Date().toISOString(),
    };

    const nextState = {
      ...state,
      alerts: [createdAlert, ...state.alerts],
    };
    persistState(nextState, t("alert_created", "Đã tạo thông báo việc làm cho \"{{v}}\"", { v: keyword }));
    setNewAlert((prev) => ({ ...prev, keyword: "" }));
  };

  const handleToggleAlert = (alertId) => {
    const nextAlerts = state.alerts.map((item) =>
      item.id === alertId ? { ...item, active: !item.active } : item
    );
    persistState({ ...state, alerts: nextAlerts });
  };

  const handleDeleteAlert = (alertId) => {
    const nextAlerts = state.alerts.filter((item) => item.id !== alertId);
    persistState({ ...state, alerts: nextAlerts }, t("alert_deleted", "Đã xóa thông báo việc làm"));
  };

  const preferenceRows = [
    {
      key: "aiJobRecommendations",
      icon: "fas fa-robot",
      iconBg: "bg-emerald-50 text-emerald-600",
      title: t("email_subscriptions_005", "Gợi ý việc làm phù hợp bằng AI"),
      description:
        t("email_subscriptions_006", "Nhận danh sách việc làm IT có độ tương thích cao với hồ sơ và kỹ năng của bạn."),
      hasFrequency: true,
    },
    {
      key: "applicationStatusUpdates",
      icon: "fas fa-clipboard-check",
      iconBg: "bg-blue-50 text-blue-600",
      title: t("email_subscriptions_007", "Cập nhật trạng thái đơn ứng tuyển"),
      description:
        t("email_subscriptions_008", "Thông báo qua email khi Nhà tuyển dụng xem CV, mời phỏng vấn hoặc cập nhật kết quả."),
    },
    {
      key: "employerInvitations",
      icon: "fas fa-envelope-open-text",
      iconBg: "bg-purple-50 text-purple-600",
      title: t("email_subscriptions_009", "Lời mời công việc từ Nhà tuyển dụng"),
      description:
        t("email_subscriptions_010", "Nhận email ngay khi doanh nghiệp chủ động gửi lời mời ứng tuyển tới bạn."),
    },
    {
      key: "careerNewsletter",
      icon: "fas fa-newspaper",
      iconBg: "bg-amber-50 text-amber-600",
      title: t("email_subscriptions_011", "Bản tin nghề nghiệp & cẩm nang viết CV"),
      description:
        t("email_subscriptions_012", "Tổng hợp mẹo phỏng vấn IT, báo cáo mức lương và xu hướng tuyển dụng định kỳ."),
    },
  ];

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100";

  return (
    <div className="bg-slate-50 min-h-screen pt-20 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3">
            <CandidateAccountSidebar />
          </div>

          {/* Main Content */}
          <main className="lg:col-span-8 xl:col-span-9 space-y-6">
            {/* Header & Master Switch */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                    {t("email_subscriptions_013", "Đăng ký nhận email")}
                  </h1>
                  <p className="text-xs text-gray-500 mt-1">
                    {t("email_subscriptions_014", "Thiết lập thông báo việc làm theo tiêu chí và quản lý các loại email bạn muốn nhận")}
                  </p>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-auto rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5">
                  <span className="text-xs font-bold text-gray-700">
                    {t("email_subscriptions_015", "Nhận thông báo qua Email")}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={state.masterEnabled}
                    onClick={handleToggleMaster}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      state.masterEnabled ? "bg-emerald-600" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        state.masterEnabled ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 font-semibold text-gray-700">
                  <i className="fas fa-at text-emerald-600" />
                  {t("email_subscriptions_016", "Email nhận thông báo:")}
                  <strong className="text-gray-900">
                    {user?.email || t("email_subscriptions_017", "Chưa cập nhật email")}
                  </strong>
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-bold ${
                    state.masterEnabled
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      state.masterEnabled ? "bg-emerald-500" : "bg-gray-400"
                    }`}
                  />
                  {state.masterEnabled ? t("email_subscriptions_018", "Đang hoạt động") : t("email_subscriptions_019", "Đang tạm dừng")}
                </span>
              </div>

              {!state.masterEnabled && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
                  <i className="fas fa-pause-circle mt-0.5 text-amber-600" />
                  <span>
                    {t("email_subscriptions_020", "Tất cả email thông báo hiện đang được tạm dừng. Bật lại công tắc phía trên để tiếp tục nhận gợi ý việc làm và cập nhật đơn ứng tuyển.")}
                  </span>
                </div>
              )}
            </div>

            {/* Job Alerts Section */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-gray-900">
                    <i className="fas fa-bell text-emerald-600" />
                    <span>{t("email_subscriptions_021", "Thông báo việc làm theo tiêu chí (Job Alerts)")}</span>
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {t("email_subscriptions_022", "Hệ thống sẽ gửi email khi có tin tuyển dụng phù hợp với bộ lọc bạn đã tạo")}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  {state.alerts.length} {t("email_subscriptions_023", "tiêu chí")}
                </span>
              </div>

              <form onSubmit={handleAddAlert} className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-gray-700">
                      {t("email_subscriptions_024", "Từ khóa vị trí / kỹ năng")} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newAlert.keyword}
                      onChange={(e) => setNewAlert((prev) => ({ ...prev, keyword: e.target.value }))}
                      placeholder={t("email_subscriptions_025", "Ví dụ: Java Backend, ReactJS")}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-gray-700">
                      {t("email_subscriptions_026", "Địa điểm làm việc")}
                    </label>
                    <select
                      value={newAlert.location}
                      onChange={(e) => setNewAlert((prev) => ({ ...prev, location: e.target.value }))}
                      className={inputClass}
                    >
                      {LOCATION_OPTIONS.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-gray-700">
                      {t("email_subscriptions_027", "Hình thức làm việc")}
                    </label>
                    <select
                      value={newAlert.workType}
                      onChange={(e) => setNewAlert((prev) => ({ ...prev, workType: e.target.value }))}
                      className={inputClass}
                    >
                      {Object.entries(WORK_TYPE_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {t(`alert_work_${val}`, label)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-gray-700">
                      {t("email_subscriptions_028", "Tần suất nhận email")}
                    </label>
                    <select
                      value={newAlert.frequency}
                      onChange={(e) => setNewAlert((prev) => ({ ...prev, frequency: e.target.value }))}
                      className={inputClass}
                    >
                      {Object.entries(FREQUENCY_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {t(`alert_freq_${val}`, label)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow transition-all hover:bg-emerald-700"
                  >
                    <i className="fas fa-plus" />
                    <span>{t("email_subscriptions_029", "Tạo thông báo việc làm")}</span>
                  </button>
                </div>
              </form>

              {/* Saved Job Alerts List */}
              {state.alerts.length > 0 ? (
                <div className="space-y-3">
                  {state.alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border p-4 transition-all ${
                        alert.active && state.masterEnabled
                          ? "border-gray-200 bg-white hover:border-emerald-200"
                          : "border-gray-200 bg-gray-50/70 opacity-75"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-gray-900">
                            {alert.keyword}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              alert.active
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-gray-200 text-gray-600"
                            }`}
                          >
                            {alert.active ? t("email_subscriptions_030", "Đang bật") : t("email_subscriptions_031", "Tạm dừng")}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                            <i className="fas fa-map-marker-alt text-gray-400" />
                            {alert.location}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                            <i className="fas fa-laptop-house text-gray-400" />
                            {t(`alert_work_${alert.workType}`, WORK_TYPE_LABELS[alert.workType] || alert.workType)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                            <i className="far fa-clock text-gray-400" />
                            {t(`alert_freq_${alert.frequency}`, FREQUENCY_LABELS[alert.frequency] || alert.frequency)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={alert.active}
                          onClick={() => handleToggleAlert(alert.id)}
                          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                            alert.active ? "bg-emerald-600" : "bg-gray-300"
                          }`}
                          title={alert.active ? t("email_subscriptions_032", "Tạm dừng thông báo này") : t("email_subscriptions_033", "Bật thông báo này")}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                              alert.active ? "translate-x-4.5" : "translate-x-1"
                            }`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteAlert(alert.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                          title={t("email_subscriptions_034", "Xóa tiêu chí")}
                        >
                          <i className="fas fa-trash-alt text-xs" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/40 px-4 py-6 text-center text-xs text-gray-500">
                  <i className="fas fa-paper-plane mb-2 block text-xl text-gray-300" />
                  {t("email_subscriptions_035", "Chưa có thông báo việc làm nào. Hãy thêm từ khóa ở khung phía trên để không bỏ lỡ cơ hội phù hợp.")}
                </div>
              )}
            </div>

            {/* Email Preference Toggles */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
              <div>
                <h2 className="flex items-center gap-2 text-base font-extrabold text-gray-900">
                  <i className="fas fa-sliders-h text-emerald-600" />
                  <span>{t("email_subscriptions_036", "Tùy chọn loại email nhận")}</span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {t("email_subscriptions_037", "Chọn các loại email thông báo bạn muốn nhận từ hệ thống")}
                </p>
              </div>

              <div className="divide-y divide-gray-100">
                {preferenceRows.map((row) => {
                  const enabled = Boolean(state.preferences[row.key]);
                  return (
                    <div
                      key={row.key}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-1 last:pb-1 ${
                        !state.masterEnabled ? "opacity-60" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${row.iconBg}`}
                        >
                          <i className={row.icon} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{row.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                            {row.description}
                          </p>
                          {row.hasFrequency && enabled && (
                            <div className="mt-2.5 flex items-center gap-2">
                              <span className="text-xs font-semibold text-gray-500">
                                {t("email_subscriptions_038", "Tần suất gửi:")}
                              </span>
                              <select
                                value={state.preferences.aiFrequency}
                                onChange={(e) => handleAiFrequencyChange(e.target.value)}
                                disabled={!state.masterEnabled}
                                className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-semibold text-gray-700 outline-none focus:border-emerald-500"
                              >
                                <option value="DAILY">{t("email_subscriptions_039", "Hàng ngày")}</option>
                                <option value="WEEKLY">{t("email_subscriptions_040", "Hàng tuần")}</option>
                              </select>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        disabled={!state.masterEnabled}
                        onClick={() => handleTogglePreference(row.key)}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                          !state.masterEnabled
                            ? "cursor-not-allowed bg-gray-200"
                            : enabled
                            ? "cursor-pointer bg-emerald-600"
                            : "cursor-pointer bg-gray-300"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                            enabled ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => persistState(state, t("alert_prefs_saved", "Đã lưu cài đặt đăng ký nhận email"))}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow transition-all hover:bg-emerald-700"
                >
                  <i className="fas fa-check" />
                  <span>{t("email_subscriptions_041", "Lưu tùy chọn")}</span>
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
