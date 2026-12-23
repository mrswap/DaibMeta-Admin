// // src/features/patent/pages/healthQuiz/leaderboard/HealthQuizPatientLeaderboard.jsx

// import { useParams, useNavigate } from "react-router-dom";
// import {
//   FiArrowLeft,
//   FiUser,
//   FiMail,
//   FiAward,
//   FiClock,
//   FiCheckCircle,
//   FiXCircle,
//   FiAlertCircle,
//   FiEye,
//   FiLock,
// } from "react-icons/fi";

// import { useHealthQuizPatientLeaderboard } from "../../../queries/healthQuiz";
// import Loader from "../../../common/Loader";
// import CustomeTable from "../../../common/table/CustomeTable";
// import { usePermission } from "../../../hooks/usePermission";

// const formatTime = (seconds) => {
//   if (!seconds && seconds !== 0) return "—";
//   const m = Math.floor(seconds / 60);
//   const s = seconds % 60;
//   return `${m}m ${s}s`;
// };

// const HealthQuizPatientLeaderboard = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { can, isLoading: permLoading } = usePermission();

//   // ==================== PERMISSIONS ====================
//   const canView = can("health_quiz", "view");

//   const { data, isLoading, isError } = useHealthQuizPatientLeaderboard(id, {
//     enabled: canView,
//   });

//   const handleView = (attemptId) => {
//     if (!canView) return;
//     navigate(`/health-quiz/history/${attemptId}`);
//   };

//   // ==================== PAGE ACCESS GUARD ====================
//   if (permLoading && !canView) {
//     return <Loader text="Checking permissions..." />;
//   }

//   if (!canView) {
//     return (
//       <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
//         <div className="flex h-16 w-16 items-center justify-center rounded-full bg-danger-50 text-danger-500">
//           <FiLock className="h-7 w-7" />
//         </div>
//         <h2 className="mt-4 text-lg font-semibold text-ink-900">
//           Access Denied
//         </h2>
//         <p className="mt-1 max-w-md text-sm text-ink-500">
//           You do not have permission to view patient quiz performance. Please
//           contact your administrator.
//         </p>
//         <button
//           onClick={() => navigate("/health-quiz/leaderboard")}
//           className="mt-4 cursor-pointer rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-surface hover:bg-brand-700"
//         >
//           Back to Leaderboard
//         </button>
//       </div>
//     );
//   }

//   if (isLoading) return <Loader text="Loading patient details..." />;

//   if (isError || !data) {
//     return (
//       <div className="space-y-4">
//         <div className="flex items-center gap-4">
//           <button
//             onClick={() => navigate("/health-quiz/leaderboard")}
//             className="cursor-pointer rounded-lg border border-ink-200 bg-surface p-2 text-ink-600 transition-colors hover:bg-ink-50"
//           >
//             <FiArrowLeft className="h-5 w-5" />
//           </button>
//           <h1 className="text-xl font-bold text-ink-900">Patient Not Found</h1>
//         </div>
//         <div className="rounded-xl border border-ink-100 bg-surface p-10 text-center">
//           <FiAlertCircle className="mx-auto h-8 w-8 text-danger-500" />
//           <p className="mt-3 text-sm text-ink-600">
//             No completed quiz attempt found for this patient.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   const patient = data.patient || {};
//   const bestAttempt = data.best_attempt || {};
//   const attempts = data.attempts || [];

//   // ==================== ATTEMPT HISTORY COLUMNS ====================
//   const columns = [
//     {
//       header: "Attempt",
//       render: (_, row) => (
//         <span className="inline-flex items-center justify-center rounded-md bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-700">
//           #{row.attempt_number}
//         </span>
//       ),
//     },
//     {
//       header: "Questions",
//       render: (_, row) => (
//         <span className="text-xs text-ink-600">{row.total_questions || 0}</span>
//       ),
//     },
//     {
//       header: "Score",
//       render: (_, row) => (
//         <div className="flex flex-col">
//           <span className="text-xs font-semibold text-ink-900">
//             {row.obtained_marks} / {row.total_marks}
//           </span>
//           <div className="mt-0.5 flex gap-1 text-[10px]">
//             <span className="text-brand-600">
//               {row.correct_answers} correct
//             </span>
//             <span className="text-ink-400">·</span>
//             <span className="text-danger-500">{row.wrong_answers} wrong</span>
//           </div>
//         </div>
//       ),
//     },
//     {
//       header: "Time",
//       render: (_, row) => (
//         <span className="inline-flex items-center gap-1 text-xs text-ink-600">
//           <FiClock className="h-3 w-3 text-ink-400" />
//           {formatTime(row.time_taken_seconds)}
//         </span>
//       ),
//     },
//     {
//       header: "Submitted",
//       render: (_, row) => (
//         <span className="text-xs text-ink-600 whitespace-nowrap">
//           {row.submitted_at
//             ? new Date(row.submitted_at).toLocaleString(undefined, {
//                 day: "2-digit",
//                 month: "short",
//                 year: "numeric",
//                 hour: "2-digit",
//                 minute: "2-digit",
//               })
//             : "—"}
//         </span>
//       ),
//     },
//     {
//       header: "Actions",
//       align: "right",
//       render: (_, row) => (
//         <div className="flex items-center justify-end gap-1">
//           {/* Option A: View allowed */}
//           <button
//             onClick={() => handleView(row.id)}
//             className="cursor-pointer rounded-md p-1.5 text-ink-500 transition-colors hover:bg-brand-50 hover:text-brand-600"
//             title="View Attempt Details"
//           >
//             <FiEye className="h-4 w-4" />
//           </button>
//         </div>
//       ),
//     },
//   ];

//   return (
//     <div className="space-y-5">
//       {/* Header */}
//       <div className="flex items-center gap-4">
//         <button
//           onClick={() => navigate("/health-quiz/leaderboard")}
//           className="cursor-pointer rounded-lg border border-ink-200 bg-surface p-2 transition-colors hover:bg-ink-50"
//           title="Go back"
//         >
//           <FiArrowLeft className="h-5 w-5 text-ink-700" />
//         </button>
//         <div>
//           <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
//             {patient.name}
//           </h1>
//           <p className="mt-0.5 text-xs text-ink-500 sm:text-sm">
//             Patient Performance
//           </p>
//         </div>
//       </div>

//       <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
//         {/* Left Column: Patient Info + Best Performance */}
//         <div className="space-y-5 lg:col-span-1">
//           {/* Patient Info */}
//           <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden">
//             <div className="bg-ink-50/50 px-5 py-3 border-b border-ink-100 flex items-center gap-2">
//               <FiUser className="text-brand-600 h-4 w-4" />
//               <h2 className="text-sm font-semibold text-ink-900">
//                 Patient Information
//               </h2>
//             </div>
//             <div className="p-5 space-y-3 text-sm">
//               <div>
//                 <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
//                   Name
//                 </p>
//                 <p className="mt-0.5 font-medium text-ink-900">
//                   {patient.name || "—"}
//                 </p>
//               </div>
//               <div>
//                 <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
//                   Email
//                 </p>
//                 <a
//                   href={`mailto:${patient.email}`}
//                   className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-brand-600 hover:underline"
//                 >
//                   <FiMail className="h-3.5 w-3.5" />
//                   {patient.email || "—"}
//                 </a>
//               </div>
//               <div>
//                 <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
//                   Patient ID
//                 </p>
//                 <p className="mt-0.5 text-ink-700">#{patient.id || "—"}</p>
//               </div>
//             </div>
//           </div>

//           {/* Best Performance Card */}
//           <div className="rounded-xl border border-brand-200 bg-brand-50/50 shadow-sm overflow-hidden">
//             <div className="px-5 py-3 border-b border-brand-100 flex items-center gap-2">
//               <FiAward className="text-brand-600 h-4 w-4" />
//               <h2 className="text-sm font-semibold text-brand-900">
//                 Best Performance
//               </h2>
//             </div>
//             <div className="p-5 space-y-4">
//               <div className="text-center">
//                 <p className="text-3xl font-bold text-brand-700">
//                   {bestAttempt.obtained_marks}{" "}
//                   <span className="text-lg text-brand-500">
//                     / {bestAttempt.total_marks}
//                   </span>
//                 </p>
//                 <p className="mt-1 text-xs text-ink-500">
//                   Attempt #{bestAttempt.attempt_number}
//                 </p>
//               </div>

//               <div className="grid grid-cols-2 gap-3">
//                 <div className="rounded-lg border border-brand-200 bg-surface p-3 text-center">
//                   <p className="text-[10px] font-medium uppercase text-brand-600">
//                     Correct
//                   </p>
//                   <p className="mt-0.5 text-lg font-bold text-brand-700">
//                     {bestAttempt.correct_answers}
//                   </p>
//                 </div>
//                 <div className="rounded-lg border border-danger-200 bg-surface p-3 text-center">
//                   <p className="text-[10px] font-medium uppercase text-danger-600">
//                     Wrong
//                   </p>
//                   <p className="mt-0.5 text-lg font-bold text-danger-700">
//                     {bestAttempt.wrong_answers}
//                   </p>
//                 </div>
//               </div>

//               <div className="rounded-lg border border-ink-100 bg-surface px-3 py-2 text-xs">
//                 <div className="flex items-center justify-between text-ink-600">
//                   <span>Time Taken</span>
//                   <span className="font-semibold text-ink-800">
//                     {formatTime(bestAttempt.time_taken_seconds)}
//                   </span>
//                 </div>
//                 <div className="mt-1 flex items-center justify-between text-ink-600">
//                   <span>Submitted</span>
//                   <span className="font-semibold text-ink-800">
//                     {bestAttempt.submitted_at
//                       ? new Date(bestAttempt.submitted_at).toLocaleDateString()
//                       : "—"}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Right Column: Attempt History Table */}
//         <div className="space-y-5 lg:col-span-2">
//           <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden">
//             <div className="bg-ink-50/50 px-5 py-3 border-b border-ink-100 flex items-center gap-2">
//               <FiCheckCircle className="text-brand-600 h-4 w-4" />
//               <h2 className="text-sm font-semibold text-ink-900">
//                 Attempt History
//               </h2>
//             </div>
//             <div className="overflow-x-auto">
//               <CustomeTable
//                 columns={columns}
//                 data={attempts}
//                 emptyText="No attempts found."
//               />
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default HealthQuizPatientLeaderboard;

// src/features/patent/pages/healthQuiz/leaderboard/HealthQuizPatientLeaderboard.jsx

import { useState, useMemo, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiUser,
  FiMail,
  FiAward,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiEye,
  FiLock,
  FiGift,
  FiTag,
  FiPercent,
  FiSearch,
  FiSave,
  FiCheck,
} from "react-icons/fi";

import {
  useHealthQuizPatientLeaderboard,
  useHealthQuizAttemptRewards,
  useAssignHealthQuizRewards,
} from "../../../queries/healthQuiz";
import { useStoreCoupons } from "../../../queries/storeCoupons";
import Loader from "../../../common/Loader";
import CustomeTable from "../../../common/table/CustomeTable";
import { usePermission } from "../../../hooks/usePermission";

// ==================== HELPERS ====================
const formatTime = (seconds) => {
  if (!seconds && seconds !== 0) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
};

const formatDate = (str) => {
  if (!str) return "—";
  try {
    return new Date(str.replace(" ", "T")).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return str;
  }
};

const formatDiscount = (coupon) => {
  if (!coupon) return "—";
  if (coupon.discount_label) return coupon.discount_label;
  if (coupon.value_type === "percentage") return `${Number(coupon.value)}% OFF`;
  return `₹${Number(coupon.value).toFixed(0)} OFF`;
};

const HealthQuizPatientLeaderboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can, isLoading: permLoading } = usePermission();

  // ==================== PERMISSIONS ====================
  const canView = can("health_quiz", "view");
  const canManage = can("health_quiz", "manage");

  const { data, isLoading, isError } = useHealthQuizPatientLeaderboard(id, {
    enabled: canView,
  });

  const handleView = (attemptId) => {
    if (!canView) return;
    navigate(`/health-quiz/history/${attemptId}`);
  };

  // ==================== ACCESS GUARD ====================
  if (permLoading && !canView) {
    return <Loader text="Checking permissions..." />;
  }

  if (!canView) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-danger-50 text-danger-500">
          <FiLock className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-ink-900">
          Access Denied
        </h2>
        <p className="mt-1 max-w-md text-sm text-ink-500">
          You do not have permission to view patient quiz performance. Please
          contact your administrator.
        </p>
        <button
          onClick={() => navigate("/health-quiz/leaderboard")}
          className="mt-4 cursor-pointer rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-surface hover:bg-brand-700"
        >
          Back to Leaderboard
        </button>
      </div>
    );
  }

  if (isLoading) return <Loader text="Loading patient details..." />;

  if (isError || !data) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/health-quiz/leaderboard")}
            className="cursor-pointer rounded-lg border border-ink-200 bg-surface p-2 text-ink-600 transition-colors hover:bg-ink-50"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-bold text-ink-900">Patient Not Found</h1>
        </div>
        <div className="rounded-xl border border-ink-100 bg-surface p-10 text-center">
          <FiAlertCircle className="mx-auto h-8 w-8 text-danger-500" />
          <p className="mt-3 text-sm text-ink-600">
            No completed quiz attempt found for this patient.
          </p>
        </div>
      </div>
    );
  }

  const patient = data.patient || {};
  const bestAttempt = data.best_attempt || {};
  const attempts = data.attempts || [];

  // ==================== TABLE COLUMNS ====================
  const columns = [
    {
      header: "Attempt",
      render: (_, row) => (
        <span className="inline-flex items-center justify-center rounded-md bg-ink-100 px-2 py-0.5 text-xs font-semibold text-ink-700">
          #{row.attempt_number}
        </span>
      ),
    },
    {
      header: "Questions",
      render: (_, row) => (
        <span className="text-xs text-ink-600">{row.total_questions || 0}</span>
      ),
    },
    {
      header: "Score",
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-ink-900">
            {row.obtained_marks} / {row.total_marks}
          </span>
          <div className="mt-0.5 flex gap-1 text-[10px] whitespace-nowrap">
            <span className="text-brand-600">{row.correct_answers}✓</span>
            <span className="text-ink-400">·</span>
            <span className="text-danger-500">{row.wrong_answers}✗</span>
          </div>
        </div>
      ),
    },
    {
      header: "Time",
      render: (_, row) => (
        <span className="inline-flex items-center gap-1 text-xs text-ink-600 whitespace-nowrap">
          <FiClock className="h-3 w-3 text-ink-400" />
          {formatTime(row.time_taken_seconds)}
        </span>
      ),
    },
    {
      header: "Submitted",
      render: (_, row) => (
        <span className="text-xs text-ink-600 whitespace-nowrap">
          {row.submitted_at
            ? new Date(row.submitted_at).toLocaleString(undefined, {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—"}
        </span>
      ),
    },
    {
      header: "Actions",
      align: "right",
      render: (_, row) => (
        <div className="flex items-center justify-end">
          <button
            onClick={() => handleView(row.id)}
            className="cursor-pointer rounded-md p-1.5 text-ink-500 transition-colors hover:bg-brand-50 hover:text-brand-600"
            title="View Attempt Details"
          >
            <FiEye className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/health-quiz/leaderboard")}
          className="cursor-pointer rounded-lg border border-ink-200 bg-surface p-2 transition-colors hover:bg-ink-50"
          title="Go back"
        >
          <FiArrowLeft className="h-4 w-4 text-ink-700" />
        </button>
        <div className="min-w-0">
          <h1 className="font-jakarta text-lg font-bold text-ink-900 sm:text-xl truncate">
            {patient.name || "Patient"}
          </h1>
          <p className="text-xs text-ink-500">Patient Quiz Performance</p>
        </div>
      </div>

      {/* TOP ROW: Patient Info + Best Performance */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Patient Info Card */}
        <div className="rounded-xl border border-ink-100 bg-surface overflow-hidden">
          <div className="bg-ink-50/60 px-4 py-2.5 border-b border-ink-100 flex items-center gap-2">
            <FiUser className="text-brand-600 h-3.5 w-3.5" />
            <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-600">
              Patient Info
            </h2>
          </div>
          <div className="divide-y divide-ink-100 text-sm">
            <div className="px-4 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-ink-400">
                Name
              </p>
              <p className="mt-0.5 font-medium text-ink-900 truncate">
                {patient.name || "—"}
              </p>
            </div>
            <div className="px-4 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-ink-400">
                Email
              </p>
              <a
                href={`mailto:${patient.email}`}
                className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:underline truncate max-w-full"
              >
                <FiMail className="h-3 w-3 shrink-0" />
                <span className="truncate">{patient.email || "—"}</span>
              </a>
            </div>
            <div className="px-4 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-wide text-ink-400">
                Patient ID
              </p>
              <p className="mt-0.5 text-xs font-semibold text-ink-700">
                #{patient.id || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Best Performance Card */}
        <div className="rounded-xl border border-brand-200 bg-brand-50/40 overflow-hidden">
          <div className="bg-brand-50/80 px-4 py-2.5 border-b border-brand-100 flex items-center gap-2">
            <FiAward className="text-brand-600 h-3.5 w-3.5" />
            <h2 className="text-xs font-semibold uppercase tracking-wide text-brand-800">
              Best Performance
            </h2>
          </div>
          <div className="p-4 space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-2xl font-bold text-brand-700 leading-none">
                  {bestAttempt.obtained_marks ?? "—"}{" "}
                  <span className="text-sm font-semibold text-brand-500">
                    / {bestAttempt.total_marks ?? "—"}
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-ink-500">
                  Attempt #{bestAttempt.attempt_number ?? "—"}
                </p>
              </div>
              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
                Best
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-brand-200 bg-surface px-2.5 py-2 text-center">
                <p className="text-[10px] font-medium uppercase text-brand-600">
                  Correct
                </p>
                <p className="mt-0.5 text-base font-bold text-brand-700">
                  {bestAttempt.correct_answers ?? 0}
                </p>
              </div>
              <div className="rounded-lg border border-danger-200 bg-surface px-2.5 py-2 text-center">
                <p className="text-[10px] font-medium uppercase text-danger-600">
                  Wrong
                </p>
                <p className="mt-0.5 text-base font-bold text-danger-700">
                  {bestAttempt.wrong_answers ?? 0}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-ink-100 bg-surface px-3 py-2 text-[11px] space-y-1">
              <div className="flex items-center justify-between text-ink-600">
                <span>Time Taken</span>
                <span className="font-semibold text-ink-800">
                  {formatTime(bestAttempt.time_taken_seconds)}
                </span>
              </div>
              <div className="flex items-center justify-between text-ink-600">
                <span>Submitted</span>
                <span className="font-semibold text-ink-800">
                  {bestAttempt.submitted_at
                    ? new Date(bestAttempt.submitted_at).toLocaleDateString(
                        "en-GB",
                        { day: "2-digit", month: "short", year: "numeric" },
                      )
                    : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE: Attempt History Table */}
      <div className="rounded-xl border border-ink-100 bg-surface overflow-hidden">
        <div className="bg-ink-50/60 px-4 py-2.5 border-b border-ink-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiCheckCircle className="text-brand-600 h-3.5 w-3.5" />
            <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-600">
              Attempt History
            </h2>
          </div>
          <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-semibold text-ink-700">
            {attempts.length} total
          </span>
        </div>
        <div className="overflow-x-auto">
          <CustomeTable
            columns={columns}
            data={attempts}
            emptyText="No attempts found."
          />
        </div>
      </div>

      {/* BOTTOM: Attempt Rewards (Coupons) */}
      <AttemptRewardsSection attempts={attempts} canManage={canManage} />
    </div>
  );
};

// ==================== ATTEMPT REWARDS SECTION ====================
const AttemptRewardsSection = ({ attempts, canManage }) => {
  const [selectedAttemptId, setSelectedAttemptId] = useState(null);

  useEffect(() => {
    if (!selectedAttemptId && attempts.length > 0) {
      setSelectedAttemptId(attempts[0].id);
    }
  }, [attempts, selectedAttemptId]);

  const selectedAttempt = attempts.find((a) => a.id === selectedAttemptId);

  return (
    <div className="rounded-xl border border-ink-100 bg-surface overflow-hidden">
      {/* Header */}
      <div className="bg-ink-50/60 px-4 py-3 border-b border-ink-100 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <FiGift className="text-brand-600 h-4 w-4" />
          <div>
            <h2 className="text-sm font-semibold text-ink-900">
              Attempt Rewards (Coupons)
            </h2>
            <p className="text-[11px] text-ink-500">
              View and assign store coupons to quiz attempts
            </p>
          </div>
        </div>

        {attempts.length > 0 && (
          <div className="flex items-center gap-2">
            <label className="text-[11px] font-medium uppercase tracking-wide text-ink-500 hidden sm:inline">
              Select Attempt
            </label>
            <select
              value={selectedAttemptId || ""}
              onChange={(e) => setSelectedAttemptId(Number(e.target.value))}
              className="h-9 cursor-pointer rounded-lg border border-ink-200 bg-surface px-3 text-xs font-medium text-ink-900 outline-none focus:border-brand-500"
            >
              {attempts.map((a) => (
                <option key={a.id} value={a.id}>
                  Attempt #{a.attempt_number} — {a.obtained_marks}/
                  {a.total_marks}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        {attempts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-ink-200 bg-ink-50/40 py-8 text-center text-xs text-ink-500">
            No attempts available to assign rewards.
          </div>
        ) : !selectedAttempt ? (
          <div className="py-6 text-center text-xs text-ink-500">
            Select an attempt to view rewards.
          </div>
        ) : (
          <AttemptRewardsPanel
            key={selectedAttempt.id}
            attempt={selectedAttempt}
            canManage={canManage}
          />
        )}
      </div>
    </div>
  );
};

// ==================== ATTEMPT REWARDS PANEL ====================
const AttemptRewardsPanel = ({ attempt, canManage }) => {
  const attemptId = attempt.id;

  const { data: rewards = [], isLoading: rewardsLoading } =
    useHealthQuizAttemptRewards(attemptId, { enabled: !!attemptId });

  const { data: couponsData } = useStoreCoupons(
    { per_page: 100 },
    { enabled: canManage },
  );
  const allCoupons = couponsData?.list || [];

  const assignMutation = useAssignHealthQuizRewards();

  const [selectedIds, setSelectedIds] = useState([]);
  const [couponSearch, setCouponSearch] = useState("");
  const initializedRef = useRef(false);

  // Prefill selected only ONCE per attempt load
  useEffect(() => {
    if (!rewardsLoading && !initializedRef.current) {
      const ids = (rewards || []).map((r) => r.coupon_id);
      setSelectedIds(ids);
      initializedRef.current = true;
    }
  }, [rewardsLoading, rewards]);

  const filteredCoupons = useMemo(() => {
    const q = couponSearch.trim().toLowerCase();
    if (!q) return allCoupons;
    return allCoupons.filter(
      (c) =>
        c.coupon_code?.toLowerCase().includes(q) ||
        c.coupon_name?.toLowerCase().includes(q),
    );
  }, [allCoupons, couponSearch]);

  const toggleCoupon = (couponId) => {
    setSelectedIds((prev) =>
      prev.includes(couponId)
        ? prev.filter((cid) => cid !== couponId)
        : [...prev, couponId],
    );
  };

  const hasChanges =
    JSON.stringify([...selectedIds].sort()) !==
    JSON.stringify([...(rewards || []).map((r) => r.coupon_id)].sort());

  const handleSave = () => {
    if (!canManage) return;
    assignMutation.mutate({ attemptId, couponIds: selectedIds });
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Left: Currently Assigned */}
      <div className="rounded-lg border border-ink-200 bg-surface overflow-hidden flex flex-col">
        <div className="flex items-center justify-between border-b border-ink-100 bg-ink-50/40 px-3.5 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-600">
            Assigned Coupons
          </p>
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
            {(rewards || []).length}
          </span>
        </div>
        <div className="max-h-72 space-y-2 overflow-y-auto p-3 flex-1">
          {rewardsLoading ? (
            <div className="py-8 text-center text-xs text-ink-500">
              Loading rewards...
            </div>
          ) : (rewards || []).length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-ink-200 bg-ink-50/40 py-10 text-center">
              <FiGift className="h-5 w-5 text-ink-400" />
              <p className="mt-2 text-xs font-medium text-ink-600">
                No coupons assigned
              </p>
              <p className="mt-0.5 text-[10px] text-ink-400">
                Select coupons from the right panel to assign
              </p>
            </div>
          ) : (
            (rewards || []).map((reward) => {
              const coupon = reward.coupon || {};
              const isPercentage = coupon.value_type === "percentage";
              return (
                <div
                  key={reward.id}
                  className="flex items-start gap-2.5 rounded-lg border border-ink-200 bg-surface p-2.5 hover:border-ink-300 transition"
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
                      isPercentage
                        ? "bg-accent-50 text-accent-700"
                        : "bg-brand-50 text-brand-700"
                    }`}
                  >
                    {isPercentage ? (
                      <FiPercent className="h-3.5 w-3.5" />
                    ) : (
                      <FiTag className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <code className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-800">
                        {coupon.coupon_code || "—"}
                      </code>
                      <span
                        className={`inline-flex rounded-full px-1.5 py-0.5 text-[9px] font-medium ${
                          coupon.status
                            ? "bg-brand-50 text-brand-700"
                            : "bg-ink-100 text-ink-600"
                        }`}
                      >
                        {coupon.status ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-medium text-ink-900">
                      {coupon.coupon_name || "—"}
                    </p>
                    <p className="mt-0.5 text-[10px] text-ink-500">
                      {formatDiscount(coupon)} · Exp{" "}
                      {formatDate(coupon.expiry_date)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Assign Coupons */}
      <div className="rounded-lg border border-ink-200 bg-surface overflow-hidden flex flex-col">
        <div className="flex items-center justify-between border-b border-ink-100 bg-ink-50/40 px-3.5 py-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-600">
            Select Coupons
          </p>
          <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-semibold text-ink-700">
            {selectedIds.length} selected
          </span>
        </div>
        <div className="space-y-3 p-3 flex-1 flex flex-col">
          {!canManage ? (
            <div className="rounded-lg border border-ink-200 bg-ink-50/50 px-3 py-3 text-xs text-ink-500">
              You need <code className="font-semibold">health_quiz.manage</code>{" "}
              permission to assign coupons.
            </div>
          ) : (
            <>
              {/* Search */}
              <div className="flex items-center gap-2 rounded-lg border border-form-border bg-form-bg px-2.5">
                <FiSearch className="h-3.5 w-3.5 shrink-0 text-ink-400" />
                <input
                  type="text"
                  placeholder="Search by code or name..."
                  value={couponSearch}
                  onChange={(e) => setCouponSearch(e.target.value)}
                  className="h-9 w-full bg-transparent text-xs outline-none placeholder:text-form-placeholder"
                />
              </div>

              {/* Checklist */}
              <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1 flex-1">
                {filteredCoupons.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-ink-200 bg-ink-50/40 py-6 text-center text-[11px] text-ink-500">
                    {couponSearch
                      ? "No coupons match your search."
                      : "No coupons available."}
                  </div>
                ) : (
                  filteredCoupons.map((coupon) => {
                    const checked = selectedIds.includes(coupon.id);
                    const isPercentage = coupon.value_type === "percentage";
                    return (
                      <div
                        key={coupon.id}
                        onClick={() => toggleCoupon(coupon.id)}
                        className={`flex cursor-pointer items-start gap-2 rounded-lg border p-2 transition ${
                          checked
                            ? "border-brand-300 bg-brand-50/50"
                            : "border-ink-200 bg-surface hover:border-ink-300 hover:bg-ink-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCoupon(coupon.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-0.5 h-4 w-4 cursor-pointer accent-brand-600"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <code className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-800">
                              {coupon.coupon_code}
                            </code>
                            {!coupon.status && (
                              <span className="rounded-full bg-ink-100 px-1.5 py-0.5 text-[9px] font-medium text-ink-600">
                                Inactive
                              </span>
                            )}
                            <span
                              className={`ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                                isPercentage
                                  ? "bg-accent-50 text-accent-700"
                                  : "bg-brand-50 text-brand-700"
                              }`}
                            >
                              {isPercentage
                                ? `${Number(coupon.value)}%`
                                : `₹${Number(coupon.value).toFixed(0)}`}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs font-medium text-ink-900">
                            {coupon.coupon_name}
                          </p>
                          <p className="mt-0.5 text-[10px] text-ink-500">
                            Exp {formatDate(coupon.expiry_date)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Save footer */}
      {canManage && (
        <div className="lg:col-span-2 flex flex-col-reverse items-stretch gap-2 rounded-lg border border-ink-100 bg-ink-50/40 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-500">
            <span className="font-semibold text-ink-900">
              {selectedIds.length}
            </span>{" "}
            selected for{" "}
            <span className="font-semibold text-ink-900">
              Attempt #{attempt.attempt_number}
            </span>
            {hasChanges && (
              <span className="ml-2 inline-flex items-center rounded-full bg-warn-100 px-2 py-0.5 text-[10px] font-semibold text-warn-800">
                Unsaved changes
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={handleSave}
            disabled={assignMutation.isPending || !hasChanges}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-surface transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {assignMutation.isPending && (
              <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            <FiSave className="h-4 w-4" />
            Save Rewards
          </button>
        </div>
      )}
    </div>
  );
};

export default HealthQuizPatientLeaderboard;
