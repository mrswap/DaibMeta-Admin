// src/features/patent/pages/bookingCalendar/components/EmergencyVisitsSection.jsx

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FiAlertTriangle, FiUser, FiClock } from "react-icons/fi";

// ==================== HELPERS ====================
const formatTime12 = (t) => {
  if (!t) return "";
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hr}:${String(m).padStart(2, "0")} ${period}`;
};

// ==================== COMPONENT ====================
const EmergencyVisitsSection = ({ visits = [], providerNameById = {} }) => {
  const navigate = useNavigate();

  const sortedVisits = useMemo(() => {
    return [...visits].sort((a, b) => {
      const ta = a.created_at ? new Date(a.created_at.replace(" ", "T")) : 0;
      const tb = b.created_at ? new Date(b.created_at.replace(" ", "T")) : 0;
      return tb - ta;
    });
  }, [visits]);

  const handleClick = (visit) => {
    if (!visit?.id) return;
    navigate(`/visits/${visit.id}`);
  };

  if (visits.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-xl border border-danger-200 bg-surface">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-danger-100 bg-danger-50/40 px-3 py-1.5">
        <FiAlertTriangle className="h-3 w-3 shrink-0 text-danger-600" />
        <p className="text-[10px] font-bold uppercase tracking-wide text-danger-800">
          Emergency Visits
        </p>
        <span className="rounded bg-danger-100 px-1 py-0.5 text-[9px] font-bold tabular-nums text-danger-700">
          {sortedVisits.length}
        </span>
      </div>

      {/* Horizontal scrollable small cards */}
      <div className="flex gap-2 overflow-x-auto p-2.5 [scrollbar-width:thin]">
        {sortedVisits.map((visit) => {
          const patientName = visit.patient?.name || "—";
          const providerName =
            visit.provider?.name || providerNameById[visit.provider?.id] || "—";
          const scheduleStart = visit.visit_schedule?.start_time;
          const scheduleEnd = visit.visit_schedule?.end_time;

          return (
            <button
              key={visit.id}
              type="button"
              onClick={() => handleClick(visit)}
              title={`Open emergency visit #${visit.id}`}
              className="group flex w-[140px] shrink-0 cursor-pointer flex-col gap-1.5 rounded-lg border border-ink-200 bg-surface p-2 text-left transition hover:border-danger-300 hover:shadow-sm"
            >
              {/* Patient Name (Primary) */}
              <div className="flex w-full items-center gap-1.5 overflow-hidden">
                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-danger-50 text-danger-600">
                  <FiUser className="h-2.5 w-2.5" />
                </div>
                <p className="truncate text-[11px] font-bold text-ink-900 group-hover:text-danger-700">
                  {patientName}
                </p>
              </div>

              {/* Provider Name */}
              <p className="w-full truncate text-[9px] font-medium text-ink-500">
                {providerName}
              </p>

              {/* Time */}
              {scheduleStart ? (
                <div className="flex w-full items-center gap-1 rounded bg-ink-50 px-1.5 py-0.5 text-[9px] tabular-nums text-ink-600">
                  <FiClock className="h-2.5 w-2.5 shrink-0 text-ink-400" />
                  <span className="truncate">
                    {formatTime12(scheduleStart)}
                    {scheduleEnd ? ` - ${formatTime12(scheduleEnd)}` : ""}
                  </span>
                </div>
              ) : (
                <div className="flex w-full items-center gap-1 rounded bg-ink-50 px-1.5 py-0.5 text-[9px] text-ink-400">
                  No time set
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default EmergencyVisitsSection;
