import { useTranslation } from "react-i18next";
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "context/AuthContext";
import apiClient from "services/apiClient";
import applyingService from "services/applyingService";
import CandidateAccountSidebar from "components/Sidebar/CandidateAccountSidebar";
import EmptyState from "components/common/EmptyState";

function mapApplicationToNotification(app, t) {
  const jobTitle = app.jobTitle || t("notif_job_fallback", "Vị trí tuyển dụng");
  const companyName = app.companyName || t("unknown_company", "Doanh nghiệp");
  const status = String(app.status || "SUBMITTED").toUpperCase();
  const scoreText =
    typeof app.aiScore === "number" ? t("notif_ai_score", " (Độ phù hợp AI: {{v}}%)", { v: Math.round(app.aiScore) }) : "";

  let title = t("notif_submitted_title", "Đã gửi hồ sơ ứng tuyển");
  let message = t("notif_submitted_msg", "Đơn ứng tuyển vị trí {{job}} tại {{company}} đã được ghi nhận{{score}}.", { job: jobTitle, company: companyName, score: scoreText });
  let icon = "fas fa-paper-plane";
  let badgeClass = "bg-amber-50 text-amber-600 border-amber-100";

  switch (status) {
    case "VIEWED":
      title = t("notif_viewed_title", "Nhà tuyển dụng đã xem CV của bạn");
      message = t("notif_viewed_msg", "{{company}} vừa xem hồ sơ ứng tuyển của bạn cho vị trí {{job}}{{score}}.", { job: jobTitle, company: companyName, score: scoreText });
      icon = "fas fa-eye";
      badgeClass = "bg-blue-50 text-blue-600 border-blue-100";
      break;
    case "SHORTLISTED":
      title = t("notif_shortlisted_title", "Hồ sơ của bạn đã vào vòng ngắn");
      message = t("notif_shortlisted_msg", "Chúc mừng! {{company}} đã đưa hồ sơ của bạn vào danh sách tiềm năng cho vị trí {{job}}.", { job: jobTitle, company: companyName });
      icon = "fas fa-star";
      badgeClass = "bg-emerald-50 text-emerald-600 border-emerald-100";
      break;
    case "INTERVIEWING":
      title = t("notif_interview_title", "Bạn có lịch mời phỏng vấn mới");
      message = t("notif_interview_msg", "{{company}} đã chuyển hồ sơ vị trí {{job}} sang vòng phỏng vấn. Hãy kiểm tra email và chuẩn bị thật tốt nhé!", { job: jobTitle, company: companyName });
      icon = "fas fa-calendar-check";
      badgeClass = "bg-emerald-50 text-emerald-600 border-emerald-100";
      break;
    case "OFFERED":
    case "HIRED":
      title = t("notif_offer_title", "Chúc mừng! Bạn đã nhận được đề nghị / trúng tuyển");
      message = t("notif_offer_msg", "{{company}} đã cập nhật kết quả trúng tuyển cho vị trí {{job}}.", { job: jobTitle, company: companyName });
      icon = "fas fa-award";
      badgeClass = "bg-emerald-50 text-emerald-600 border-emerald-100";
      break;
    case "REJECTED":
      title = t("notif_rejected_title", "Cập nhật kết quả ứng tuyển");
      message = t("notif_rejected_msg", "Rất tiếc, hồ sơ cho vị trí {{job}} tại {{company}} hiện chưa phù hợp. Tiếp tục khám phá nhiều cơ hội khác nhé.", { job: jobTitle, company: companyName });
      icon = "fas fa-circle-info";
      badgeClass = "bg-red-50 text-red-500 border-red-100";
      break;
    default:
      break;
  }

  return {
    id: `app-${app.id}-${status}`,
    category: "APPLICATION",
    title,
    message,
    icon,
    badgeClass,
    createdAt: app.updatedAt || app.appliedAt || new Date().toISOString(),
    link: app.jobPostId ? `/candidate/jobs/${app.jobPostId}` : "/candidate/my-applications",
    actionLabel: t("notif_view_job", "Xem việc làm"),
  };
}

function mapDbNotification(n, t) {
  const type = String(n.type || "").toUpperCase();
  let icon = "fas fa-bell";
  let badgeClass = "bg-blue-50 text-blue-600 border-blue-100";
  if (type.includes("SUBMITTED")) {
    icon = "fas fa-paper-plane";
    badgeClass = "bg-amber-50 text-amber-600 border-amber-100";
  } else if (type.includes("VIEWED")) {
    icon = "fas fa-eye";
    badgeClass = "bg-blue-50 text-blue-600 border-blue-100";
  } else if (type.includes("SHORTLISTED")) {
    icon = "fas fa-star";
    badgeClass = "bg-emerald-50 text-emerald-600 border-emerald-100";
  } else if (type.includes("INTERVIEW")) {
    icon = "fas fa-calendar-check";
    badgeClass = "bg-emerald-50 text-emerald-600 border-emerald-100";
  } else if (type.includes("OFFER") || type.includes("HIRED")) {
    icon = "fas fa-award";
    badgeClass = "bg-emerald-50 text-emerald-600 border-emerald-100";
  } else if (type.includes("REJECTED")) {
    icon = "fas fa-circle-info";
    badgeClass = "bg-red-50 text-red-500 border-red-100";
  }
  return {
    id: `db-${n.id}`,
    dbId: n.id,
    category: type.startsWith("SYSTEM") ? "SYSTEM" : "APPLICATION",
    title: n.title || t("notifications_009", "Thông báo"),
    message: n.content || "",
    icon,
    badgeClass,
    createdAt: n.createdAt || new Date().toISOString(),
    dbRead: Boolean(n.read ?? n.isRead),
    link: n.referenceType === "JOB_POST" && n.referenceId ? `/candidate/jobs/${n.referenceId}` : "/candidate/my-applications",
    actionLabel: t("notif_view_job", "Xem việc làm"),
  };
}

export default function Notifications() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const storageKey = `itjob_notifications_state_${user?.id || user?.email || "guest"}`;

  const [dbNotifications, setDbNotifications] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [readIds, setReadIds] = useState([]);
  const [dismissedIds, setDismissedIds] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        setReadIds(Array.isArray(parsed.readIds) ? parsed.readIds : []);
        setDismissedIds(Array.isArray(parsed.dismissedIds) ? parsed.dismissedIds : []);
      } else {
        setReadIds([]);
        setDismissedIds([]);
      }
    } catch {
      setReadIds([]);
      setDismissedIds([]);
    }
  }, [storageKey]);

  useEffect(() => {
    let active = true;
    const loadNotifications = async () => {
      try {
        setLoading(true);
        const [dbRes, appRes] = await Promise.all([
          apiClient.get("/notifications").catch(() => null),
          applyingService.getMyApplications().catch(() => null),
        ]);
        const dbRaw = dbRes?.data?.data ?? dbRes?.data ?? [];
        const appRaw = appRes?.data?.data ?? appRes?.data ?? appRes;
        if (active) {
          setDbNotifications(Array.isArray(dbRaw) ? dbRaw : []);
          setApplications(Array.isArray(appRaw) ? appRaw : []);
        }
      } catch {
        if (active) {
          setDbNotifications([]);
          setApplications([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadNotifications();
    return () => {
      active = false;
    };
  }, []);

  const persistState = (nextReadIds, nextDismissedIds) => {
    setReadIds(nextReadIds);
    setDismissedIds(nextDismissedIds);
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ readIds: nextReadIds, dismissedIds: nextDismissedIds })
      );
    } catch {
      // ignore storage errors
    }
  };

  const allNotifications = useMemo(() => {
    const appNotifications = dbNotifications.length > 0
      ? dbNotifications.map((n) => mapDbNotification(n, t))
      : applications.map((app) => mapApplicationToNotification(app, t));

    const systemNotifications = [
      {
        id: "sys-welcome-profile",
        category: "SYSTEM",
        title: t("notifications_001", "Hoàn thiện hồ sơ để tăng độ chính xác AI Matching"),
        message:
          t("notifications_002", "Cập nhật đầy đủ học vấn, kinh nghiệm, dự án và kỹ năng giúp hệ thống gợi ý việc làm IT phù hợp hơn với bạn."),
        icon: "fas fa-user-check",
        badgeClass: "bg-emerald-50 text-emerald-600 border-emerald-100",
        createdAt: new Date(Date.now() - 3600 * 1000).toISOString(),
        link: "/profile",
        actionLabel: t("notif_update_profile", "Cập nhật hồ sơ"),
      },
      {
        id: "sys-email-alerts",
        category: "SYSTEM",
        title: t("notifications_003", "Thiết lập thông báo việc làm qua Email"),
        message:
          t("notifications_004", "Tạo tiêu chí theo từ khóa và địa điểm để nhận ngay tin tuyển dụng IT mới nhất mỗi ngày."),
        icon: "fas fa-paper-plane",
        badgeClass: "bg-blue-50 text-blue-600 border-blue-100",
        createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        link: "/candidate/email-subscriptions",
        actionLabel: t("notif_setup_now", "Thiết lập ngay"),
      },
    ];

    return [...appNotifications, ...systemNotifications]
      .filter((item) => !dismissedIds.includes(item.id))
      .map((item) => ({
        ...item,
        isRead: Boolean(item.dbRead) || readIds.includes(item.id),
      }))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [dbNotifications, applications, dismissedIds, readIds, t]);

  const counts = useMemo(() => {
    return {
      ALL: allNotifications.length,
      UNREAD: allNotifications.filter((n) => !n.isRead).length,
      APPLICATION: allNotifications.filter((n) => n.category === "APPLICATION").length,
      SYSTEM: allNotifications.filter((n) => n.category === "SYSTEM").length,
    };
  }, [allNotifications]);

  const filteredNotifications = useMemo(() => {
    switch (activeFilter) {
      case "UNREAD":
        return allNotifications.filter((n) => !n.isRead);
      case "APPLICATION":
        return allNotifications.filter((n) => n.category === "APPLICATION");
      case "SYSTEM":
        return allNotifications.filter((n) => n.category === "SYSTEM");
      default:
        return allNotifications;
    }
  }, [activeFilter, allNotifications]);

  const markAsRead = (id) => {
    const found = allNotifications.find((n) => n.id === id);
    if (found?.dbId) {
      apiClient.patch(`/notifications/${found.dbId}/read`).catch(() => {});
      setDbNotifications((prev) => prev.map((n) => (n.id === found.dbId ? { ...n, read: true } : n)));
    }
    if (readIds.includes(id)) return;
    persistState([...readIds, id], dismissedIds);
  };

  const markAllAsRead = () => {
    if (dbNotifications.length > 0) {
      apiClient.patch("/notifications/read-all").catch(() => {});
      setDbNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
    const merged = Array.from(new Set([...readIds, ...allNotifications.map((n) => n.id)]));
    persistState(merged, dismissedIds);
  };

  const dismissNotification = (id) => {
    const found = allNotifications.find((n) => n.id === id);
    if (found?.dbId) {
      apiClient.delete(`/notifications/${found.dbId}`).catch(() => {});
      setDbNotifications((prev) => prev.filter((n) => n.id !== found.dbId));
    }
    if (dismissedIds.includes(id)) return;
    persistState(readIds, [...dismissedIds, id]);
  };

  const clearReadNotifications = () => {
    const readVisibleIds = allNotifications.filter((n) => n.isRead).map((n) => n.id);
    if (readVisibleIds.length === 0) return;
    const mergedDismissed = Array.from(new Set([...dismissedIds, ...readVisibleIds]));
    persistState(readIds, mergedDismissed);
  };

  const filterTabs = [
    { id: "ALL", label: t("notifications_005", "Tất cả"), count: counts.ALL },
    { id: "UNREAD", label: t("notifications_006", "Chưa đọc"), count: counts.UNREAD },
    { id: "APPLICATION", label: t("notifications_007", "Ứng tuyển"), count: counts.APPLICATION },
    { id: "SYSTEM", label: t("notifications_008", "Hệ thống"), count: counts.SYSTEM },
  ];

  const formatTime = (isoDate) => {
    if (!isoDate) return "";
    try {
      return new Date(isoDate).toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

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
            {/* Header & Tabs */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                      {t("notifications_009", "Thông báo")}
                    </h1>
                    {counts.UNREAD > 0 && (
                      <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                        {counts.UNREAD} {t("notifications_010", "chưa đọc")}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {t("notifications_011", "Cập nhật trạng thái hồ sơ ứng tuyển và các thông báo quan trọng từ hệ thống")}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    disabled={counts.UNREAD === 0}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <i className="fas fa-check-double text-emerald-600" />
                    <span>{t("notifications_012", "Đánh dấu tất cả đã đọc")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearReadNotifications}
                    disabled={allNotifications.every((n) => !n.isRead)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <i className="fas fa-trash-alt" />
                    <span>{t("notifications_013", "Xóa đã đọc")}</span>
                  </button>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="mt-6 flex items-center gap-4 border-b border-gray-100 overflow-x-auto">
                {filterTabs.map((tab) => {
                  const active = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveFilter(tab.id)}
                      className={`pb-3 text-xs sm:text-sm whitespace-nowrap border-b-2 transition-all flex items-center gap-2 ${
                        active
                          ? "border-emerald-600 font-extrabold text-emerald-600"
                          : "border-transparent font-medium text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notification Feed */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              {loading ? (
                <div className="py-20 text-center text-gray-400">
                  <i className="fas fa-circle-notch fa-spin text-3xl text-emerald-600 mb-3" />
                  <p className="text-sm font-medium">{t("notifications_014", "Đang tải thông báo...")}</p>
                </div>
              ) : filteredNotifications.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {filteredNotifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => markAsRead(item.id)}
                      className={`p-5 sm:p-6 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                        item.isRead
                          ? "bg-white hover:bg-gray-50/70"
                          : "bg-emerald-50/35 hover:bg-emerald-50/55"
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="relative shrink-0">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.badgeClass}`}
                          >
                            <i className={item.icon} />
                          </div>
                          {!item.isRead && (
                            <span
                              className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-emerald-600"
                              title={t("notifications_006", "Chưa đọc")}
                            />
                          )}
                        </div>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className={`text-sm font-extrabold ${
                                item.isRead ? "text-gray-800" : "text-gray-900"
                              }`}
                            >
                              {item.title}
                            </h3>
                            <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-500">
                              {item.category === "APPLICATION" ? t("notifications_007", "Ứng tuyển") : t("notifications_008", "Hệ thống")}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-gray-600">
                            {item.message}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-gray-400">
                            <span>
                              <i className="far fa-clock mr-1" />
                              {formatTime(item.createdAt)}
                            </span>
                            {item.link && (
                              <Link
                                to={item.link}
                                onClick={() => markAsRead(item.id)}
                                className="font-bold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
                              >
                                <span>{item.actionLabel || t("notifications_015", "Xem chi tiết")}</span>
                                <i className="fas fa-arrow-right text-[10px]" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-2 self-end sm:self-center shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {!item.isRead && (
                          <button
                            type="button"
                            onClick={() => markAsRead(item.id)}
                            className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-50"
                          >
                            {t("notifications_016", "Đánh dấu đã đọc")}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => dismissNotification(item.id)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                          title={t("notifications_017", "Xóa thông báo")}
                        >
                          <i className="fas fa-times text-xs" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4">
                  <EmptyState
                    icon="fas fa-bell-slash"
                    title={
                      activeFilter === "ALL"
                        ? t("notifications_018", "Bạn chưa có thông báo nào")
                        : t("notifications_019", "Không có thông báo trong mục này")
                    }
                    description={
                      activeFilter === "ALL"
                        ? t("notifications_020", "Khi bạn ứng tuyển hoặc có cập nhật từ Nhà tuyển dụng, thông báo sẽ hiển thị tại đây.")
                        : t("notifications_021", "Thử chuyển sang mục Tất cả để xem các thông báo khác.")
                    }
                    actionText={
                      activeFilter === "ALL"
                        ? t("notifications_022", "Khám phá việc làm")
                        : t("notifications_023", "Xem tất cả thông báo")
                    }
                    actionLink={activeFilter === "ALL" ? "/candidate/jobs" : undefined}
                    onAction={
                      activeFilter === "ALL" ? undefined : () => setActiveFilter("ALL")
                    }
                  />
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
