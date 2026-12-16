// // src/features/patent/pages/staff/StaffList.jsx

// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   FiPlus,
//   FiSearch,
//   FiRefreshCw,
//   FiEdit2,
//   FiTrash2,
//   FiEye,
//   FiLock,
// } from "react-icons/fi";
// import {
//   useStaff,
//   useToggleStaffStatus,
//   useDeleteStaff,
// } from "../../queries/staff";
// import { useRoles } from "../../queries/roles";
// import Loader from "../../common/Loader";
// import ConfirmModal from "../../common/ConfirmModal";
// import CustomeTable from "../../common/table/CustomeTable";
// import { FilterSelect, ActionToggle } from "../../common/form";
// import { usePermission } from "../../hooks/usePermission";

// const STATUS_OPTIONS = [
//   { value: "1", label: "Active" },
//   { value: "0", label: "Inactive" },
// ];

// const StaffList = () => {
//   const navigate = useNavigate();
//   const { can, isLoading: permLoading } = usePermission();

//   const [search, setSearch] = useState("");
//   const [roleFilter, setRoleFilter] = useState(null);
//   const [statusFilter, setStatusFilter] = useState(null);
//   const [page, setPage] = useState(1);
//   const [perPage] = useState(10);

//   const [confirm, setConfirm] = useState({
//     open: false,
//     type: null,
//     item: null,
//   });

//   // ==================== PERMISSIONS ====================
//   const canView = can("staff", "view");
//   const canManage = can("staff", "manage");

//   const canViewRoles = can("roles", "view");
//   const { data: rolesData } = useRoles(canViewRoles ? { per_page: 100 } : {}, {
//     enabled: canViewRoles,
//   });
//   const roles = rolesData?.list || [];

//   const roleOptions = roles.map((r) => ({
//     value: String(r.id),
//     label: r.label,
//   }));

//   const params = {
//     page,
//     per_page: perPage,
//     ...(search && { search }),
//     ...(roleFilter?.value && { role_id: roleFilter.value }),
//     ...(statusFilter?.value && { status: statusFilter.value }),
//   };

//   const { data, isLoading, isFetching, refetch } = useStaff(params, {
//     enabled: canView,
//   });
//   const toggleStatus = useToggleStaffStatus();
//   const deleteMutation = useDeleteStaff();

//   const list = data?.list || [];
//   const meta = data?.meta || {};

//   const handleAdd = () => {
//     if (!canManage) return;
//     navigate("/staff/new");
//   };

//   const handleEdit = (item) => {
//     if (!canManage) return;
//     navigate(`/staff/${item.id}/edit`);
//   };

//   // 👁️ Eye (View) par click karne se ab Edit page khulega jahan sab kuch manage ho sakta hai
//   const handleView = (id) => {
//     if (!canView) return;
//     navigate(`/staff/${id}/edit`);
//   };

//   const handleToggleClick = (item) => {
//     if (!canManage || item.is_super_admin) return;
//     setConfirm({ open: true, type: "toggle", item });
//   };

//   const handleDeleteClick = (item) => {
//     if (!canManage || item.is_super_admin) return;
//     setConfirm({ open: true, type: "delete", item });
//   };

//   const handleConfirm = () => {
//     const { type, item } = confirm;
//     if (!item) return;
//     const mutation = type === "toggle" ? toggleStatus : deleteMutation;
//     mutation.mutate(item.id, {
//       onSettled: () => setConfirm({ open: false, type: null, item: null }),
//     });
//   };

//   const handleCancel = () => {
//     setConfirm({ open: false, type: null, item: null });
//   };

//   const currentPage = meta.current_page || 1;
//   const lastPage = meta.last_page || 1;
//   const total = meta.total || 0;
//   const metaPerPage = meta.per_page || perPage;

//   const getInitials = (name = "") => {
//     const parts = name.trim().split(/\s+/).filter(Boolean);
//     if (parts.length === 0) return "A";
//     if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
//     return (
//       parts[0].charAt(0) + parts[parts.length - 1].charAt(0)
//     ).toUpperCase();
//   };

//   const columns = [
//     {
//       header: "#",
//       render: (_, __, idx) => <span className="text-ink-500">{idx + 1}</span>,
//     },
//     {
//       header: "Name",
//       accessor: "name",
//       render: (value, row) => (
//         <div className="flex items-center gap-2.5">
//           <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-600 text-xs font-bold text-surface">
//             {row.image ? (
//               <img
//                 src={row.image}
//                 alt={value}
//                 className="h-full w-full object-cover"
//                 onError={(e) => {
//                   // agar image load fail ho jaye to initials dikha do
//                   e.currentTarget.style.display = "none";
//                   e.currentTarget.parentElement.textContent =
//                     getInitials(value);
//                 }}
//               />
//             ) : (
//               getInitials(value)
//             )}
//           </div>
//           <div>
//             <p className="font-medium text-ink-900">{value}</p>
//             {row.is_super_admin && (
//               <span className="inline-flex rounded-full bg-warn-100 px-1.5 py-0.5 text-[10px] font-medium text-warn-900">
//                 Super Admin
//               </span>
//             )}
//           </div>
//         </div>
//       ),
//     },
//     {
//       header: "Email",
//       accessor: "email",
//       render: (value) => <span className="text-ink-700">{value}</span>,
//     },
//     {
//       header: "Phone",
//       accessor: "phone",
//       render: (value) => <span className="text-ink-600">{value || "—"}</span>,
//     },
//     {
//       header: "Role",
//       render: (_, row) =>
//         row.role ? (
//           <span className="inline-flex rounded-full bg-accent-50 px-2.5 py-0.5 text-xs font-medium text-accent-800">
//             {row.role.label}
//           </span>
//         ) : (
//           <span className="text-ink-400">—</span>
//         ),
//     },
//     {
//       header: "Provider",
//       render: (_, row) =>
//         row.role?.is_provider ? (
//           <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-700">
//             <span className="h-1.5 w-1.5 rounded-full bg-brand-500"></span>
//             Yes
//           </span>
//         ) : (
//           <span className="text-xs text-ink-400">No</span>
//         ),
//     },
//     {
//       header: "Status",
//       accessor: "status",
//       render: (value) => <StatusBadge active={value} />,
//     },
//     {
//       header: "Actions",
//       render: (_, row) => (
//         <div className="flex items-center justify-end gap-1">
//           {/* Manage Actions */}
//           {canManage && (
//             <>
//               <IconBtn title="Edit" onClick={() => handleEdit(row)}>
//                 <FiEdit2 className="h-4 w-4" />
//               </IconBtn>

//               <ActionToggle
//                 active={row.status}
//                 onClick={() => handleToggleClick(row)}
//                 loading={
//                   toggleStatus.isPending && toggleStatus.variables === row.id
//                 }
//                 disabled={row.is_super_admin}
//               />

//               <IconBtn
//                 title={
//                   row.is_super_admin
//                     ? "Super Admin cannot be deleted"
//                     : "Delete"
//                 }
//                 onClick={() => handleDeleteClick(row)}
//                 disabled={row.is_super_admin}
//                 danger
//               >
//                 <FiTrash2 className="h-4 w-4" />
//               </IconBtn>
//             </>
//           )}
//         </div>
//       ),
//     },
//   ];

//   const confirmConfig =
//     confirm.type === "delete"
//       ? {
//           title: "Delete Staff Member",
//           message: `Are you sure you want to delete "${confirm.item?.name}"? This action cannot be undone.`,
//           confirmText: "Delete",
//           variant: "danger",
//         }
//       : {
//           title: confirm.item?.status
//             ? "Deactivate Staff Member"
//             : "Activate Staff Member",
//           message: `Are you sure you want to ${
//             confirm.item?.status ? "deactivate" : "activate"
//           } "${confirm.item?.name}"?`,
//           confirmText: confirm.item?.status ? "Deactivate" : "Activate",
//           variant: "warn",
//         };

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
//           You do not have permission to view staff. Please contact your
//           administrator.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-5">
//       <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <h1 className="font-jakarta text-2xl font-bold text-ink-900">
//             Staff
//           </h1>
//           <p className="mt-1 text-sm text-ink-500">
//             Manage admin panel staff members
//           </p>
//         </div>
//         {canManage && (
//           <button
//             onClick={handleAdd}
//             className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-surface hover:bg-brand-700"
//           >
//             <FiPlus className="h-4 w-4" />
//             Add Staff
//           </button>
//         )}
//       </div>

//       <div className="flex flex-col gap-3 rounded-xl border border-ink-100 bg-surface p-4 lg:flex-row lg:items-center">
//         <div className="flex flex-1 items-center gap-2 rounded-lg border border-form-border bg-form-bg px-3">
//           <FiSearch className="h-4 w-4 text-ink-400" />
//           <input
//             type="text"
//             placeholder="Search name, email, phone..."
//             value={search}
//             maxLength={150}
//             onChange={(e) => {
//               setSearch(e.target.value);
//               setPage(1);
//             }}
//             className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-form-placeholder"
//           />
//         </div>

//         {canViewRoles && roleOptions.length > 0 && (
//           <FilterSelect
//             value={roleFilter}
//             onChange={(v) => {
//               setRoleFilter(v);
//               setPage(1);
//             }}
//             options={roleOptions}
//             placeholder="All Roles"
//             isClearable
//             width="w-48"
//           />
//         )}

//         <FilterSelect
//           value={statusFilter}
//           onChange={(v) => {
//             setStatusFilter(v);
//             setPage(1);
//           }}
//           options={STATUS_OPTIONS}
//           placeholder="All Status"
//           isClearable
//           width="w-40"
//         />

//         <button
//           onClick={() => refetch()}
//           className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-ink-200 px-3 text-sm font-medium text-ink-700 hover:bg-ink-50"
//         >
//           <FiRefreshCw
//             className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
//           />
//           Refresh
//         </button>
//       </div>

//       {isLoading ? (
//         <Loader text="Loading staff..." />
//       ) : (
//         <CustomeTable
//           columns={columns}
//           data={list}
//           serverSide
//           currentPage={currentPage}
//           totalPages={lastPage}
//           totalItems={total}
//           itemsPerPage={metaPerPage}
//           onPageChange={(p) => setPage(p)}
//           emptyText={
//             search ? "No staff found for your search." : "No staff found."
//           }
//         />
//       )}

//       {canManage && (
//         <ConfirmModal
//           open={confirm.open}
//           title={confirmConfig.title}
//           message={confirmConfig.message}
//           confirmText={confirmConfig.confirmText}
//           variant={confirmConfig.variant}
//           onConfirm={handleConfirm}
//           onCancel={handleCancel}
//           loading={toggleStatus.isPending || deleteMutation.isPending}
//         />
//       )}
//     </div>
//   );
// };

// const StatusBadge = ({ active }) => (
//   <span
//     className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
//       active ? "bg-brand-50 text-brand-700" : "bg-ink-100 text-ink-600"
//     }`}
//   >
//     {active ? "Active" : "Inactive"}
//   </span>
// );

// const IconBtn = ({ children, title, onClick, disabled, danger }) => (
//   <button
//     type="button"
//     title={title}
//     onClick={onClick}
//     disabled={disabled}
//     className={`cursor-pointer rounded-lg p-1.5 transition disabled:cursor-not-allowed disabled:opacity-40 ${
//       danger
//         ? "text-danger-500 hover:bg-danger-50"
//         : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
//     }`}
//   >
//     {children}
//   </button>
// );

// export default StaffList;

// src/features/patent/pages/staff/StaffList.jsx

import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiPlus,
  FiSearch,
  FiRefreshCw,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiLock,
} from "react-icons/fi";
import {
  useStaff,
  useToggleStaffStatus,
  useDeleteStaff,
} from "../../queries/staff";
import { useRoles } from "../../queries/roles";
import Loader from "../../common/Loader";
import ConfirmModal from "../../common/ConfirmModal";
import CustomeTable from "../../common/table/CustomeTable";
import { FilterSelect, ActionToggle } from "../../common/form";
import { usePermission } from "../../hooks/usePermission";

const STATUS_OPTIONS = [
  { value: "1", label: "Active" },
  { value: "0", label: "Inactive" },
];

const StaffList = () => {
  const navigate = useNavigate();
  const { can, isLoading: permLoading } = usePermission();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);

  const [confirm, setConfirm] = useState({
    open: false,
    type: null,
    item: null,
  });

  // ==================== PERMISSIONS ====================
  const canView = can("staff", "view");
  const canManage = can("staff", "manage");

  const canViewRoles = can("roles", "view");
  const { data: rolesData } = useRoles(canViewRoles ? { per_page: 100 } : {}, {
    enabled: canViewRoles,
  });
  const roles = rolesData?.list || [];

  const roleOptions = roles.map((r) => ({
    value: String(r.id),
    label: r.label,
  }));

  const params = useMemo(
    () => ({
      page,
      per_page: perPage,
      ...(search && { search }),
      ...(roleFilter?.value && { role_id: roleFilter.value }),
      ...(statusFilter?.value && { status: statusFilter.value }),
    }),
    [page, perPage, search, roleFilter, statusFilter],
  );

  const { data, isLoading, isFetching, refetch } = useStaff(params, {
    enabled: canView,
  });
  const toggleStatus = useToggleStaffStatus();
  const deleteMutation = useDeleteStaff();

  const list = data?.list || [];
  const meta = data?.meta || {};

  const handleAdd = () => {
    if (!canManage) return;
    navigate("/staff/new");
  };

  const handleEdit = (item) => {
    if (!canManage) return;
    navigate(`/staff/${item.id}/edit`);
  };

  // 👁️ Eye (View) par click karne se ab Edit page khulega jahan sab kuch manage ho sakta hai
  const handleView = (id) => {
    if (!canView) return;
    navigate(`/staff/${id}/edit`);
  };

  const handleToggleClick = (item) => {
    if (!canManage || item.is_super_admin) return;
    setConfirm({ open: true, type: "toggle", item });
  };

  const handleDeleteClick = (item) => {
    if (!canManage || item.is_super_admin) return;
    setConfirm({ open: true, type: "delete", item });
  };

  const handleConfirm = () => {
    const { type, item } = confirm;
    if (!item) return;
    const mutation = type === "toggle" ? toggleStatus : deleteMutation;
    mutation.mutate(item.id, {
      onSettled: () => setConfirm({ open: false, type: null, item: null }),
    });
  };

  const handleCancel = () => {
    setConfirm({ open: false, type: null, item: null });
  };

  // ==================== META (pagination) ====================
  const currentPage = Number(meta.current_page) || 1;
  const lastPage = Number(meta.last_page) || 1;
  const total = Number(meta.total) || 0;
  const metaPerPage = Number(meta.per_page) || perPage;

  const getInitials = (name = "") => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "A";
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (
      parts[0].charAt(0) + parts[parts.length - 1].charAt(0)
    ).toUpperCase();
  };

  const columns = [
    {
      header: "#",
      render: (_, __, idx) => (
        <span className="text-ink-500">
          {(currentPage - 1) * metaPerPage + idx + 1}
        </span>
      ),
    },
    {
      header: "Name",
      accessor: "name",
      render: (value, row) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-600 text-xs font-bold text-surface">
            {row.image ? (
              <img
                src={row.image}
                alt={value}
                className="h-full w-full object-cover"
                onError={(e) => {
                  // agar image load fail ho jaye to initials dikha do
                  e.currentTarget.style.display = "none";
                  e.currentTarget.parentElement.textContent =
                    getInitials(value);
                }}
              />
            ) : (
              getInitials(value)
            )}
          </div>
          <div>
            <p className="font-medium text-ink-900">{value}</p>
            {row.is_super_admin && (
              <span className="inline-flex rounded-full bg-warn-100 px-1.5 py-0.5 text-[10px] font-medium text-warn-900">
                Super Admin
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      header: "Email",
      accessor: "email",
      render: (value) => <span className="text-ink-700">{value}</span>,
    },
    {
      header: "Phone",
      accessor: "phone",
      render: (value) => <span className="text-ink-600">{value || "—"}</span>,
    },
    {
      header: "Role",
      render: (_, row) =>
        row.role ? (
          <span className="inline-flex rounded-full bg-accent-50 px-2.5 py-0.5 text-xs font-medium text-accent-800">
            {row.role.label}
          </span>
        ) : (
          <span className="text-ink-400">—</span>
        ),
    },
    {
      header: "Provider",
      render: (_, row) =>
        row.role?.is_provider ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-700">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500"></span>
            Yes
          </span>
        ) : (
          <span className="text-xs text-ink-400">No</span>
        ),
    },
    {
      header: "Status",
      accessor: "status",
      render: (value) => <StatusBadge active={value} />,
    },
    {
      header: "Actions",
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          {/* Manage Actions */}
          {canManage && (
            <>
              <IconBtn title="Edit" onClick={() => handleEdit(row)}>
                <FiEdit2 className="h-4 w-4" />
              </IconBtn>

              <ActionToggle
                active={row.status}
                onClick={() => handleToggleClick(row)}
                loading={
                  toggleStatus.isPending && toggleStatus.variables === row.id
                }
                disabled={row.is_super_admin}
              />

              <IconBtn
                title={
                  row.is_super_admin
                    ? "Super Admin cannot be deleted"
                    : "Delete"
                }
                onClick={() => handleDeleteClick(row)}
                disabled={row.is_super_admin}
                danger
              >
                <FiTrash2 className="h-4 w-4" />
              </IconBtn>
            </>
          )}
        </div>
      ),
    },
  ];

  const confirmConfig =
    confirm.type === "delete"
      ? {
          title: "Delete Staff Member",
          message: `Are you sure you want to delete "${confirm.item?.name}"? This action cannot be undone.`,
          confirmText: "Delete",
          variant: "danger",
        }
      : {
          title: confirm.item?.status
            ? "Deactivate Staff Member"
            : "Activate Staff Member",
          message: `Are you sure you want to ${
            confirm.item?.status ? "deactivate" : "activate"
          } "${confirm.item?.name}"?`,
          confirmText: confirm.item?.status ? "Deactivate" : "Activate",
          variant: "warn",
        };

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
          You do not have permission to view staff. Please contact your
          administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-jakarta text-2xl font-bold text-ink-900">
            Staff
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Manage admin panel staff members
          </p>
        </div>
        {canManage && (
          <button
            onClick={handleAdd}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-surface hover:bg-brand-700"
          >
            <FiPlus className="h-4 w-4" />
            Add Staff
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-ink-100 bg-surface p-4 lg:flex-row lg:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-form-border bg-form-bg px-3">
          <FiSearch className="h-4 w-4 text-ink-400" />
          <input
            type="text"
            placeholder="Search name, email, phone..."
            value={search}
            maxLength={150}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-form-placeholder"
          />
        </div>

        {canViewRoles && roleOptions.length > 0 && (
          <FilterSelect
            value={roleFilter}
            onChange={(v) => {
              setRoleFilter(v);
              setPage(1);
            }}
            options={roleOptions}
            placeholder="All Roles"
            isClearable
            width="w-48"
          />
        )}

        <FilterSelect
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          options={STATUS_OPTIONS}
          placeholder="All Status"
          isClearable
          width="w-40"
        />

        <button
          onClick={() => refetch()}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-ink-200 px-3 text-sm font-medium text-ink-700 hover:bg-ink-50"
        >
          <FiRefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {isLoading ? (
        <Loader text="Loading staff..." />
      ) : (
        <CustomeTable
          columns={columns}
          data={list}
          serverSide
          currentPage={currentPage}
          totalPages={lastPage}
          totalItems={total}
          itemsPerPage={metaPerPage}
          onPageChange={(p) => setPage(p)}
          emptyText={
            search ? "No staff found for your search." : "No staff found."
          }
        />
      )}

      {canManage && (
        <ConfirmModal
          open={confirm.open}
          title={confirmConfig.title}
          message={confirmConfig.message}
          confirmText={confirmConfig.confirmText}
          variant={confirmConfig.variant}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          loading={toggleStatus.isPending || deleteMutation.isPending}
        />
      )}
    </div>
  );
};

const StatusBadge = ({ active }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
      active ? "bg-brand-50 text-brand-700" : "bg-ink-100 text-ink-600"
    }`}
  >
    {active ? "Active" : "Inactive"}
  </span>
);

const IconBtn = ({ children, title, onClick, disabled, danger }) => (
  <button
    type="button"
    title={title}
    onClick={onClick}
    disabled={disabled}
    className={`cursor-pointer rounded-lg p-1.5 transition disabled:cursor-not-allowed disabled:opacity-40 ${
      danger
        ? "text-danger-500 hover:bg-danger-50"
        : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
    }`}
  >
    {children}
  </button>
);

export default StaffList;
