import React, { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import Chart from "chart.js/auto";
import { useTranslation } from "react-i18next";

export default function AdminChartCard({
  title,
  subtitle,
  type = "bar",
  data,
  options = {},
  heightClass = "h-64",
  icon = "fas fa-chart-bar",
  headerRight = null,
  emptyText,
}) {
  const { t } = useTranslation();
  const canvasRef = useRef(null);
  const chartInstanceRef = useRef(null);

  const hasData =
    data &&
    Array.isArray(data.datasets) &&
    data.datasets.some((ds) => Array.isArray(ds.data) && ds.data.some((val) => Number(val) > 0));

  useEffect(() => {
    if (!canvasRef.current || !hasData) return undefined;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext("2d");
    chartInstanceRef.current = new Chart(ctx, {
      type,
      data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...options,
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              usePointStyle: true,
              boxWidth: 8,
              padding: 16,
              font: { size: 11, weight: "600" },
              color: "#475569",
            },
          },
          tooltip: {
            backgroundColor: "#0f172a",
            titleFont: { size: 12, weight: "bold" },
            bodyFont: { size: 11 },
            padding: 10,
            cornerRadius: 10,
          },
          ...(options.plugins || {}),
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
  }, [type, data, options, hasData]);

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <i className={`${icon} text-sm`} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
        </div>
        {headerRight}
      </div>

      <div className={`relative w-full ${heightClass}`}>
        {hasData ? (
          <canvas ref={canvasRef} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-xs text-slate-400">
            <i className="fas fa-chart-pie mb-2 text-2xl text-slate-300" />
            <span>{emptyText ?? t("chart_empty", "Chưa có dữ liệu thống kê")}</span>
          </div>
        )}
      </div>
    </div>
  );
}

AdminChartCard.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  type: PropTypes.oneOf(["bar", "line", "doughnut", "pie"]),
  data: PropTypes.object,
  options: PropTypes.object,
  heightClass: PropTypes.string,
  icon: PropTypes.string,
  headerRight: PropTypes.node,
  emptyText: PropTypes.string,
};
