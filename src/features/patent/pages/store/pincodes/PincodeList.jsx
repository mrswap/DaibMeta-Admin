// // src/features/patent/pages/store/pincodes/PincodeList.jsx

// import { useState } from "react";
// import { Formik, Form } from "formik";
// import * as Yup from "yup";
// import {
//   FiPlus,
//   FiSearch,
//   FiRefreshCw,
//   FiEdit2,
//   FiTrash2,
//   FiMapPin,
//   FiLock,
//   FiX,
// } from "react-icons/fi";

// import {
//   useStorePincodes,
//   useCreateStorePincode,
//   useUpdateStorePincode,
//   useDeleteStorePincode,
// } from "../../../queries/storePincodes";
// import Loader from "../../../common/Loader";
// import ConfirmModal from "../../../common/ConfirmModal";
// import TextInput from "../../../common/form/TextInput";
// import { usePermission } from "../../../hooks/usePermission";

// const PincodeList = () => {
//   const { can, isLoading: permLoading } = usePermission();

//   // ==================== PERMISSIONS ====================
//   const canView = can("store", "view");
//   const canManage = can("store", "manage");

//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [perPage] = useState(15);

//   // Modal state
//   const [formOpen, setFormOpen] = useState(false);
//   const [editTarget, setEditTarget] = useState(null);
//   const [deleteTarget, setDeleteTarget] = useState(null);

//   const createMutation = useCreateStorePincode();
//   const updateMutation = useUpdateStorePincode();
//   const deleteMutation = useDeleteStorePincode();

//   // Params
//   const params = {
//     page,
//     per_page: perPage,
//     ...(search && { search }),
//   };

//   const { data, isLoading, isFetching, refetch } = useStorePincodes(params);

//   const list = data?.list || [];
//   const meta = data?.meta || {};

//   const currentPage = meta.current_page || 1;
//   const lastPage = meta.last_page || 1;
//   const total = meta.total || 0;
//   const metaPerPage = meta.per_page || perPage;

//   // Handlers
//   const handleSearchChange = (e) => {
//     setSearch(e.target.value);
//     setPage(1);
//   };

//   const openAdd = () => {
//     setEditTarget(null);
//     setFormOpen(true);
//   };

//   const openEdit = (item) => {
//     setEditTarget(item);
//     setFormOpen(true);
//   };

//   const closeForm = () => {
//     setFormOpen(false);
//     setEditTarget(null);
//   };

//   const handleDeleteConfirm = () => {
//     if (!canManage || !deleteTarget) return;
//     deleteMutation.mutate(deleteTarget.id, {
//       onSettled: () => setDeleteTarget(null),
//     });
//   };

//   // Validation
//   const validationSchema = Yup.object({
//     pincode: Yup.string()
//       .required("PIN code is required")
//       .matches(/^\d{6}$/, "PIN code must contain exactly 6 digits"),
//   });

//   const initialValues = {
//     pincode: editTarget?.pincode ? String(editTarget.pincode) : "",
//   };

//   const handleSubmit = (values, { setSubmitting, setFieldError }) => {
//     if (!canManage) {
//       setSubmitting(false);
//       return;
//     }

//     const payload = { pincode: values.pincode.trim() };

//     const onError = (err) => {
//       const errors = err.response?.data?.errors;
//       if (errors?.pincode) {
//         setFieldError("pincode", errors.pincode[0]);
//       }
//       setSubmitting(false);
//     };

//     if (editTarget) {
//       updateMutation.mutate(
//         { id: editTarget.id, payload },
//         {
//           onSuccess: () => closeForm(),
//           onError,
//           onSettled: () => setSubmitting(false),
//         },
//       );
//     } else {
//       createMutation.mutate(payload, {
//         onSuccess: () => closeForm(),
//         onError,
//         onSettled: () => setSubmitting(false),
//       });
//     }
//   };

//   // ==================== PAGE ACCESS GUARD ====================
//   if (permLoading) {
//     return <Loader text="Checking permissions..." />;
//   }

//   if (!canView) {
//     return (
//       <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
//         <div className="flex h-14 w-14 items-center justify-center rounded-full border border-ink-200 text-ink-400">
//           <FiLock className="h-6 w-6" />
//         </div>
//         <h2 className="mt-4 text-base font-semibold text-ink-900">
//           Access Denied
//         </h2>
//         <p className="mt-1 max-w-md text-sm text-ink-500">
//           You do not have permission to view PIN codes. Please contact your
//           administrator.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <h1 className="text-xl font-semibold text-ink-900 sm:text-2xl">
//             Pincode Management
//           </h1>
//           <p className="mt-1 text-sm text-ink-500">
//             Manage delivery-supported PIN codes for the store.
//           </p>
//         </div>
//         {canManage && (
//           <button
//             onClick={openAdd}
//             className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-surface transition hover:bg-brand-700 sm:w-auto"
//           >
//             <FiPlus className="h-4 w-4" />
//             Add PIN Code
//           </button>
//         )}
//       </div>

//       {/* Filters Bar */}
//       <div className="flex flex-col gap-3 rounded-xl border border-ink-200 bg-surface p-4 sm:flex-row sm:items-center">
//         <div className="flex flex-1 items-center gap-2 rounded-lg border border-ink-200 bg-surface px-3">
//           <FiSearch className="h-4 w-4 shrink-0 text-ink-400" />
//           <input
//             type="text"
//             inputMode="numeric"
//             placeholder="Search by PIN code"
//             value={search}
//             maxLength={6}
//             onChange={handleSearchChange}
//             className="h-10 w-full bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-400"
//           />
//         </div>

//         <button
//           onClick={() => refetch()}
//           title="Refresh"
//           className="inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center rounded-lg border border-ink-200 bg-surface px-3 text-ink-600 transition hover:bg-ink-50 sm:w-auto"
//         >
//           <FiRefreshCw
//             className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
//           />
//         </button>
//       </div>

//       {/* Content */}
//       {isLoading ? (
//         <Loader text="Loading PIN codes..." />
//       ) : list.length === 0 ? (
//         <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-ink-200 bg-surface py-16 text-center">
//           <div className="flex h-12 w-12 items-center justify-center rounded-full border border-ink-200 text-ink-400">
//             <FiMapPin className="h-5 w-5" />
//           </div>
//           <h3 className="mt-4 text-base font-semibold text-ink-900">
//             No PIN codes found
//           </h3>
//           <p className="mt-1 max-w-sm text-sm text-ink-500">
//             {search
//               ? "No PIN codes match your search."
//               : canManage
//                 ? "Get started by adding a new PIN code."
//                 : "No PIN codes have been added yet."}
//           </p>
//         </div>
//       ) : (
//         <>
//           {/* Clean grid */}
//           <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//             {list.map((item) => (
//               <div
//                 key={item.id}
//                 className="flex items-center justify-between gap-3 rounded-xl border border-ink-200 bg-surface px-4 py-3.5 transition-colors hover:border-ink-300 hover:bg-ink-50/40"
//               >
//                 {/* Left: icon + pincode + date */}
//                 <div className="flex min-w-0 items-center gap-3">
//                   <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-ink-500">
//                     <FiMapPin className="h-4 w-4" />
//                   </div>
//                   <div className="min-w-0">
//                     <p className="font-mono text-base font-semibold tracking-wider text-ink-900">
//                       {item.pincode}
//                     </p>
//                     <p className="mt-0.5 text-[11px] text-ink-400">
//                       {item.created_at
//                         ? new Date(item.created_at).toLocaleDateString(
//                             "en-IN",
//                             {
//                               day: "2-digit",
//                               month: "short",
//                               year: "numeric",
//                             },
//                           )
//                         : "—"}
//                     </p>
//                   </div>
//                 </div>

//                 {/* Right: actions — ALWAYS visible, product page jaisa */}
//                 {canManage && (
//                   <div className="flex shrink-0 gap-1">
//                     <button
//                       onClick={() => openEdit(item)}
//                       className="cursor-pointer rounded-md p-1.5 text-ink-500 transition-colors hover:bg-surface hover:text-brand-600 hover:shadow-sm"
//                       title="Edit"
//                     >
//                       <FiEdit2 className="h-4 w-4" />
//                     </button>
//                     <button
//                       onClick={() => setDeleteTarget(item)}
//                       className="cursor-pointer rounded-md p-1.5 text-ink-500 transition-colors hover:bg-surface hover:text-danger-600 hover:shadow-sm"
//                       title="Delete"
//                     >
//                       <FiTrash2 className="h-4 w-4" />
//                     </button>
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>

//           {/* Pagination */}
//           {lastPage > 1 && (
//             <div className="flex flex-col items-center justify-between gap-3 border-t border-ink-200 pt-4 sm:flex-row">
//               <p className="text-xs text-ink-500">
//                 Showing{" "}
//                 <span className="font-medium text-ink-900">
//                   {(currentPage - 1) * metaPerPage + 1}
//                 </span>{" "}
//                 –{" "}
//                 <span className="font-medium text-ink-900">
//                   {Math.min(currentPage * metaPerPage, total)}
//                 </span>{" "}
//                 of <span className="font-medium text-ink-900">{total}</span>
//               </p>
//               <div className="flex gap-2">
//                 <button
//                   disabled={currentPage === 1}
//                   onClick={() => setPage((p) => Math.max(1, p - 1))}
//                   className="cursor-pointer rounded-lg border border-ink-200 bg-surface px-3 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-50"
//                 >
//                   Previous
//                 </button>
//                 <button
//                   disabled={currentPage === lastPage}
//                   onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
//                   className="cursor-pointer rounded-lg border border-ink-200 bg-surface px-3 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-50"
//                 >
//                   Next
//                 </button>
//               </div>
//             </div>
//           )}
//         </>
//       )}

//       {/* Add / Edit Modal */}
//       {formOpen && canManage && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4">
//           <div className="w-full max-w-sm rounded-xl border border-ink-200 bg-surface shadow-xl">
//             <div className="flex items-center justify-between border-b border-ink-200 px-5 py-4">
//               <h3 className="text-base font-semibold text-ink-900">
//                 {editTarget ? "Edit PIN Code" : "Add PIN Code"}
//               </h3>
//               <button
//                 onClick={closeForm}
//                 className="cursor-pointer rounded-md p-1 text-ink-400 transition hover:bg-ink-50 hover:text-ink-700"
//                 title="Close"
//               >
//                 <FiX className="h-4 w-4" />
//               </button>
//             </div>

//             <Formik
//               key={editTarget?.id || "new"}
//               initialValues={initialValues}
//               validationSchema={validationSchema}
//               onSubmit={handleSubmit}
//               enableReinitialize
//             >
//               {({ isSubmitting }) => (
//                 <Form className="space-y-4 px-5 py-4">
//                   <TextInput
//                     label="PIN Code"
//                     name="pincode"
//                     required
//                     placeholder="e.g. 452001"
//                     maxLength={6}
//                   />

//                   <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
//                     <button
//                       type="button"
//                       onClick={closeForm}
//                       disabled={
//                         isSubmitting ||
//                         createMutation.isPending ||
//                         updateMutation.isPending
//                       }
//                       className="cursor-pointer rounded-lg border border-ink-200 bg-surface px-4 py-2 text-sm font-medium text-ink-700 transition hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       Cancel
//                     </button>
//                     <button
//                       type="submit"
//                       disabled={
//                         isSubmitting ||
//                         createMutation.isPending ||
//                         updateMutation.isPending
//                       }
//                       className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-surface transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
//                     >
//                       {(isSubmitting ||
//                         createMutation.isPending ||
//                         updateMutation.isPending) && (
//                         <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
//                       )}
//                       Save
//                     </button>
//                   </div>
//                 </Form>
//               )}
//             </Formik>
//           </div>
//         </div>
//       )}

//       {/* Delete Confirm */}
//       {canManage && (
//         <ConfirmModal
//           open={!!deleteTarget}
//           title="Delete PIN Code"
//           message={`Are you sure you want to delete PIN code "${deleteTarget?.pincode}"? This action cannot be undone.`}
//           confirmText="Delete"
//           variant="danger"
//           onConfirm={handleDeleteConfirm}
//           onCancel={() => setDeleteTarget(null)}
//           loading={deleteMutation.isPending}
//         />
//       )}
//     </div>
//   );
// };

// export default PincodeList;

// src/features/patent/pages/store/pincodes/PincodeList.jsx

import { useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import {
  FiPlus,
  FiSearch,
  FiRefreshCw,
  FiEdit2,
  FiTrash2,
  FiMapPin,
  FiLock,
  FiX,
} from "react-icons/fi";

import {
  useStorePincodes,
  useCreateStorePincode,
  useUpdateStorePincode,
  useDeleteStorePincode,
} from "../../../queries/storePincodes";
import Loader from "../../../common/Loader";
import ConfirmModal from "../../../common/ConfirmModal";
import TextInput from "../../../common/form/TextInput";
import { usePermission } from "../../../hooks/usePermission";

const PincodeList = () => {
  const { can, isLoading: permLoading } = usePermission();

  // ==================== PERMISSIONS ====================
  const canView = can("store", "view");
  const canManage = can("store", "manage");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage] = useState(15);

  // Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const createMutation = useCreateStorePincode();
  const updateMutation = useUpdateStorePincode();
  const deleteMutation = useDeleteStorePincode();

  // Params
  const params = {
    page,
    per_page: perPage,
    ...(search && { search }),
  };

  const { data, isLoading, isFetching, refetch } = useStorePincodes(params);

  const list = data?.list || [];
  const meta = data?.meta || {};

  const currentPage = meta.current_page || 1;
  const lastPage = meta.last_page || 1;
  const total = meta.total || 0;
  const metaPerPage = meta.per_page || perPage;

  // Handlers
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditTarget(item);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditTarget(null);
  };

  const handleDeleteConfirm = () => {
    if (!canManage || !deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSettled: () => setDeleteTarget(null),
    });
  };

  // Validation
  const validationSchema = Yup.object({
    pincode: Yup.string()
      .required("PIN code is required")
      .matches(/^\d{6}$/, "PIN code must contain exactly 6 digits"),
  });

  const initialValues = {
    pincode: editTarget?.pincode ? String(editTarget.pincode) : "",
  };

  const handleSubmit = (values, { setSubmitting, setFieldError }) => {
    if (!canManage) {
      setSubmitting(false);
      return;
    }

    const payload = { pincode: values.pincode.trim() };

    const onError = (err) => {
      const errors = err.response?.data?.errors;
      if (errors?.pincode) {
        setFieldError("pincode", errors.pincode[0]);
      }
      setSubmitting(false);
    };

    if (editTarget) {
      updateMutation.mutate(
        { id: editTarget.id, payload },
        {
          onSuccess: () => closeForm(),
          onError,
          onSettled: () => setSubmitting(false),
        },
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => closeForm(),
        onError,
        onSettled: () => setSubmitting(false),
      });
    }
  };

  // ==================== PAGE ACCESS GUARD ====================
  if (permLoading) {
    return <Loader text="Checking permissions..." />;
  }

  if (!canView) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-ink-200 text-ink-400">
          <FiLock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-ink-900">
          Access Denied
        </h2>
        <p className="mt-1 max-w-md text-sm text-ink-500">
          You do not have permission to view PIN codes. Please contact your
          administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink-900 sm:text-2xl">
            Pincode Management
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Manage delivery-supported PIN codes for the store.
          </p>
        </div>
        {canManage && (
          <button
            onClick={openAdd}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-surface transition hover:bg-brand-700 sm:w-auto"
          >
            <FiPlus className="h-4 w-4" />
            Add PIN Code
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-ink-200 bg-surface p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-ink-200 bg-surface px-3">
          <FiSearch className="h-4 w-4 shrink-0 text-ink-400" />
          <input
            type="text"
            inputMode="numeric"
            placeholder="Search by PIN code"
            value={search}
            maxLength={6}
            onChange={handleSearchChange}
            className="h-10 w-full bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-400"
          />
        </div>

        <button
          onClick={() => refetch()}
          title="Refresh"
          className="inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center rounded-lg border border-ink-200 bg-surface px-3 text-ink-600 transition hover:bg-ink-50 sm:w-auto"
        >
          <FiRefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <Loader text="Loading PIN codes..." />
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-ink-200 bg-surface py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-ink-200 text-ink-400">
            <FiMapPin className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-ink-900">
            No PIN codes found
          </h3>
          <p className="mt-1 max-w-sm text-sm text-ink-500">
            {search
              ? "No PIN codes match your search."
              : canManage
                ? "Get started by adding a new PIN code."
                : "No PIN codes have been added yet."}
          </p>
        </div>
      ) : (
        <>
          {/* Clean grid — simple card */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-ink-200 bg-surface px-4 py-3.5 transition-colors hover:border-ink-300"
              >
                {/* Left: icon + pincode + date */}
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ink-200 bg-ink-50 text-ink-500">
                    <FiMapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-base font-semibold tracking-wider text-ink-900">
                      {item.pincode}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-400">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )
                        : "—"}
                    </p>
                  </div>
                </div>

                {/* Right: actions */}
                {canManage && (
                  <div className="flex shrink-0 gap-1">
                    <button
                      onClick={() => openEdit(item)}
                      className="cursor-pointer rounded-md p-1.5 text-ink-500 transition-colors hover:bg-surface hover:text-brand-600 hover:shadow-sm"
                      title="Edit"
                    >
                      <FiEdit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(item)}
                      className="cursor-pointer rounded-md p-1.5 text-ink-500 transition-colors hover:bg-surface hover:text-danger-600 hover:shadow-sm"
                      title="Delete"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          {lastPage > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-ink-200 pt-4 sm:flex-row">
              <p className="text-xs text-ink-500">
                Showing{" "}
                <span className="font-medium text-ink-900">
                  {(currentPage - 1) * metaPerPage + 1}
                </span>{" "}
                –{" "}
                <span className="font-medium text-ink-900">
                  {Math.min(currentPage * metaPerPage, total)}
                </span>{" "}
                of <span className="font-medium text-ink-900">{total}</span>
              </p>
              <div className="flex gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="cursor-pointer rounded-lg border border-ink-200 bg-surface px-3 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  disabled={currentPage === lastPage}
                  onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                  className="cursor-pointer rounded-lg border border-ink-200 bg-surface px-3 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Modal */}
      {formOpen && canManage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4">
          <div className="w-full max-w-sm rounded-xl border border-ink-200 bg-surface shadow-xl">
            <div className="flex items-center justify-between border-b border-ink-200 px-5 py-4">
              <h3 className="text-base font-semibold text-ink-900">
                {editTarget ? "Edit PIN Code" : "Add PIN Code"}
              </h3>
              <button
                onClick={closeForm}
                className="cursor-pointer rounded-md p-1 text-ink-400 transition hover:bg-ink-50 hover:text-ink-700"
                title="Close"
              >
                <FiX className="h-4 w-4" />
              </button>
            </div>

            <Formik
              key={editTarget?.id || "new"}
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
              enableReinitialize
            >
              {({ isSubmitting }) => (
                <Form className="space-y-4 px-5 py-4">
                  <TextInput
                    label="PIN Code"
                    name="pincode"
                    required
                    placeholder="e.g. 452001"
                    maxLength={6}
                  />

                  <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={closeForm}
                      disabled={
                        isSubmitting ||
                        createMutation.isPending ||
                        updateMutation.isPending
                      }
                      className="cursor-pointer rounded-lg border border-ink-200 bg-surface px-4 py-2 text-sm font-medium text-ink-700 transition hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={
                        isSubmitting ||
                        createMutation.isPending ||
                        updateMutation.isPending
                      }
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-surface transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {(isSubmitting ||
                        createMutation.isPending ||
                        updateMutation.isPending) && (
                        <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      )}
                      Save
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {canManage && (
        <ConfirmModal
          open={!!deleteTarget}
          title="Delete PIN Code"
          message={`Are you sure you want to delete PIN code "${deleteTarget?.pincode}"? This action cannot be undone.`}
          confirmText="Delete"
          variant="danger"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteMutation.isPending}
        />
      )}
    </div>
  );
};

export default PincodeList;
