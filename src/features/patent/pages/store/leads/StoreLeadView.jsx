// // src/features/patent/pages/store/leads/StoreLeadView.jsx

// import { useState, useEffect, useRef } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import {
//   FiArrowLeft,
//   FiUser,
//   FiPhone,
//   FiMapPin,
//   FiBox,
//   FiFileText,
//   FiAlertCircle,
//   FiImage,
//   FiChevronDown,
//   FiCheck,
//   FiLock,
// } from "react-icons/fi";
// import { usePermission } from "../../../hooks/usePermission";

// import {
//   useStoreLead,
//   useChangeStoreLeadStatus,
// } from "../../../queries/storeLeads";
// import Loader from "../../../common/Loader";
// import ConfirmModal from "../../../common/ConfirmModal";

// const STATUS_OPTIONS = [
//   { value: "new", label: "New" },
//   { value: "viewed", label: "Viewed" },
//   { value: "processing", label: "Processing" },
//   { value: "delivered", label: "Delivered" },
//   { value: "cancel", label: "Cancelled" },
// ];

// const formatDateTime = (dateStr) => {
//   if (!dateStr) return "—";
//   const date = new Date(dateStr);
//   return date.toLocaleString("en-US", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });
// };

// const StoreLeadView = () => {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const { can, isLoading: permLoading } = usePermission();

//   // ==================== PERMISSIONS ====================
//   const canView = can("store", "view");
//   const canManage = can("store", "manage");

//   const [statusToChange, setStatusToChange] = useState(null);
//   const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//   const dropdownRef = useRef(null);

//   const {
//     data: lead,
//     isLoading,
//     isError,
//   } = useStoreLead(id, {
//     enabled: canView,
//   });
//   const statusMutation = useChangeStoreLeadStatus();

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//         setIsDropdownOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const handleConfirmStatusChange = () => {
//     if (!canManage || !statusToChange) return;
//     statusMutation.mutate(
//       { id: lead.id, status: statusToChange.value },
//       {
//         onSettled: () => {
//           setStatusToChange(null);
//           setIsDropdownOpen(false);
//         },
//       },
//     );
//   };

//   if (permLoading) {
//     return <Loader text="Checking permissions..." />;
//   }

//   if (!canView || !canManage) {
//     return (
//       <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
//         <div className="flex h-16 w-16 items-center justify-center rounded-full bg-danger-50 text-danger-500">
//           <FiLock className="h-7 w-7" />
//         </div>

//         <h2 className="mt-4 text-lg font-semibold text-ink-900">
//           Access Denied
//         </h2>

//         <p className="mt-1 text-sm text-ink-500">
//           You do not have permission to manage store flash cards.
//         </p>
//       </div>
//     );
//   }

//   if (isLoading) return <Loader text="Loading lead details..." />;

//   if (isError || !lead) {
//     return (
//       <div className="space-y-4">
//         <div className="flex items-center gap-4">
//           <button
//             onClick={() => navigate("/store/leads")}
//             className="cursor-pointer rounded-lg border border-ink-200 bg-surface p-2 text-ink-600 transition-colors hover:bg-ink-50"
//           >
//             <FiArrowLeft className="h-5 w-5" />
//           </button>
//           <h1 className="text-xl font-bold text-ink-900">Lead Not Found</h1>
//         </div>
//         <div className="rounded-xl border border-ink-100 bg-surface p-10 text-center">
//           <FiAlertCircle className="mx-auto h-8 w-8 text-danger-500" />
//           <p className="mt-3 text-sm text-ink-600">
//             The store lead you are looking for does not exist or failed to load.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   const delivery = lead.delivery_address || {};
//   const notes = lead.notes || lead.booking_notes;

//   return (
//     <div className="space-y-6 ">
//       {/* Header */}
//       <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-ink-100 pb-5">
//         <div className="flex items-center gap-4">
//           <button
//             onClick={() => navigate("/store/leads")}
//             className="cursor-pointer rounded-lg border border-ink-200 bg-surface p-2 text-ink-600 transition-colors hover:bg-ink-50"
//             title="Go back"
//           >
//             <FiArrowLeft className="h-5 w-5" />
//           </button>
//           <div>
//             <div className="flex flex-wrap items-center gap-3">
//               <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
//                 Booking #{lead.booking_number}
//               </h1>
//               <StatusBadge status={lead.status} label={lead.status_label} />
//             </div>
//             <p className="mt-1 text-xs text-ink-500 sm:text-sm">
//               Placed on {formatDateTime(lead.created_at)}
//             </p>
//           </div>
//         </div>

//         {/* Custom Status Dropdown - Hide if !canManage */}
//         {canManage && (
//           <div className="relative" ref={dropdownRef}>
//             <button
//               onClick={() => setIsDropdownOpen((v) => !v)}
//               className={`inline-flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border bg-surface px-4 py-2.5 text-sm font-medium transition-colors sm:w-auto ${
//                 isDropdownOpen
//                   ? "border-brand-400 ring-1 ring-brand-100"
//                   : "border-ink-200 text-ink-700 hover:border-ink-300"
//               }`}
//             >
//               <span>Change Status</span>
//               <FiChevronDown
//                 className={`h-4 w-4 text-ink-400 transition-transform ${
//                   isDropdownOpen ? "rotate-180" : ""
//                 }`}
//               />
//             </button>

//             {isDropdownOpen && (
//               <div className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-xl border border-ink-100 bg-surface py-1 shadow-lg">
//                 {STATUS_OPTIONS.map((opt) => (
//                   <button
//                     key={opt.value}
//                     onClick={() => {
//                       if (opt.value !== lead.status) {
//                         setStatusToChange(opt);
//                       } else {
//                         setIsDropdownOpen(false);
//                       }
//                     }}
//                     className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors hover:bg-ink-50 ${
//                       opt.value === lead.status
//                         ? "bg-brand-50/50 font-semibold text-brand-700"
//                         : "text-ink-700"
//                     }`}
//                   >
//                     <span>{opt.label}</span>
//                     {opt.value === lead.status && (
//                       <FiCheck className="h-4 w-4 text-brand-600" />
//                     )}
//                   </button>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {/* TOP ROW: Patient & Delivery (Side by Side) */}
//       <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//         {/* Patient Info */}
//         <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden">
//           <div className="border-b border-ink-100 px-5 py-4 flex items-center gap-2">
//             <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 text-ink-600">
//               <FiUser className="h-4 w-4" />
//             </div>
//             <h2 className="text-sm font-semibold text-ink-900">
//               Patient Information
//             </h2>
//           </div>
//           <div className="p-5 space-y-4 text-sm">
//             <div>
//               <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
//                 Name
//               </p>
//               <p className="mt-0.5 font-medium text-ink-900">
//                 {lead.patient?.name || "—"}
//               </p>
//             </div>
//             <div>
//               <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
//                 Mobile
//               </p>
//               <a
//                 href={`tel:${lead.patient?.mobile}`}
//                 className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-brand-600 hover:underline"
//               >
//                 <FiPhone className="h-3.5 w-3.5" />
//                 {lead.patient?.mobile || "—"}
//               </a>
//             </div>
//             <div>
//               <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
//                 Patient ID
//               </p>
//               <p className="mt-0.5 text-ink-700">#{lead.patient?.id || "—"}</p>
//             </div>
//           </div>
//         </div>

//         {/* Delivery Address */}
//         <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden">
//           <div className="border-b border-ink-100 px-5 py-4 flex items-center gap-2">
//             <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 text-ink-600">
//               <FiMapPin className="h-4 w-4" />
//             </div>
//             <h2 className="text-sm font-semibold text-ink-900">
//               Delivery Address
//             </h2>
//           </div>
//           <div className="p-5 text-sm text-ink-700">
//             <p className="font-semibold text-ink-900">{delivery.name}</p>
//             <p className="mt-0.5 flex items-center gap-1.5 text-xs">
//               <FiPhone className="h-3 w-3 text-ink-400" />
//               {delivery.mobile}
//             </p>
//             <div className="mt-3">
//               <p>{delivery.address_line}</p>
//               {delivery.landmark && (
//                 <p className="mt-1 text-xs text-ink-500">
//                   Landmark: {delivery.landmark}
//                 </p>
//               )}
//               <p className="mt-1">
//                 {delivery.city}, {delivery.state} -{" "}
//                 <span className="font-semibold text-ink-900">
//                   {delivery.pincode}
//                 </span>
//               </p>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* MIDDLE ROW: Ordered Products (Full Width) */}
//       <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden">
//         <div className="border-b border-ink-100 px-5 py-4 flex items-center gap-2">
//           <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 text-ink-600">
//             <FiBox className="h-4 w-4" />
//           </div>
//           <h2 className="text-sm font-semibold text-ink-900">
//             Ordered Products
//           </h2>
//         </div>
//         <div className="overflow-x-auto">
//           <table className="w-full min-w-[600px] text-left text-sm">
//             <thead>
//               <tr className="border-b border-ink-100 bg-surface text-[11px] uppercase tracking-wide text-ink-500">
//                 <th className="px-5 py-3 font-medium">Product</th>
//                 <th className="px-3 py-3 text-center font-medium">Qty</th>
//                 <th className="px-3 py-3 text-right font-medium">Unit Price</th>
//                 <th className="px-3 py-3 text-right font-medium">MRP</th>
//                 <th className="px-5 py-3 text-right font-medium">Total</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-ink-50">
//               {lead.items?.map((item, idx) => (
//                 <tr key={idx} className="transition-colors hover:bg-ink-50/30">
//                   <td className="px-5 py-4">
//                     <div className="flex items-center gap-3">
//                       <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ink-100 bg-ink-50">
//                         {item.product_image ? (
//                           <img
//                             src={item.product_image}
//                             alt={item.product_name}
//                             className="h-full w-full object-contain p-1"
//                           />
//                         ) : (
//                           <FiImage className="h-5 w-5 text-ink-300" />
//                         )}
//                       </div>
//                       <span className="font-medium text-ink-900 line-clamp-2">
//                         {item.product_name}
//                       </span>
//                     </div>
//                   </td>
//                   <td className="px-3 py-4 text-center font-medium text-ink-700">
//                     {item.quantity}
//                   </td>
//                   <td className="px-3 py-4 text-right text-ink-600">
//                     ₹{item.unit_price}
//                   </td>
//                   <td className="px-3 py-4 text-right text-xs text-ink-400 line-through">
//                     ₹{item.mrp}
//                   </td>
//                   <td className="px-5 py-4 text-right font-semibold text-ink-900">
//                     ₹{item.total_price}
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* BOTTOM ROW: Notes & Price Breakdown (Side by Side) */}
//       <div className="grid grid-cols-1 gap-5 md:grid-cols-5">
//         {/* Notes */}
//         <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden md:col-span-3">
//           <div className="border-b border-ink-100 px-5 py-4 flex items-center gap-2">
//             <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 text-ink-600">
//               <FiFileText className="h-4 w-4" />
//             </div>
//             <h2 className="text-sm font-semibold text-ink-900">
//               Booking Notes
//             </h2>
//           </div>
//           <div className="p-5">
//             <p className="text-sm text-ink-700 leading-relaxed">
//               {notes || "No special notes provided."}
//             </p>
//           </div>
//         </div>

//         {/* Price Details */}
//         <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden md:col-span-2">
//           <div className="border-b border-ink-100 px-5 py-4 flex items-center gap-2">
//             <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 text-ink-600">
//               <FiFileText className="h-4 w-4" />
//             </div>
//             <h2 className="text-sm font-semibold text-ink-900">
//               Price Breakdown
//             </h2>
//           </div>
//           <div className="p-5">
//             <div className="space-y-3 text-sm">
//               <div className="flex justify-between text-ink-600">
//                 <span>Item Total</span>
//                 <span className="font-medium text-ink-800">
//                   ₹{lead.price_details?.subtotal || "0.00"}
//                 </span>
//               </div>
//               <div className="flex justify-between text-ink-600">
//                 <span>Processing Fee</span>
//                 <span className="font-medium text-ink-800">
//                   ₹{lead.price_details?.processing_charge || "0.00"}
//                 </span>
//               </div>
//               <div className="flex justify-between text-ink-600">
//                 <span>Delivery Charge</span>
//                 <span className="font-medium text-ink-800">
//                   ₹{lead.price_details?.delivery_charge || "0.00"}
//                 </span>
//               </div>
//               <div className="flex justify-between text-ink-600">
//                 <span>Other Fees</span>
//                 <span className="font-medium text-ink-800">
//                   ₹{lead.price_details?.other_charge || "0.00"}
//                 </span>
//               </div>

//               <div className="mt-3 flex justify-between border-t border-ink-200 border-dashed pt-3 text-base font-bold text-ink-900">
//                 <span>Grand Total</span>
//                 <span className="text-brand-700 text-lg">
//                   ₹{lead.price_details?.total_amount || "0.00"}
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Confirm Status Change Modal - Only if canManage */}
//       {canManage && (
//         <ConfirmModal
//           open={!!statusToChange}
//           title="Change Booking Status"
//           message={`Are you sure you want to change booking ${lead.booking_number} status to ${statusToChange?.label}?`}
//           confirmText="Confirm"
//           variant="warn"
//           loading={statusMutation.isPending}
//           onConfirm={handleConfirmStatusChange}
//           onCancel={() => setStatusToChange(null)}
//         />
//       )}
//     </div>
//   );
// };

// // ==================== SUB-COMPONENTS ====================

// const StatusBadge = ({ status, label }) => {
//   let colorClasses = "bg-ink-100 text-ink-600";

//   switch (status) {
//     case "new":
//       colorClasses = "bg-accent-50 text-accent-700 ring-1 ring-accent-200";
//       break;
//     case "viewed":
//       colorClasses = "bg-ink-100 text-ink-600 ring-1 ring-ink-200";
//       break;
//     case "processing":
//       colorClasses = "bg-warn-50 text-warn-700 ring-1 ring-warn-200";
//       break;
//     case "delivered":
//       colorClasses = "bg-brand-50 text-brand-700 ring-1 ring-brand-200";
//       break;
//     case "cancel":
//       colorClasses = "bg-danger-50 text-danger-700 ring-1 ring-danger-200";
//       break;
//     default:
//       colorClasses = "bg-ink-100 text-ink-600 ring-1 ring-ink-200";
//   }

//   return (
//     <span
//       className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${colorClasses}`}
//     >
//       {label || status}
//     </span>
//   );
// };

// export default StoreLeadView;

// src/features/patent/pages/store/leads/StoreLeadView.jsx

import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiUser,
  FiPhone,
  FiMapPin,
  FiBox,
  FiFileText,
  FiAlertCircle,
  FiImage,
  FiChevronDown,
  FiCheck,
  FiLock,
  FiTag,
} from "react-icons/fi";
import { usePermission } from "../../../hooks/usePermission";

import {
  useStoreLead,
  useChangeStoreLeadStatus,
} from "../../../queries/storeLeads";
import Loader from "../../../common/Loader";
import ConfirmModal from "../../../common/ConfirmModal";

const STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "viewed", label: "Viewed" },
  { value: "processing", label: "Processing" },
  { value: "delivered", label: "Delivered" },
  { value: "cancel", label: "Cancelled" },
];

const formatDateTime = (dateStr) => {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return date.toLocaleString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const StoreLeadView = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { can, isLoading: permLoading } = usePermission();

  // ==================== PERMISSIONS ====================
  const canView = can("store", "view");
  const canManage = can("store", "manage");

  const [statusToChange, setStatusToChange] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const {
    data: lead,
    isLoading,
    isError,
  } = useStoreLead(id, {
    enabled: canView,
  });
  const statusMutation = useChangeStoreLeadStatus();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleConfirmStatusChange = () => {
    if (!canManage || !statusToChange) return;
    statusMutation.mutate(
      { id: lead.id, status: statusToChange.value },
      {
        onSettled: () => {
          setStatusToChange(null);
          setIsDropdownOpen(false);
        },
      },
    );
  };

  if (permLoading) {
    return <Loader text="Checking permissions..." />;
  }

  if (!canView || !canManage) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-danger-50 text-danger-500">
          <FiLock className="h-7 w-7" />
        </div>

        <h2 className="mt-4 text-lg font-semibold text-ink-900">
          Access Denied
        </h2>

        <p className="mt-1 text-sm text-ink-500">
          You do not have permission to manage store flash cards.
        </p>
      </div>
    );
  }

  if (isLoading) return <Loader text="Loading lead details..." />;

  if (isError || !lead) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/store/leads")}
            className="cursor-pointer rounded-lg border border-ink-200 bg-surface p-2 text-ink-600 transition-colors hover:bg-ink-50"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-bold text-ink-900">Lead Not Found</h1>
        </div>
        <div className="rounded-xl border border-ink-100 bg-surface p-10 text-center">
          <FiAlertCircle className="mx-auto h-8 w-8 text-danger-500" />
          <p className="mt-3 text-sm text-ink-600">
            The store lead you are looking for does not exist or failed to load.
          </p>
        </div>
      </div>
    );
  }

  const delivery = lead.delivery_address || {};
  const notes = lead.notes || lead.booking_notes;
  const price = lead.price_details || {};
  const coupon = lead.coupon || null;

  return (
    <div className="space-y-6 ">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-ink-100 pb-5">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/store/leads")}
            className="cursor-pointer rounded-lg border border-ink-200 bg-surface p-2 text-ink-600 transition-colors hover:bg-ink-50"
            title="Go back"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
                Booking #{lead.booking_number}
              </h1>
              <StatusBadge status={lead.status} label={lead.status_label} />
            </div>
            <p className="mt-1 text-xs text-ink-500 sm:text-sm">
              Placed on {formatDateTime(lead.created_at)}
            </p>
          </div>
        </div>

        {/* Custom Status Dropdown - Hide if !canManage */}
        {canManage && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen((v) => !v)}
              className={`inline-flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border bg-surface px-4 py-2.5 text-sm font-medium transition-colors sm:w-auto ${
                isDropdownOpen
                  ? "border-brand-400 ring-1 ring-brand-100"
                  : "border-ink-200 text-ink-700 hover:border-ink-300"
              }`}
            >
              <span>Change Status</span>
              <FiChevronDown
                className={`h-4 w-4 text-ink-400 transition-transform ${
                  isDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-xl border border-ink-100 bg-surface py-1 shadow-lg">
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      if (opt.value !== lead.status) {
                        setStatusToChange(opt);
                      } else {
                        setIsDropdownOpen(false);
                      }
                    }}
                    className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors hover:bg-ink-50 ${
                      opt.value === lead.status
                        ? "bg-brand-50/50 font-semibold text-brand-700"
                        : "text-ink-700"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {opt.value === lead.status && (
                      <FiCheck className="h-4 w-4 text-brand-600" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* TOP ROW: Patient & Delivery (Side by Side) */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Patient Info */}
        <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden">
          <div className="border-b border-ink-100 px-5 py-4 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 text-ink-600">
              <FiUser className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-ink-900">
              Patient Information
            </h2>
          </div>
          <div className="p-5 space-y-4 text-sm">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
                Name
              </p>
              <p className="mt-0.5 font-medium text-ink-900">
                {lead.patient?.name || "—"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
                Mobile
              </p>
              <a
                href={`tel:${lead.patient?.mobile}`}
                className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-brand-600 hover:underline"
              >
                <FiPhone className="h-3.5 w-3.5" />
                {lead.patient?.mobile || "—"}
              </a>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
                Patient ID
              </p>
              <p className="mt-0.5 text-ink-700">#{lead.patient?.id || "—"}</p>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden">
          <div className="border-b border-ink-100 px-5 py-4 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 text-ink-600">
              <FiMapPin className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-ink-900">
              Delivery Address
            </h2>
          </div>
          <div className="p-5 text-sm text-ink-700">
            <p className="font-semibold text-ink-900">{delivery.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs">
              <FiPhone className="h-3 w-3 text-ink-400" />
              {delivery.mobile}
            </p>
            <div className="mt-3">
              <p>{delivery.address_line}</p>
              {delivery.landmark && (
                <p className="mt-1 text-xs text-ink-500">
                  Landmark: {delivery.landmark}
                </p>
              )}
              <p className="mt-1">
                {delivery.city}, {delivery.state} -{" "}
                <span className="font-semibold text-ink-900">
                  {delivery.pincode}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE ROW: Ordered Products (Full Width) */}
      <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden">
        <div className="border-b border-ink-100 px-5 py-4 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 text-ink-600">
            <FiBox className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-semibold text-ink-900">
            Ordered Products
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink-100 bg-surface text-[11px] uppercase tracking-wide text-ink-500">
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-3 py-3 text-center font-medium">Qty</th>
                <th className="px-3 py-3 text-right font-medium">Unit Price</th>
                <th className="px-3 py-3 text-right font-medium">MRP</th>
                <th className="px-5 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {lead.items?.map((item, idx) => (
                <tr key={idx} className="transition-colors hover:bg-ink-50/30">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-ink-100 bg-ink-50">
                        {item.product_image ? (
                          <img
                            src={item.product_image}
                            alt={item.product_name}
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <FiImage className="h-5 w-5 text-ink-300" />
                        )}
                      </div>
                      <span className="font-medium text-ink-900 line-clamp-2">
                        {item.product_name}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-center font-medium text-ink-700">
                    {item.quantity}
                  </td>
                  <td className="px-3 py-4 text-right text-ink-600">
                    ₹{item.unit_price}
                  </td>
                  <td className="px-3 py-4 text-right text-xs text-ink-400 line-through">
                    ₹{item.mrp}
                  </td>
                  <td className="px-5 py-4 text-right font-semibold text-ink-900">
                    ₹{item.total_price}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* BOTTOM ROW: Notes & Price Breakdown (Side by Side) */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-5">
        {/* Notes */}
        <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden md:col-span-3">
          <div className="border-b border-ink-100 px-5 py-4 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 text-ink-600">
              <FiFileText className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-ink-900">
              Booking Notes
            </h2>
          </div>
          <div className="p-5">
            <p className="text-sm text-ink-700 leading-relaxed">
              {notes || "No special notes provided."}
            </p>
          </div>
        </div>

        {/* Price Details */}
        <div className="rounded-xl border border-ink-100 bg-surface shadow-sm overflow-hidden md:col-span-2">
          <div className="border-b border-ink-100 px-5 py-4 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-ink-50 text-ink-600">
              <FiFileText className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-ink-900">
              Price Breakdown
            </h2>
          </div>
          <div className="p-5">
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-ink-600">
                <span>Item Total</span>
                <span className="font-medium text-ink-800">
                  ₹{price.subtotal || "0.00"}
                </span>
              </div>

              {/* ==================== COUPON ==================== */}
              {coupon && (
                <>
                  <div className="flex justify-between items-center text-ink-600">
                    <span className="inline-flex items-center gap-1.5">
                      <FiTag className="h-3.5 w-3.5 text-brand-500" />
                      Coupon
                      {coupon.coupon_code && (
                        <span className="inline-flex items-center rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700">
                          {coupon.coupon_code}
                        </span>
                      )}
                    </span>
                    <span className="font-medium text-brand-700">
                      − ₹{coupon.discount_amount ?? price.coupon_discount ?? 0}
                    </span>
                  </div>
                  {price.discounted_subtotal != null && (
                    <div className="flex justify-between text-ink-600">
                      <span>Discounted Subtotal</span>
                      <span className="font-medium text-ink-800">
                        ₹{price.discounted_subtotal}
                      </span>
                    </div>
                  )}
                </>
              )}

              <div className="flex justify-between text-ink-600">
                <span>Processing Fee</span>
                <span className="font-medium text-ink-800">
                  ₹{price.processing_charge || "0.00"}
                </span>
              </div>
              <div className="flex justify-between text-ink-600">
                <span>Delivery Charge</span>
                <span className="font-medium text-ink-800">
                  ₹{price.delivery_charge || "0.00"}
                </span>
              </div>
              <div className="flex justify-between text-ink-600">
                <span>Other Fees</span>
                <span className="font-medium text-ink-800">
                  ₹{price.other_charge || "0.00"}
                </span>
              </div>

              <div className="mt-3 flex justify-between border-t border-ink-200 border-dashed pt-3 text-base font-bold text-ink-900">
                <span>Grand Total</span>
                <span className="text-brand-700 text-lg">
                  ₹{price.total_amount || "0.00"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Status Change Modal - Only if canManage */}
      {canManage && (
        <ConfirmModal
          open={!!statusToChange}
          title="Change Booking Status"
          message={`Are you sure you want to change booking ${lead.booking_number} status to ${statusToChange?.label}?`}
          confirmText="Confirm"
          variant="warn"
          loading={statusMutation.isPending}
          onConfirm={handleConfirmStatusChange}
          onCancel={() => setStatusToChange(null)}
        />
      )}
    </div>
  );
};

// ==================== SUB-COMPONENTS ====================

const StatusBadge = ({ status, label }) => {
  let colorClasses = "bg-ink-100 text-ink-600";

  switch (status) {
    case "new":
      colorClasses = "bg-accent-50 text-accent-700 ring-1 ring-accent-200";
      break;
    case "viewed":
      colorClasses = "bg-ink-100 text-ink-600 ring-1 ring-ink-200";
      break;
    case "processing":
      colorClasses = "bg-warn-50 text-warn-700 ring-1 ring-warn-200";
      break;
    case "delivered":
      colorClasses = "bg-brand-50 text-brand-700 ring-1 ring-brand-200";
      break;
    case "cancel":
      colorClasses = "bg-danger-50 text-danger-700 ring-1 ring-danger-200";
      break;
    default:
      colorClasses = "bg-ink-100 text-ink-600 ring-1 ring-ink-200";
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${colorClasses}`}
    >
      {label || status}
    </span>
  );
};

export default StoreLeadView;
