import React from "react";
import { useTranslation } from "react-i18next";

export default function StatusBadge({ status }) {
    const { t } = useTranslation();

    let color = "bg-gray-100 text-gray-600";
    let labelKey = "";

    switch(status) {
        case 'ACTIVE':
            color = "bg-emerald-50 text-emerald-700";
            labelKey = "status_active";
            break;
        case 'PENDING':
            color = "bg-amber-50 text-amber-700";
            labelKey = "status_pending";
            break;
        case 'CLOSED':
        case 'EXPIRED':
            color = "bg-red-50 text-red-700";
            labelKey = "status_expired";
            break;
        case 'HIDDEN':
            color = "bg-gray-100 text-gray-600";
            labelKey = "status_hidden";
            break;
        case 'REJECTED':
            color = "bg-red-50 text-red-700";
            labelKey = "status_rejected";
            break;
        default:
            labelKey = status;
    }

    return (
        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${color} whitespace-nowrap`}>
            {t(labelKey) || status}
        </span>
    );
}