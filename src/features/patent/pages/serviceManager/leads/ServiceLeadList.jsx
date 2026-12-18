// // src/features/patent/pages/serviceManager/leads/ServiceLeadList.jsx

// import React, { useState, useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   FiPlus,
//   FiEdit2,
//   FiTrash2,
//   FiArrowRight,
//   FiArrowLeft,
//   FiSearch,
//   FiGrid,
//   FiImage,
//   FiLock,
//   FiEye,
//   FiFilter,
//   FiRefreshCw,
//   FiX,
// } from "react-icons/fi";

// import Loader from "../../../common/Loader";
// import ConfirmModal from "../../../common/ConfirmModal";
// import CustomeTable from "../../../common/table/CustomeTable";
// import { FilterSelect, DatePicker } from "../../../common/form";
// import {
//   useServiceLeads,
//   useDeleteService,
//   LEAD_STATUSES,
//   getLeadStatusLabel,
// } from "../../../queries/serviceManager";
// import { usePermission } from "../../../hooks/usePermission";

// const STATUS_OPTIONS = LEAD_STATUSES.map((s) => ({
//   value: s.value,
//   label: s.label,
// }));

// const ServiceLeadList = () => {
//   const navigate = useNavigate();
//   const { can, isLoading: permLoading } = usePermission();

//   // ==================== PERMISSIONS ====================
//   const canView = can("services", "view");
//   const canManage = can("services", "manage");

//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState(null);
//   const [dateFrom, setDateFrom] = useState("");
//   const [dateTo, setDateTo] = useState("");
//   const [page, setPage] = useState(1);
//   const [perPage] = useState(10);
//   const [filtersOpen, setFiltersOpen] = useState(false);
//   const [deleteId, setDeleteId] = useState(null);

//   const params = useMemo(
//     () => ({
//       page,
//       per_page: perPage,
//       ...(search && { search }),
//       ...(statusFilter?.value && { status: statusFilter.value }),
//       ...(dateFrom && { from_date: dateFrom }),
//       ...(dateTo && { to_date: dateTo }),
//     }),
//     [page, perPage, search, statusFilter, dateFrom, dateTo],
//   );

//   // API gated by view permission
//   const { data, isLoading, isFetching, refetch } = useServiceLeads(params, {
//     enabled: canView,
//   });

//   const deleteMutation = useDeleteService();

//   const leads = data?.list || [];
//   const meta = data?.meta || {};

//   // ==================== META (pagination) ====================
//   const currentPage = Number(meta.current_page) || 1;
//   const lastPage = Number(meta.last_page) || 1;
//   const total = Number(meta.total) || 0;
//   const metaPerPage = Number(meta.per_page) || perPage;

//   const clearFilters = () => {
//     setSearch("");
//     setStatusFilter(null);
//     setDateFrom("");
//     setDateTo("");
//     setPage(1);
//   };

//   const hasFilters = search || statusFilter || dateFrom || dateTo;
//   const activeFilterCount =
//     (search ? 1 : 0) +
//     (statusFilter ? 1 : 0) +
//     (dateFrom ? 1 : 0) +
//     (dateTo ? 1 : 0);

//   const handleSearchChange = (e) => {
//     setSearch(e.target.value);
//     setPage(1);
//   };

//   const handleView = (id) => {
//     if (!canView) return;
//     navigate(`/service-manager/leads/${id}`);
//   };

//   const handleConfirmDelete = () => {
//     if (!canManage || !deleteId) return;
//     deleteMutation.mutate(deleteId, { onSettled: () => setDeleteId(null) });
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
//           You do not have permission to view service leads. Please contact your
//           administrator.
//         </p>

//         <button
//           onClick={() => navigate(-1)}
//           className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink-200 bg-surface px-4 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-ink-50"
//         >
//           <FiArrowLeft className="h-4 w-4" />
//           Go Back
//         </button>
//       </div>
//     );
//   }

//   // ==================== COLUMNS ====================
//   const columns = [
//     {
//       header: "Lead / Date",
//       render: (_, row) => (
//         <div>
//           <p className="font-semibold text-ink-900">#{row.id}</p>
//           <p className="text-xs text-ink-500">
//             {row.created_at
//               ? new Date(row.created_at).toLocaleDateString("en-GB", {
//                   day: "2-digit",
//                   month: "short",
//                   year: "numeric",
//                 })
//               : "—"}
//           </p>
//         </div>
//       ),
//     },
//     {
//       header: "Patient",
//       render: (_, row) => (
//         <div>
//           <p className="font-medium text-ink-900">
//             {row.patient?.name || "N/A"}
//           </p>
//           <p className="text-xs text-ink-500">{row.patient?.mobile || ""}</p>
//         </div>
//       ),
//     },
//     {
//       header: "Enquiry For",
//       render: (_, row) => (
//         <span className="text-sm text-ink-700">
//           {row.health_service_package?.name || row.service?.name || (
//             <span className="text-ink-400">—</span>
//           )}
//         </span>
//       ),
//     },
//     {
//       header: "Status",
//       render: (_, row) => {
//         let cls = "bg-ink-100 text-ink-600 ring-1 ring-ink-200";
//         if (row.status === "new_lead")
//           cls = "bg-brand-50 text-brand-700 ring-1 ring-brand-200";
//         else if (row.status === "viewed")
//           cls = "bg-accent-50 text-accent-700 ring-1 ring-accent-200";
//         else if (row.status === "contacted")
//           cls = "bg-warn-50 text-warn-700 ring-1 ring-warn-200";
//         else if (row.status === "closed")
//           cls = "bg-danger-50 text-danger-700 ring-1 ring-danger-200";

//         return (
//           <span
//             className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${cls}`}
//           >
//             {getLeadStatusLabel(row.status)}
//           </span>
//         );
//       },
//     },
//     {
//       header: "Actions",
//       align: "right",
//       render: (_, row) => {
//         return (
//           <div className="flex items-center justify-end gap-1">
//             {/* View - services.view permission */}
//             {canView && (
//               <button
//                 onClick={() => navigate(`/service-manager/leads/${row.id}`)}
//                 className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-50"
//                 title="View Lead"
//               >
//                 <FiEye className="h-4 w-4" />
//               </button>
//             )}

//             {/* Manage Actions - services.manage permission */}
//             {canManage && (
//               <>
//                 <button
//                   onClick={() => navigate(`/service-manager/${row.id}/edit`)}
//                   className="cursor-pointer rounded-lg p-2 text-ink-500 hover:bg-ink-50 hover:text-brand-600"
//                   title="Edit Service"
//                 >
//                   <FiEdit2 className="h-4 w-4" />
//                 </button>

//                 <button
//                   onClick={() => setDeleteId(row.id)}
//                   className="cursor-pointer rounded-lg p-2 text-ink-500 hover:bg-danger-50 hover:text-danger-600"
//                   title="Delete Service"
//                 >
//                   <FiTrash2 className="h-4 w-4" />
//                 </button>
//               </>
//             )}

//             {!canView && !canManage && (
//               <span className="text-xs text-ink-400">—</span>
//             )}
//           </div>
//         );
//       },
//     },
//   ];

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
//             Service Leads
//           </h1>
//           <p className="mt-1 text-xs text-ink-500 sm:text-sm">
//             Manage patient enquiries and follow-ups for services
//           </p>
//         </div>
//       </div>

//       {/* Filters Bar */}
//       <div className="space-y-3">
//         <div className="flex flex-col sm:flex-row items-center gap-2">
//           <div className="flex w-full flex-1 items-center gap-2 rounded-lg border border-form-border bg-surface px-3">
//             <FiSearch className="h-4 w-4 shrink-0 text-ink-400" />
//             <input
//               type="text"
//               placeholder="Search by name, mobile, patient ID..."
//               value={search}
//               maxLength={150}
//               onChange={handleSearchChange}
//               className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-form-placeholder"
//             />
//           </div>

//           <div className="flex w-full items-center gap-2 sm:w-auto">
//             <button
//               onClick={() => setFiltersOpen(!filtersOpen)}
//               className={`inline-flex h-10 flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition sm:flex-none ${
//                 filtersOpen || hasFilters
//                   ? "border-brand-300 bg-brand-50 text-brand-700"
//                   : "border-ink-200 bg-surface text-ink-700 hover:bg-ink-50"
//               }`}
//             >
//               <FiFilter className="h-4 w-4" />
//               <span>Filters</span>
//               {activeFilterCount > 0 && (
//                 <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-surface">
//                   {activeFilterCount}
//                 </span>
//               )}
//             </button>

//             <button
//               onClick={() => refetch()}
//               title="Refresh"
//               className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-ink-200 bg-surface px-3 text-ink-700 transition hover:bg-ink-50 hover:text-brand-600"
//             >
//               <FiRefreshCw
//                 className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
//               />
//             </button>
//           </div>
//         </div>

//         {filtersOpen && (
//           <div className="space-y-3 rounded-xl border border-ink-100 bg-ink-50/40 p-4">
//             <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//               <div>
//                 <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-ink-500">
//                   Status
//                 </label>
//                 <FilterSelect
//                   options={STATUS_OPTIONS}
//                   value={statusFilter}
//                   onChange={(v) => {
//                     setStatusFilter(v);
//                     setPage(1);
//                   }}
//                   placeholder="All Statuses"
//                   isClearable
//                 />
//               </div>
//               <div>
//                 <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-ink-500">
//                   From Date
//                 </label>
//                 <DatePicker
//                   name="from_date"
//                   isFormik={false}
//                   value={dateFrom}
//                   onChange={(v) => {
//                     setDateFrom(v || "");
//                     setPage(1);
//                   }}
//                   placeholder="From date"
//                   max={dateTo || ""}
//                 />
//               </div>
//               <div>
//                 <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-ink-500">
//                   To Date
//                 </label>
//                 <DatePicker
//                   name="to_date"
//                   isFormik={false}
//                   value={dateTo}
//                   onChange={(v) => {
//                     setDateTo(v || "");
//                     setPage(1);
//                   }}
//                   placeholder="To date"
//                   min={dateFrom || ""}
//                 />
//               </div>
//             </div>

//             {hasFilters && (
//               <div className="flex justify-end pt-2">
//                 <button
//                   onClick={clearFilters}
//                   className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-ink-200 bg-surface px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-100"
//                 >
//                   <FiX className="h-3 w-3" />
//                   Clear Filters
//                 </button>
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {/* Table Content */}
//       {isLoading ? (
//         <Loader text="Loading leads..." />
//       ) : (
//         <div className="overflow-hidden rounded-xl">
//           <CustomeTable
//             columns={columns}
//             data={leads}
//             serverSide
//             currentPage={currentPage}
//             totalPages={lastPage}
//             totalItems={total}
//             itemsPerPage={metaPerPage}
//             onPageChange={(p) => setPage(p)}
//             emptyText={
//               hasFilters
//                 ? "No leads found for your filters."
//                 : "No leads found."
//             }
//           />
//         </div>
//       )}

//       {canManage && (
//         <ConfirmModal
//           open={!!deleteId}
//           title="Delete Service"
//           message="Are you sure you want to delete this service?"
//           confirmText="Delete"
//           cancelText="Cancel"
//           variant="danger"
//           onConfirm={handleConfirmDelete}
//           onCancel={() => setDeleteId(null)}
//           loading={deleteMutation.isPending}
//         />
//       )}
//     </div>
//   );
// };

// export default ServiceLeadList;

// src/features/patent/pages/serviceManager/leads/ServiceLeadList.jsx

import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiArrowRight,
  FiArrowLeft,
  FiSearch,
  FiGrid,
  FiImage,
  FiLock,
  FiEye,
  FiFilter,
  FiRefreshCw,
  FiX,
} from "react-icons/fi";

import Loader from "../../../common/Loader";
import ConfirmModal from "../../../common/ConfirmModal";
import CustomeTable from "../../../common/table/CustomeTable";
import { FilterSelect, DatePicker } from "../../../common/form";
import {
  useServiceLeads,
  useDeleteService,
  LEAD_STATUSES,
  getLeadStatusLabel,
} from "../../../queries/serviceManager";
import { usePermission } from "../../../hooks/usePermission";

const STATUS_OPTIONS = LEAD_STATUSES.map((s) => ({
  value: s.value,
  label: s.label,
}));

// 🔥 Lead Type Options
const LEAD_TYPE_OPTIONS = [
  { value: "clinic_privileges", label: "Clinic Privileges" },
  { value: "health_service_package", label: "Health Package" }, // 🔥 Changed label
  { value: "service", label: "Service" },
];

const ServiceLeadList = () => {
  const navigate = useNavigate();
  const { can, isLoading: permLoading } = usePermission();

  // ==================== PERMISSIONS ====================
  const canView = can("services", "view");
  const canManage = can("services", "manage");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(null);
  const [leadTypeFilter, setLeadTypeFilter] = useState(null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const params = useMemo(
    () => ({
      page,
      per_page: perPage,
      ...(search && { search }),
      ...(statusFilter?.value && { status: statusFilter.value }),
      ...(leadTypeFilter?.value && { lead_type: leadTypeFilter.value }),
      ...(dateFrom && { from_date: dateFrom }),
      ...(dateTo && { to_date: dateTo }),
    }),
    [page, perPage, search, statusFilter, leadTypeFilter, dateFrom, dateTo],
  );

  // API gated by view permission
  const { data, isLoading, isFetching, refetch } = useServiceLeads(params, {
    enabled: canView,
  });

  const deleteMutation = useDeleteService();

  const leads = data?.list || [];
  const meta = data?.meta || {};

  // ==================== META (pagination) ====================
  const currentPage = Number(meta.current_page) || 1;
  const lastPage = Number(meta.last_page) || 1;
  const total = Number(meta.total) || 0;
  const metaPerPage = Number(meta.per_page) || perPage;

  const clearFilters = () => {
    setSearch("");
    setStatusFilter(null);
    setLeadTypeFilter(null);
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const hasFilters =
    search || statusFilter || leadTypeFilter || dateFrom || dateTo;
  const activeFilterCount =
    (search ? 1 : 0) +
    (statusFilter ? 1 : 0) +
    (leadTypeFilter ? 1 : 0) +
    (dateFrom ? 1 : 0) +
    (dateTo ? 1 : 0);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleView = (id) => {
    if (!canView) return;
    navigate(`/service-manager/leads/${id}`);
  };

  const handleConfirmDelete = () => {
    if (!canManage || !deleteId) return;
    deleteMutation.mutate(deleteId, { onSettled: () => setDeleteId(null) });
  };

  // ==================== PAGE ACCESS GUARD ====================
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
          You do not have permission to view service leads. Please contact your
          administrator.
        </p>

        <button
          onClick={() => navigate(-1)}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink-200 bg-surface px-4 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-ink-50"
        >
          <FiArrowLeft className="h-4 w-4" />
          Go Back
        </button>
      </div>
    );
  }

  // ==================== COLUMNS ====================
  const columns = [
    {
      header: "Lead / Date",
      render: (_, row) => (
        <div>
          <p className="font-semibold text-ink-900">#{row.id}</p>
          <p className="text-xs text-ink-500">
            {row.created_at
              ? new Date(row.created_at).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "—"}
          </p>
        </div>
      ),
    },
    {
      header: "Patient",
      render: (_, row) => (
        <div>
          <p className="font-medium text-ink-900">
            {row.patient?.name || "N/A"}
          </p>
          <p className="text-xs text-ink-500">{row.patient?.mobile || ""}</p>
        </div>
      ),
    },
    {
      header: "Enquiry For",
      render: (_, row) => (
        <span className="text-sm text-ink-700">
          {row.health_service_package?.name || row.service?.name || (
            <span className="text-ink-400">—</span>
          )}
        </span>
      ),
    },
    {
      header: "Lead Type",
      render: (_, row) => {
        const found = LEAD_TYPE_OPTIONS.find((t) => t.value === row.lead_type);
        return (
          <span className="inline-flex rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-medium text-ink-600">
            {found?.label || row.lead_type || "—"}
          </span>
        );
      },
    },
    {
      header: "Status",
      render: (_, row) => {
        let cls = "bg-ink-100 text-ink-600 ring-1 ring-ink-200";
        if (row.status === "new_lead")
          cls = "bg-brand-50 text-brand-700 ring-1 ring-brand-200";
        else if (row.status === "viewed")
          cls = "bg-accent-50 text-accent-700 ring-1 ring-accent-200";
        else if (row.status === "contacted")
          cls = "bg-warn-50 text-warn-700 ring-1 ring-warn-200";
        else if (row.status === "closed")
          cls = "bg-danger-50 text-danger-700 ring-1 ring-danger-200";

        return (
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${cls}`}
          >
            {getLeadStatusLabel(row.status)}
          </span>
        );
      },
    },
    {
      header: "Actions",
      align: "right",
      render: (_, row) => {
        return (
          <div className="flex items-center justify-end gap-1">
            {/* View - services.view permission */}
            {canView && (
              <button
                onClick={() => navigate(`/service-manager/leads/${row.id}`)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-50"
                title="View Lead"
              >
                <FiEye className="h-4 w-4" />
              </button>
            )}

            {/* Manage Actions - services.manage permission */}
            {canManage && (
              <>
                <button
                  onClick={() => navigate(`/service-manager/${row.id}/edit`)}
                  className="cursor-pointer rounded-lg p-2 text-ink-500 hover:bg-ink-50 hover:text-brand-600"
                  title="Edit Service"
                >
                  <FiEdit2 className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setDeleteId(row.id)}
                  className="cursor-pointer rounded-lg p-2 text-ink-500 hover:bg-danger-50 hover:text-danger-600"
                  title="Delete Service"
                >
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </>
            )}

            {!canView && !canManage && (
              <span className="text-xs text-ink-400">—</span>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
            Service Leads
          </h1>
          <p className="mt-1 text-xs text-ink-500 sm:text-sm">
            Manage patient enquiries and follow-ups for services
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <div className="flex w-full flex-1 items-center gap-2 rounded-lg border border-form-border bg-surface px-3">
            <FiSearch className="h-4 w-4 shrink-0 text-ink-400" />
            <input
              type="text"
              placeholder="Search by name, mobile, patient ID..."
              value={search}
              maxLength={150}
              onChange={handleSearchChange}
              className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-form-placeholder"
            />
          </div>

          <div className="flex w-full items-center gap-2 sm:w-auto">
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`inline-flex h-10 flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition sm:flex-none ${
                filtersOpen || hasFilters
                  ? "border-brand-300 bg-brand-50 text-brand-700"
                  : "border-ink-200 bg-surface text-ink-700 hover:bg-ink-50"
              }`}
            >
              <FiFilter className="h-4 w-4" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-surface">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <button
              onClick={() => refetch()}
              title="Refresh"
              className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-ink-200 bg-surface px-3 text-ink-700 transition hover:bg-ink-50 hover:text-brand-600"
            >
              <FiRefreshCw
                className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {filtersOpen && (
          <div className="space-y-3 rounded-xl border border-ink-100 bg-ink-50/40 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  Lead Type
                </label>
                <FilterSelect
                  options={LEAD_TYPE_OPTIONS}
                  value={leadTypeFilter}
                  onChange={(v) => {
                    setLeadTypeFilter(v);
                    setPage(1);
                  }}
                  placeholder="All Types"
                  isClearable
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  Status
                </label>
                <FilterSelect
                  options={STATUS_OPTIONS}
                  value={statusFilter}
                  onChange={(v) => {
                    setStatusFilter(v);
                    setPage(1);
                  }}
                  placeholder="All Statuses"
                  isClearable
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  From Date
                </label>
                <DatePicker
                  name="from_date"
                  isFormik={false}
                  value={dateFrom}
                  onChange={(v) => {
                    setDateFrom(v || "");
                    setPage(1);
                  }}
                  placeholder="From date"
                  max={dateTo || ""}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  To Date
                </label>
                <DatePicker
                  name="to_date"
                  isFormik={false}
                  value={dateTo}
                  onChange={(v) => {
                    setDateTo(v || "");
                    setPage(1);
                  }}
                  placeholder="To date"
                  min={dateFrom || ""}
                />
              </div>
            </div>

            {hasFilters && (
              <div className="flex justify-end pt-2">
                <button
                  onClick={clearFilters}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-ink-200 bg-surface px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-100"
                >
                  <FiX className="h-3 w-3" />
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table Content */}
      {isLoading ? (
        <Loader text="Loading leads..." />
      ) : (
        <div className="overflow-hidden rounded-xl">
          <CustomeTable
            columns={columns}
            data={leads}
            serverSide
            currentPage={currentPage}
            totalPages={lastPage}
            totalItems={total}
            itemsPerPage={metaPerPage}
            onPageChange={(p) => setPage(p)}
            emptyText={
              hasFilters
                ? "No leads found for your filters."
                : "No leads found."
            }
          />
        </div>
      )}

      {canManage && (
        <ConfirmModal
          open={!!deleteId}
          title="Delete Service"
          message="Are you sure you want to delete this service?"
          confirmText="Delete"
          cancelText="Cancel"
          variant="danger"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteId(null)}
          loading={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default ServiceLeadList;
