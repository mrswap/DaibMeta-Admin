// // src/features/patent/pages/store/product/ProductList.jsx

// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";
// import {
//   FiPlus,
//   FiSearch,
//   FiRefreshCw,
//   FiEdit2,
//   FiTrash2,
//   FiImage,
//   FiPackage,
//   FiLock,
// } from "react-icons/fi";

// import { api } from "../../../../../lib/axios";
// import {
//   useStoreProducts,
//   useDeleteStoreProduct,
//   useToggleStoreProductStatus,
// } from "../../../queries/storeProducts";
// import Loader from "../../../common/Loader";
// import ConfirmModal from "../../../common/ConfirmModal";
// import ToggleSwitch from "../../../common/form/ToggleSwitch";
// import { FilterSelect } from "../../../common/form";
// import { usePermission } from "../../../hooks/usePermission";

// const STATUS_OPTIONS = [
//   { value: "1", label: "Active" },
//   { value: "0", label: "Inactive" },
// ];

// const ProductList = () => {
//   const navigate = useNavigate();
//   const { can, isLoading: permLoading } = usePermission();

//   // ==================== PERMISSIONS ====================
//   const canView = can("store", "view");
//   const canManage = can("store", "manage");

//   const [search, setSearch] = useState("");
//   const [categoryFilter, setCategoryFilter] = useState(null);
//   const [subcategoryFilter, setSubcategoryFilter] = useState(null);
//   const [statusFilter, setStatusFilter] = useState(null);
//   const [page, setPage] = useState(1);
//   const [perPage] = useState(15);

//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [toggleTarget, setToggleTarget] = useState(null);

//   const deleteMutation = useDeleteStoreProduct();
//   const toggleMutation = useToggleStoreProductStatus();

//   // Fetch Categories
//   const { data: categoriesData } = useQuery({
//     queryKey: ["categories-dropdown"],
//     queryFn: () =>
//       api
//         .get("/admin/store/categories", {
//           params: { per_page: 100, status: 1 },
//         })
//         .then((r) => {
//           const list = r.data.data?.data || r.data.data || [];
//           return Array.isArray(list) ? list : [];
//         }),
//     enabled: canView,
//   });

//   // Fetch Subcategories (dependent on category filter)
//   const { data: subcategoriesData } = useQuery({
//     queryKey: ["subcategories-dropdown", categoryFilter?.value],
//     queryFn: () =>
//       api
//         .get("/admin/store/subcategories", {
//           params: {
//             category_id: categoryFilter?.value,
//             per_page: 100,
//             status: 1,
//           },
//         })
//         .then((r) => {
//           const list = r.data.data?.data || r.data.data || [];
//           return Array.isArray(list) ? list : [];
//         }),
//     enabled: canView && !!categoryFilter?.value,
//   });

//   const categoryOptions = (categoriesData || []).map((c) => ({
//     value: c.id,
//     label: c.name,
//   }));
//   const subcategoryOptions = (subcategoriesData || []).map((s) => ({
//     value: s.id,
//     label: s.name,
//   }));

//   // Params
//   const params = {
//     page,
//     per_page: perPage,
//     ...(search && { search }),
//     ...(categoryFilter?.value && { category_id: categoryFilter.value }),
//     ...(subcategoryFilter?.value && {
//       subcategory_id: subcategoryFilter.value,
//     }),
//     ...(statusFilter?.value && { status: statusFilter.value }),
//   };

//   const { data, isLoading, isFetching, refetch } = useStoreProducts(params, {
//     enabled: canView,
//   });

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

//   const handleDeleteConfirm = () => {
//     if (!canManage || !deleteTarget) return;
//     deleteMutation.mutate(deleteTarget.id, {
//       onSettled: () => setDeleteTarget(null),
//     });
//   };

//   const handleToggleConfirm = () => {
//     if (!canManage || !toggleTarget) return;
//     toggleMutation.mutate(toggleTarget.id, {
//       onSettled: () => setToggleTarget(null),
//     });
//   };

//   // ==================== PAGE ACCESS GUARD ====================
//   if (permLoading) {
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
//           You do not have permission to view store products. Please contact your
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
//           <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
//             Products
//           </h1>
//           <p className="mt-0.5 text-xs text-ink-500 sm:text-sm">
//             Manage all products in the store inventory
//           </p>
//         </div>
//         {canManage && (
//           <button
//             onClick={() => navigate("/store/products/new")}
//             className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-surface shadow-sm transition hover:bg-brand-700 sm:w-auto"
//           >
//             <FiPlus className="h-4 w-4" />
//             Add Product
//           </button>
//         )}
//       </div>

//       {/* Filters Bar */}
//       <div className="flex flex-col gap-3 rounded-xl border border-ink-100 bg-surface p-4 lg:flex-row lg:items-center">
//         <div className="flex flex-1 items-center gap-2 rounded-lg border border-form-border bg-form-bg px-3">
//           <FiSearch className="h-4 w-4 shrink-0 text-ink-400" />
//           <input
//             type="text"
//             placeholder="Search products by name..."
//             value={search}
//             maxLength={150}
//             onChange={handleSearchChange}
//             className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-form-placeholder"
//           />
//         </div>

//         <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
//           <FilterSelect
//             value={categoryFilter}
//             onChange={(v) => {
//               setCategoryFilter(v);
//               setSubcategoryFilter(null);
//               setPage(1);
//             }}
//             options={categoryOptions}
//             placeholder="All Categories"
//             isClearable
//             width="w-full sm:w-40"
//           />

//           <FilterSelect
//             value={subcategoryFilter}
//             onChange={(v) => {
//               setSubcategoryFilter(v);
//               setPage(1);
//             }}
//             options={subcategoryOptions}
//             placeholder={
//               categoryFilter ? "All Subcategories" : "Select Category first"
//             }
//             isDisabled={!categoryFilter}
//             isClearable
//             width="w-full sm:w-44"
//           />

//           <FilterSelect
//             value={statusFilter}
//             onChange={(v) => {
//               setStatusFilter(v);
//               setPage(1);
//             }}
//             options={STATUS_OPTIONS}
//             placeholder="All Status"
//             isClearable
//             width="w-full sm:w-32"
//           />

//           <button
//             onClick={() => refetch()}
//             title="Refresh"
//             className="col-span-2 inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center rounded-lg border border-ink-200 bg-surface px-3 text-ink-700 transition hover:bg-ink-50 hover:text-brand-600 sm:col-span-1 sm:w-auto"
//           >
//             <FiRefreshCw
//               className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
//             />
//           </button>
//         </div>
//       </div>

//       {/* Content */}
//       {isLoading ? (
//         <Loader text="Loading products..." />
//       ) : list.length === 0 ? (
//         <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-ink-200 bg-surface py-20 text-center">
//           <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-50">
//             <FiPackage className="h-6 w-6 text-ink-400" />
//           </div>
//           <h3 className="mt-4 font-jakarta text-lg font-semibold text-ink-900">
//             No products found
//           </h3>
//           <p className="mt-1 max-w-sm text-sm text-ink-500">
//             {search || categoryFilter || statusFilter
//               ? "We couldn't find any products matching your filters."
//               : canManage
//                 ? "Get started by adding a new product to your store."
//                 : "No products have been added yet."}
//           </p>
//         </div>
//       ) : (
//         <>
//           <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//             {list.map((item) => {
//               const firstImage = item.images?.[0]?.image;
//               return (
//                 <div
//                   key={item.id}
//                   className="group flex flex-col overflow-hidden rounded-xl border border-ink-100 bg-surface transition-all hover:shadow-md"
//                 >
//                   {/* Image Area */}
//                   <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden border-b border-ink-100 bg-ink-50/30">
//                     {firstImage ? (
//                       <img
//                         src={firstImage}
//                         alt={item.name}
//                         className="h-full w-full object-contain p-4"
//                       />
//                     ) : (
//                       <FiImage className="h-12 w-12 text-ink-300" />
//                     )}

//                     {/* Toggle Switch - Only for Managers */}
//                     {canManage && (
//                       <div className="absolute right-3 top-3">
//                         <ToggleSwitch
//                           isFormik={false}
//                           variant="pill"
//                           value={item.status}
//                           onChange={() => setToggleTarget(item)}
//                         />
//                       </div>
//                     )}
//                   </div>

//                   {/* Body */}
//                   <div className="flex flex-1 flex-col p-4">
//                     <h3 className="font-jakarta text-base font-semibold text-ink-900 line-clamp-1 group-hover:text-brand-700 transition-colors">
//                       {item.name}
//                     </h3>

//                     <div className="mt-1 flex items-center gap-1.5 text-[11px] text-ink-500">
//                       <span className="line-clamp-1 truncate">
//                         {item.category?.name || "—"}
//                       </span>
//                       <span>•</span>
//                       <span className="line-clamp-1 truncate">
//                         {item.subcategory?.name || "—"}
//                       </span>
//                     </div>

//                     <div className="mt-auto pt-4 flex items-end gap-2">
//                       {item.mrp &&
//                         Number(item.mrp) > Number(item.final_price) && (
//                           <span className="text-xs text-ink-400 line-through mb-0.5">
//                             ₹{item.mrp}
//                           </span>
//                         )}
//                       <span className="text-lg font-bold text-brand-700">
//                         ₹{item.final_price}
//                       </span>
//                     </div>
//                   </div>

//                   {/* Footer Actions */}
//                   <div className="flex items-center justify-between border-t border-ink-100 bg-ink-50/40 px-4 py-2.5">
//                     <span className="text-[10px] font-medium uppercase tracking-wider text-ink-500">
//                       ID: #{item.id}
//                     </span>

//                     {/* Hide Edit/Delete if !canManage */}
//                     {canManage ? (
//                       <div className="flex gap-1">
//                         <button
//                           onClick={() =>
//                             navigate(`/store/products/${item.id}/edit`)
//                           }
//                           className="cursor-pointer rounded-md p-1.5 text-ink-500 transition-colors hover:bg-surface hover:text-brand-600 hover:shadow-sm"
//                           title="Edit"
//                         >
//                           <FiEdit2 className="h-4 w-4" />
//                         </button>
//                         <button
//                           onClick={() => setDeleteTarget(item)}
//                           className="cursor-pointer rounded-md p-1.5 text-ink-500 transition-colors hover:bg-surface hover:text-danger-600 hover:shadow-sm"
//                           title="Delete"
//                         >
//                           <FiTrash2 className="h-4 w-4" />
//                         </button>
//                       </div>
//                     ) : (
//                       <span className="text-xs text-ink-400">—</span>
//                     )}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>

//           {/* Pagination */}
//           {lastPage > 1 && (
//             <div className="flex flex-col items-center justify-between gap-3 border-t border-ink-100 pt-4 sm:flex-row">
//               <p className="text-xs font-medium text-ink-500">
//                 Showing{" "}
//                 <span className="text-ink-900">
//                   {(currentPage - 1) * metaPerPage + 1}
//                 </span>{" "}
//                 to{" "}
//                 <span className="text-ink-900">
//                   {Math.min(currentPage * metaPerPage, total)}
//                 </span>{" "}
//                 of <span className="text-ink-900">{total}</span> entries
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

//       {/* Modals - Only if user can manage */}
//       {canManage && (
//         <>
//           <ConfirmModal
//             open={!!deleteTarget}
//             title="Delete Product"
//             message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
//             confirmText="Delete"
//             variant="danger"
//             onConfirm={handleDeleteConfirm}
//             onCancel={() => setDeleteTarget(null)}
//             loading={deleteMutation.isPending}
//           />

//           <ConfirmModal
//             open={!!toggleTarget}
//             title={
//               toggleTarget?.status ? "Deactivate Product" : "Activate Product"
//             }
//             message={`Are you sure you want to ${
//               toggleTarget?.status ? "deactivate" : "activate"
//             } "${toggleTarget?.name}"?`}
//             confirmText={toggleTarget?.status ? "Deactivate" : "Activate"}
//             variant="warn"
//             onConfirm={handleToggleConfirm}
//             onCancel={() => setToggleTarget(null)}
//             loading={toggleMutation.isPending}
//           />
//         </>
//       )}
//     </div>
//   );
// };

// export default ProductList;

// src/features/patent/pages/store/product/ProductList.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  FiPlus,
  FiSearch,
  FiRefreshCw,
  FiEdit2,
  FiTrash2,
  FiImage,
  FiPackage,
  FiLock,
  FiStar,
} from "react-icons/fi";

import { api } from "../../../../../lib/axios";
import {
  useStoreProducts,
  useDeleteStoreProduct,
  useToggleStoreProductStatus,
  useToggleStoreProductHighlight,
} from "../../../queries/storeProducts";
import Loader from "../../../common/Loader";
import ConfirmModal from "../../../common/ConfirmModal";
import ToggleSwitch from "../../../common/form/ToggleSwitch";
import { FilterSelect } from "../../../common/form";
import { usePermission } from "../../../hooks/usePermission";

const STATUS_OPTIONS = [
  { value: "1", label: "Active" },
  { value: "0", label: "Inactive" },
];

const ProductList = () => {
  const navigate = useNavigate();
  const { can, isLoading: permLoading } = usePermission();

  // ==================== PERMISSIONS ====================
  const canView = can("store", "view");
  const canManage = can("store", "manage");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [subcategoryFilter, setSubcategoryFilter] = useState(null);
  const [statusFilter, setStatusFilter] = useState(null);
  const [page, setPage] = useState(1);
  const [perPage] = useState(15);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);
  const [highlightTarget, setHighlightTarget] = useState(null);

  const deleteMutation = useDeleteStoreProduct();
  const toggleMutation = useToggleStoreProductStatus();
  const highlightMutation = useToggleStoreProductHighlight();

  // Fetch Categories
  const { data: categoriesData } = useQuery({
    queryKey: ["categories-dropdown"],
    queryFn: () =>
      api
        .get("/admin/store/categories", {
          params: { per_page: 100, status: 1 },
        })
        .then((r) => {
          const list = r.data.data?.data || r.data.data || [];
          return Array.isArray(list) ? list : [];
        }),
    enabled: canView,
  });

  // Fetch Subcategories (dependent on category filter)
  const { data: subcategoriesData } = useQuery({
    queryKey: ["subcategories-dropdown", categoryFilter?.value],
    queryFn: () =>
      api
        .get("/admin/store/subcategories", {
          params: {
            category_id: categoryFilter?.value,
            per_page: 100,
            status: 1,
          },
        })
        .then((r) => {
          const list = r.data.data?.data || r.data.data || [];
          return Array.isArray(list) ? list : [];
        }),
    enabled: canView && !!categoryFilter?.value,
  });

  const categoryOptions = (categoriesData || []).map((c) => ({
    value: c.id,
    label: c.name,
  }));
  const subcategoryOptions = (subcategoriesData || []).map((s) => ({
    value: s.id,
    label: s.name,
  }));

  // Params
  const params = {
    page,
    per_page: perPage,
    ...(search && { search }),
    ...(categoryFilter?.value && { category_id: categoryFilter.value }),
    ...(subcategoryFilter?.value && {
      subcategory_id: subcategoryFilter.value,
    }),
    ...(statusFilter?.value && { status: statusFilter.value }),
  };

  const { data, isLoading, isFetching, refetch } = useStoreProducts(params, {
    enabled: canView,
  });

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

  const handleDeleteConfirm = () => {
    if (!canManage || !deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSettled: () => setDeleteTarget(null),
    });
  };

  const handleToggleConfirm = () => {
    if (!canManage || !toggleTarget) return;
    toggleMutation.mutate(toggleTarget.id, {
      onSettled: () => setToggleTarget(null),
    });
  };

  const handleHighlightConfirm = () => {
    if (!canManage || !highlightTarget) return;
    highlightMutation.mutate(highlightTarget.id, {
      onSettled: () => setHighlightTarget(null),
    });
  };

  // ==================== PAGE ACCESS GUARD ====================
  if (permLoading) {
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
          You do not have permission to view store products. Please contact your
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
          <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
            Products
          </h1>
          <p className="mt-0.5 text-xs text-ink-500 sm:text-sm">
            Manage all products in the store inventory
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => navigate("/store/products/new")}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-surface shadow-sm transition hover:bg-brand-700 sm:w-auto"
          >
            <FiPlus className="h-4 w-4" />
            Add Product
          </button>
        )}
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-ink-100 bg-surface p-4 lg:flex-row lg:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-form-border bg-form-bg px-3">
          <FiSearch className="h-4 w-4 shrink-0 text-ink-400" />
          <input
            type="text"
            placeholder="Search products by name..."
            value={search}
            maxLength={150}
            onChange={handleSearchChange}
            className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-form-placeholder"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <FilterSelect
            value={categoryFilter}
            onChange={(v) => {
              setCategoryFilter(v);
              setSubcategoryFilter(null);
              setPage(1);
            }}
            options={categoryOptions}
            placeholder="All Categories"
            isClearable
            width="w-full sm:w-40"
          />

          <FilterSelect
            value={subcategoryFilter}
            onChange={(v) => {
              setSubcategoryFilter(v);
              setPage(1);
            }}
            options={subcategoryOptions}
            placeholder={
              categoryFilter ? "All Subcategories" : "Select Category first"
            }
            isDisabled={!categoryFilter}
            isClearable
            width="w-full sm:w-44"
          />

          <FilterSelect
            value={statusFilter}
            onChange={(v) => {
              setStatusFilter(v);
              setPage(1);
            }}
            options={STATUS_OPTIONS}
            placeholder="All Status"
            isClearable
            width="w-full sm:w-32"
          />

          <button
            onClick={() => refetch()}
            title="Refresh"
            className="col-span-2 inline-flex h-10 w-full shrink-0 cursor-pointer items-center justify-center rounded-lg border border-ink-200 bg-surface px-3 text-ink-700 transition hover:bg-ink-50 hover:text-brand-600 sm:col-span-1 sm:w-auto"
          >
            <FiRefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <Loader text="Loading products..." />
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-ink-200 bg-surface py-20 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-50">
            <FiPackage className="h-6 w-6 text-ink-400" />
          </div>
          <h3 className="mt-4 font-jakarta text-lg font-semibold text-ink-900">
            No products found
          </h3>
          <p className="mt-1 max-w-sm text-sm text-ink-500">
            {search || categoryFilter || statusFilter
              ? "We couldn't find any products matching your filters."
              : canManage
                ? "Get started by adding a new product to your store."
                : "No products have been added yet."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((item) => {
              const firstImage = item.images?.[0]?.image;
              const isHighlighted = !!item.is_highlighted;
              return (
                <div
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-ink-100 bg-surface transition-all hover:shadow-md"
                >
                  {/* Image Area */}
                  <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden border-b border-ink-100 bg-ink-50/30">
                    {firstImage ? (
                      <img
                        src={firstImage}
                        alt={item.name}
                        className="h-full w-full object-contain p-4"
                      />
                    ) : (
                      <FiImage className="h-12 w-12 text-ink-300" />
                    )}

                    {/* Top-Right Actions: Highlight Star + Status Toggle */}
                    <div className="absolute right-3 top-3 flex flex-col items-end gap-2">
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => setHighlightTarget(item)}
                          title={
                            isHighlighted
                              ? "Remove from highlights"
                              : "Highlight product"
                          }
                          className={`cursor-pointer rounded-full p-1.5 shadow-sm backdrop-blur-sm transition-all hover:scale-110 ${
                            isHighlighted
                              ? "bg-amber-400 text-white hover:bg-amber-500"
                              : "bg-surface/90 text-ink-500 hover:bg-surface hover:text-amber-500"
                          }`}
                        >
                          <FiStar
                            className={`h-4 w-4 ${
                              isHighlighted ? "fill-current" : ""
                            }`}
                          />
                        </button>
                      )}

                      {canManage && (
                        <ToggleSwitch
                          isFormik={false}
                          variant="pill"
                          value={item.status}
                          onChange={() => setToggleTarget(item)}
                        />
                      )}
                    </div>

                    {/* Highlighted badge (bottom-left) */}
                    {isHighlighted && (
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm">
                        <FiStar className="h-2.5 w-2.5 fill-current" />
                        Highlighted
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-jakarta text-base font-semibold text-ink-900 line-clamp-1 group-hover:text-brand-700 transition-colors">
                      {item.name}
                    </h3>

                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-ink-500">
                      <span className="line-clamp-1 truncate">
                        {item.category?.name || "—"}
                      </span>
                      <span>•</span>
                      <span className="line-clamp-1 truncate">
                        {item.subcategory?.name || "—"}
                      </span>
                    </div>

                    <div className="mt-auto pt-4 flex items-end gap-2">
                      {item.mrp &&
                        Number(item.mrp) > Number(item.final_price) && (
                          <span className="text-xs text-ink-400 line-through mb-0.5">
                            ₹{item.mrp}
                          </span>
                        )}
                      <span className="text-lg font-bold text-brand-700">
                        ₹{item.final_price}
                      </span>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between border-t border-ink-100 bg-ink-50/40 px-4 py-2.5">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-ink-500">
                      ID: #{item.id}
                    </span>

                    {/* Hide Edit/Delete if !canManage */}
                    {canManage ? (
                      <div className="flex gap-1">
                        <button
                          onClick={() =>
                            navigate(`/store/products/${item.id}/edit`)
                          }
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
                    ) : (
                      <span className="text-xs text-ink-400">—</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {lastPage > 1 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-ink-100 pt-4 sm:flex-row">
              <p className="text-xs font-medium text-ink-500">
                Showing{" "}
                <span className="text-ink-900">
                  {(currentPage - 1) * metaPerPage + 1}
                </span>{" "}
                to{" "}
                <span className="text-ink-900">
                  {Math.min(currentPage * metaPerPage, total)}
                </span>{" "}
                of <span className="text-ink-900">{total}</span> entries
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

      {/* Modals - Only if user can manage */}
      {canManage && (
        <>
          <ConfirmModal
            open={!!deleteTarget}
            title="Delete Product"
            message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
            confirmText="Delete"
            variant="danger"
            onConfirm={handleDeleteConfirm}
            onCancel={() => setDeleteTarget(null)}
            loading={deleteMutation.isPending}
          />

          <ConfirmModal
            open={!!toggleTarget}
            title={
              toggleTarget?.status ? "Deactivate Product" : "Activate Product"
            }
            message={`Are you sure you want to ${
              toggleTarget?.status ? "deactivate" : "activate"
            } "${toggleTarget?.name}"?`}
            confirmText={toggleTarget?.status ? "Deactivate" : "Activate"}
            variant="warn"
            onConfirm={handleToggleConfirm}
            onCancel={() => setToggleTarget(null)}
            loading={toggleMutation.isPending}
          />

          <ConfirmModal
            open={!!highlightTarget}
            title={
              highlightTarget?.is_highlighted
                ? "Remove Highlight"
                : "Highlight Product"
            }
            message={`Are you sure you want to ${
              highlightTarget?.is_highlighted
                ? "remove highlight from"
                : "highlight"
            } "${highlightTarget?.name}"?`}
            confirmText={
              highlightTarget?.is_highlighted ? "Remove Highlight" : "Highlight"
            }
            variant="warn"
            onConfirm={handleHighlightConfirm}
            onCancel={() => setHighlightTarget(null)}
            loading={highlightMutation.isPending}
          />
        </>
      )}
    </div>
  );
};

export default ProductList;
