// // src/features/patent/pages/visits/components/tabs/HistoryTab.jsx

// import { FiClock, FiCalendar, FiLock, FiFileText } from "react-icons/fi";
// import { useVisitHistory } from "../../../../queries/visits";
// import Loader from "../../../../common/Loader";
// import { usePermission } from "../../../../hooks/usePermission";

// // ==================== HELPERS ====================
// // ✅ Safe date formatter — ISO datetime ("...T...Z") aur date-only ("YYYY-MM-DD") dono handle
// const formatDate = (d) => {
//   if (!d) return "—";
//   try {
//     // Agar string mein "T" hai (ISO datetime) to direct parse,
//     // warna date-only maan kar local midnight se parse.
//     const dt =
//       typeof d === "string" && d.includes("T")
//         ? new Date(d)
//         : new Date(d + "T00:00:00");

//     if (isNaN(dt.getTime())) return "—";

//     return dt.toLocaleDateString("en-GB", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   } catch {
//     return "—";
//   }
// };

// const formatDateTime = (d) => {
//   if (!d) return "—";
//   try {
//     const dt = new Date(d);
//     if (isNaN(dt.getTime())) return "—";
//     return dt.toLocaleString("en-GB", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//     });
//   } catch {
//     return "—";
//   }
// };

// const formatTime12 = (t) => {
//   if (!t) return "—";
//   // Agar ISO datetime aa gaya to time nikalo
//   if (typeof t === "string" && t.includes("T")) {
//     try {
//       const dt = new Date(t);
//       if (isNaN(dt.getTime())) return "—";
//       return dt.toLocaleTimeString("en-GB", {
//         hour: "2-digit",
//         minute: "2-digit",
//         hour12: true,
//       });
//     } catch {
//       return "—";
//     }
//   }
//   // "HH:mm:ss" ya "HH:mm"
//   const [h, m] = t.slice(0, 5).split(":").map(Number);
//   const period = h >= 12 ? "PM" : "AM";
//   const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
//   return `${hr}:${String(m).padStart(2, "0")} ${period}`;
// };

// // ==================== STATUS BADGE ====================
// const STATUS_STYLES = {
//   waiting: "bg-warn-100 text-warn-900",
//   in_consultation: "bg-accent-50 text-accent-800",
//   completed: "bg-brand-50 text-brand-700",
//   cancelled: "bg-danger-50 text-danger-700",
//   no_show: "bg-danger-100 text-danger-900",
// };

// const STATUS_LABELS = {
//   waiting: "Waiting",
//   in_consultation: "In Consultation",
//   completed: "Completed",
//   cancelled: "Cancelled",
//   no_show: "No Show",
// };

// const TYPE_LABELS = {
//   consultation: "Consultation",
//   follow_up: "Follow Up",
//   walk_in: "Walk In",
// };

// // ==================== MAIN ====================
// const HistoryTab = ({ visitId }) => {
//   const { can } = usePermission();
//   const canView = can("visits", "view");

//   const { data: history = [], isLoading } = useVisitHistory(
//     canView ? visitId : null,
//   );

//   // ==================== ACCESS DENIED ====================
//   if (!canView) {
//     return (
//       <div className="flex flex-col items-center justify-center py-12 text-center">
//         <div className="flex h-14 w-14 items-center justify-center rounded-full bg-danger-50 text-danger-500">
//           <FiLock className="h-6 w-6" />
//         </div>
//         <p className="mt-3 text-sm font-semibold text-ink-900">Access Denied</p>
//         <p className="mt-1 max-w-sm text-xs text-ink-500">
//           You do not have permission to view visit history.
//         </p>
//       </div>
//     );
//   }

//   if (isLoading) return <Loader text="Loading history..." />;

//   if (!history || history.length === 0) {
//     return (
//       <div className="rounded-xl border border-dashed border-ink-200 bg-ink-50/40 py-12 text-center">
//         <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ink-100">
//           <FiClock className="h-5 w-5 text-ink-500" />
//         </div>
//         <p className="text-sm font-medium text-ink-700">No history found</p>
//         <p className="mt-1 text-xs text-ink-500">
//           No previous visits recorded for this patient.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-3">
//       <div className="flex items-center gap-2">
//         <FiClock className="h-4 w-4 text-ink-500" />
//         <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-600">
//           Visit History ({history.length})
//         </p>
//       </div>

//       <div className="space-y-2.5">
//         {history.map((h) => {
//           const isCurrent = String(h.id) === String(visitId);
//           const statusStyle =
//             STATUS_STYLES[h.status] || "bg-ink-100 text-ink-600";

//           return (
//             <div
//               key={h.id}
//               className={`overflow-hidden rounded-xl border bg-surface ${
//                 isCurrent
//                   ? "border-brand-300 ring-1 ring-brand-200"
//                   : "border-ink-100"
//               }`}
//             >
//               {/* Header row */}
//               <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 bg-ink-50/40 px-3 py-2">
//                 <div className="flex items-center gap-2">
//                   <code className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-700">
//                     #{h.id}
//                   </code>
//                   {isCurrent && (
//                     <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[9px] font-bold uppercase text-surface">
//                       Current
//                     </span>
//                   )}
//                   <span
//                     className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusStyle}`}
//                   >
//                     {STATUS_LABELS[h.status] || h.status}
//                   </span>
//                 </div>
//                 <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-600">
//                   <span className="inline-flex items-center gap-1">
//                     <FiCalendar className="h-3 w-3" />
//                     {formatDate(h.visit_date)}
//                   </span>
//                   {h.provider?.name && (
//                     <span className="text-ink-500">{h.provider.name}</span>
//                   )}
//                 </div>
//               </div>

//               {/* Body */}
//               <div className="space-y-2 p-3">
//                 <div className="flex flex-wrap items-center gap-2 text-[11px]">
//                   <span className="inline-flex rounded-full bg-accent-50 px-2 py-0.5 text-[10px] font-medium text-accent-800">
//                     {TYPE_LABELS[h.visit_type] || h.visit_type || "—"}
//                   </span>
//                   {h.consultation?.consultation_started_at && (
//                     <span className="text-ink-500">
//                       Started:{" "}
//                       {formatDateTime(h.consultation.consultation_started_at)}
//                     </span>
//                   )}
//                   {h.consultation?.consultation_completed_at && (
//                     <span className="text-ink-500">
//                       Completed:{" "}
//                       {formatDateTime(h.consultation.consultation_completed_at)}
//                     </span>
//                   )}
//                 </div>

//                 {h.consultation &&
//                   (h.consultation.symptoms ||
//                     h.consultation.clinical_details ||
//                     h.consultation.doctor_notes ||
//                     h.consultation.advice) && (
//                     <div className="grid grid-cols-1 gap-2 rounded-lg border border-ink-100 bg-ink-50/30 p-2.5 sm:grid-cols-2">
//                       {h.consultation.symptoms && (
//                         <Field
//                           label="Symptoms"
//                           value={h.consultation.symptoms}
//                         />
//                       )}
//                       {h.consultation.clinical_details && (
//                         <Field
//                           label="Clinical Details"
//                           value={h.consultation.clinical_details}
//                         />
//                       )}
//                       {h.consultation.doctor_notes && (
//                         <Field
//                           label="Doctor Notes"
//                           value={h.consultation.doctor_notes}
//                         />
//                       )}
//                       {h.consultation.advice && (
//                         <Field label="Advice" value={h.consultation.advice} />
//                       )}
//                     </div>
//                   )}
//               </div>
//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// };

// // ==================== SUB-COMPONENT ====================
// const Field = ({ label, value }) => (
//   <div>
//     <p className="text-[9px] font-semibold uppercase tracking-wide text-ink-500">
//       {label}
//     </p>
//     <p className="mt-0.5 whitespace-pre-wrap text-xs text-ink-800">{value}</p>
//   </div>
// );

// export default HistoryTab;

// src/features/patent/pages/visits/components/tabs/HistoryTab.jsx

import { useState } from "react";
import { FiClock, FiCalendar, FiLock, FiImage } from "react-icons/fi";
import { useVisitHistory, useVisitDocuments } from "../../../../queries/visits";
import Loader from "../../../../common/Loader";
import { usePermission } from "../../../../hooks/usePermission";

// ==================== HELPERS ====================
// ✅ Safe date formatter — ISO datetime ("...T...Z") aur date-only ("YYYY-MM-DD") dono handle
const formatDate = (d) => {
  if (!d) return "—";
  try {
    // Agar string mein "T" hai (ISO datetime) to direct parse,
    // warna date-only maan kar local midnight se parse.
    const dt =
      typeof d === "string" && d.includes("T")
        ? new Date(d)
        : new Date(d + "T00:00:00");

    if (isNaN(dt.getTime())) return "—";

    return dt.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
};

const formatDateTime = (d) => {
  if (!d) return "—";
  try {
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return "—";
    return dt.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "—";
  }
};

const formatTime12 = (t) => {
  if (!t) return "—";
  // Agar ISO datetime aa gaya to time nikalo
  if (typeof t === "string" && t.includes("T")) {
    try {
      const dt = new Date(t);
      if (isNaN(dt.getTime())) return "—";
      return dt.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return "—";
    }
  }
  // "HH:mm:ss" ya "HH:mm"
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hr}:${String(m).padStart(2, "0")} ${period}`;
};

// ✅ Image URL resolver — string ya object dono handle
const getImageUrl = (img) => {
  if (!img) return "";
  if (typeof img === "string") return img;
  return img.url || img.file_url || img.path || img.image_url || "";
};

// ✅ Sirf images filter karo documents list se
const isImageDoc = (doc) => {
  const type = (doc?.mime_type || doc?.file_type || "").toLowerCase();
  if (type.startsWith("image/")) return true;
  // fallback: extension se check
  const url = getImageUrl(doc).toLowerCase();
  return /\.(png|jpe?g|gif|webp|bmp|svg)(\?|$)/.test(url);
};

// ==================== STATUS BADGE ====================
const STATUS_STYLES = {
  waiting: "bg-warn-100 text-warn-900",
  in_consultation: "bg-accent-50 text-accent-800",
  completed: "bg-brand-50 text-brand-700",
  cancelled: "bg-danger-50 text-danger-700",
  no_show: "bg-danger-100 text-danger-900",
};

const STATUS_LABELS = {
  waiting: "Waiting",
  in_consultation: "In Consultation",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No Show",
};

const TYPE_LABELS = {
  consultation: "Consultation",
  follow_up: "Follow Up",
  walk_in: "Walk In",
};

// ==================== MAIN ====================
const HistoryTab = ({ visitId }) => {
  const { can } = usePermission();
  const canView = can("visits", "view");

  const [preview, setPreview] = useState(null); // { url, alt }

  const { data: history = [], isLoading } = useVisitHistory(
    canView ? visitId : null,
  );

  // ==================== ACCESS DENIED ====================
  if (!canView) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-danger-50 text-danger-500">
          <FiLock className="h-6 w-6" />
        </div>
        <p className="mt-3 text-sm font-semibold text-ink-900">Access Denied</p>
        <p className="mt-1 max-w-sm text-xs text-ink-500">
          You do not have permission to view visit history.
        </p>
      </div>
    );
  }

  if (isLoading) return <Loader text="Loading history..." />;

  if (!history || history.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-ink-200 bg-ink-50/40 py-12 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ink-100">
          <FiClock className="h-5 w-5 text-ink-500" />
        </div>
        <p className="text-sm font-medium text-ink-700">No history found</p>
        <p className="mt-1 text-xs text-ink-500">
          No previous visits recorded for this patient.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <FiClock className="h-4 w-4 text-ink-500" />
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-600">
          Visit History ({history.length})
        </p>
      </div>

      <div className="space-y-2.5">
        {history.map((h) => {
          const isCurrent = String(h.id) === String(visitId);
          const statusStyle =
            STATUS_STYLES[h.status] || "bg-ink-100 text-ink-600";

          return (
            <div
              key={h.id}
              className={`overflow-hidden rounded-xl border bg-surface ${
                isCurrent
                  ? "border-brand-300 ring-1 ring-brand-200"
                  : "border-ink-100"
              }`}
            >
              {/* Header row */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 bg-ink-50/40 px-3 py-2">
                <div className="flex items-center gap-2">
                  <code className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[10px] text-ink-700">
                    #{h.id}
                  </code>
                  {isCurrent && (
                    <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[9px] font-bold uppercase text-surface">
                      Current
                    </span>
                  )}
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusStyle}`}
                  >
                    {STATUS_LABELS[h.status] || h.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-600">
                  <span className="inline-flex items-center gap-1">
                    <FiCalendar className="h-3 w-3" />
                    {formatDate(h.visit_date)}
                  </span>
                  {h.provider?.name && (
                    <span className="text-ink-500">{h.provider.name}</span>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="space-y-2 p-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex rounded-full bg-accent-50 px-2 py-0.5 text-[10px] font-medium text-accent-800">
                    {TYPE_LABELS[h.visit_type] || h.visit_type || "—"}
                  </span>
                  {h.consultation?.consultation_started_at && (
                    <span className="text-ink-500">
                      Started:{" "}
                      {formatDateTime(h.consultation.consultation_started_at)}
                    </span>
                  )}
                  {h.consultation?.consultation_completed_at && (
                    <span className="text-ink-500">
                      Completed:{" "}
                      {formatDateTime(h.consultation.consultation_completed_at)}
                    </span>
                  )}
                </div>

                {h.consultation &&
                  (h.consultation.symptoms ||
                    h.consultation.clinical_details ||
                    h.consultation.doctor_notes ||
                    h.consultation.advice) && (
                    <div className="grid grid-cols-1 gap-2 rounded-lg border border-ink-100 bg-ink-50/30 p-2.5 sm:grid-cols-2">
                      {h.consultation.symptoms && (
                        <Field
                          label="Symptoms"
                          value={h.consultation.symptoms}
                        />
                      )}
                      {h.consultation.clinical_details && (
                        <Field
                          label="Clinical Details"
                          value={h.consultation.clinical_details}
                        />
                      )}
                      {h.consultation.doctor_notes && (
                        <Field
                          label="Doctor Notes"
                          value={h.consultation.doctor_notes}
                        />
                      )}
                      {h.consultation.advice && (
                        <Field label="Advice" value={h.consultation.advice} />
                      )}
                    </div>
                  )}

                {/* 🖼️ Images — documents API se per visit */}
                <HistoryImages visitId={h.id} onPreview={setPreview} />
              </div>
            </div>
          );
        })}
      </div>

      {/* 🖼️ Lightbox / Preview Modal */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/70 p-4"
          onClick={() => setPreview(null)}
        >
          <div
            className="max-h-[90vh] max-w-[90vw] overflow-hidden rounded-xl bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={preview.url}
              alt={preview.alt}
              className="max-h-[85vh] max-w-[85vw] object-contain"
            />
            <div className="flex justify-end border-t border-ink-100 p-2">
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="rounded-md bg-ink-100 px-3 py-1 text-xs font-medium text-ink-700 hover:bg-ink-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== HISTORY IMAGES (per visit) ====================
const HistoryImages = ({ visitId, onPreview }) => {
  const { data: docs = [] } = useVisitDocuments(visitId);

  // consultation.images + documents dono merge karo (images only)
  const images = (docs || [])
    .filter(isImageDoc)
    .map((doc) => ({
      url: getImageUrl(doc),
      alt: doc?.name || doc?.title || `Visit image`,
    }))
    .filter((img) => !!img.url);

  if (images.length === 0) return null;

  return (
    <div className="rounded-lg border border-ink-100 bg-ink-50/30 p-2.5">
      <div className="mb-1.5 flex items-center gap-1.5">
        <FiImage className="h-3 w-3 text-ink-500" />
        <p className="text-[9px] font-semibold uppercase tracking-wide text-ink-500">
          Documents ({images.length})
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {images.map((img, idx) => (
          <button
            type="button"
            key={idx}
            onClick={() => onPreview(img)}
            className="group relative h-16 w-16 overflow-hidden rounded-md border border-ink-200 bg-ink-100"
          >
            <img
              src={img.url}
              alt={img.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

// ==================== SUB-COMPONENT ====================
const Field = ({ label, value }) => (
  <div>
    <p className="text-[9px] font-semibold uppercase tracking-wide text-ink-500">
      {label}
    </p>
    <p className="mt-0.5 whitespace-pre-wrap text-xs text-ink-800">{value}</p>
  </div>
);

export default HistoryTab;
