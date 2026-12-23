// src/features/patent/pages/store/coupons/CouponList.jsx

import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiPlus,
  FiSearch,
  FiRefreshCw,
  FiEdit2,
  FiTrash2,
  FiEye,
  FiFilter,
  FiX,
  FiLock,
  FiTag,
} from "react-icons/fi";

import {
  useStoreCoupons,
  useDeleteStoreCoupon,
  useToggleStoreCouponStatus,
} from "../../../queries/storeCoupons";
import Loader from "../../../common/Loader";
import ConfirmModal from "../../../common/ConfirmModal";
import CustomeTable from "../../../common/table/CustomeTable";
import { FilterSelect, DatePicker, ActionToggle } from "../../../common/form";
import { usePermission } from "../../../hooks/usePermission";

// ==================== OPTIONS ====================
const STATUS_OPTIONS = [
  { value: "1", label: "Active" },
  { value: "0", label: "Inactive" },
];

// ==================== HELPERS ====================
const formatDate = (d) => {
  if (!d) return "—";
  try {
    return new Date(d.replace(" ", "T")).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return d;
  }
};

const formatValue = (coupon) => {
  if (!coupon) return "—";
  if (coupon.value_type === "percentage") {
    return `${Number(coupon.value)}%`;
  }
  return `₹${Number(coupon.value).toFixed(2)}`;
};

const CouponList = () => {
  const navigate = useNavigate();
  const { can, isLoading: permLoading } = usePermission();

  // ==================== PERMISSIONS (store resource) ====================
  const canView = can("store", "view");
  const canManage = can("store", "manage");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(null);
  const [expiryFrom, setExpiryFrom] = useState("");
  const [expiryTo, setExpiryTo] = useState("");
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [confirm, setConfirm] = useState({
    open: false,
    type: null,
    item: null,
  });

  const params = useMemo(
    () => ({
      page,
      per_page: perPage,
      ...(search && { search }),
      ...(statusFilter?.value !== undefined && { status: statusFilter.value }),
      ...(expiryFrom && { expiry_from: expiryFrom }),
      ...(expiryTo && { expiry_to: expiryTo }),
    }),
    [page, perPage, search, statusFilter, expiryFrom, expiryTo],
  );

  // API gated by view permission
  const { data, isLoading, isFetching, refetch } = useStoreCoupons(params, {
    enabled: canView,
  });
  const toggleStatus = useToggleStoreCouponStatus();
  const deleteMutation = useDeleteStoreCoupon();

  const list = data?.list || [];
  const meta = data?.meta || {};

  const currentPage = Number(meta.current_page) || 1;
  const lastPage = Number(meta.last_page) || 1;
  const total = Number(meta.total) || 0;
  const metaPerPage = Number(meta.per_page) || perPage;

  // ==================== HANDLERS ====================
  const handleAdd = () => {
    if (!canManage) return;
    navigate("/store/coupons/new");
  };

  const handleEdit = (row) => {
    if (!canManage) return;
    navigate(`/store/coupons/${row.id}/edit`);
  };

  const handleView = (row) => {
    if (!canView) return;
    navigate(`/store/coupons/${row.id}`);
  };

  const handleToggleClick = (item) => {
    if (!canManage) return;
    setConfirm({ open: true, type: "toggle", item });
  };

  const handleDeleteClick = (item) => {
    if (!canManage) return;
    setConfirm({ open: true, type: "delete", item });
  };

  const handleConfirm = () => {
    const { type, item } = confirm;
    if (!item) return;

    if (type === "toggle") {
      toggleStatus.mutate(
        { coupon: item, nextStatus: !item.status },
        {
          onSettled: () => setConfirm({ open: false, type: null, item: null }),
        },
      );
    } else {
      deleteMutation.mutate(item.id, {
        onSettled: () => setConfirm({ open: false, type: null, item: null }),
      });
    }
  };

  const handleCancel = () => {
    setConfirm({ open: false, type: null, item: null });
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter(null);
    setExpiryFrom("");
    setExpiryTo("");
    setPage(1);
  };

  const hasActiveFilters = search || statusFilter || expiryFrom || expiryTo;

  const activeFilterCount =
    (search ? 1 : 0) +
    (statusFilter ? 1 : 0) +
    (expiryFrom ? 1 : 0) +
    (expiryTo ? 1 : 0);

  // ==================== CONFIRM CONFIG (StaffList pattern) ====================
  const confirmConfig =
    confirm.type === "delete"
      ? {
          title: "Delete Coupon",
          message: `Are you sure you want to delete coupon "${confirm.item?.coupon_code}"? This action cannot be undone.`,
          confirmText: "Delete",
          variant: "danger",
        }
      : {
          title: confirm.item?.status ? "Deactivate Coupon" : "Activate Coupon",
          message: `Are you sure you want to ${
            confirm.item?.status ? "deactivate" : "activate"
          } coupon "${confirm.item?.coupon_code}"?`,
          confirmText: confirm.item?.status ? "Deactivate" : "Activate",
          variant: "warn",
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
          You do not have permission to view coupons. Please contact your
          administrator.
        </p>
      </div>
    );
  }

  // ==================== COLUMNS ====================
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
      header: "Code",
      accessor: "coupon_code",
      render: (v) => (
        <code className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-xs font-semibold tracking-wider text-ink-800">
          {v}
        </code>
      ),
    },
    {
      header: "Name",
      accessor: "coupon_name",
      render: (v) => (
        <span className="line-clamp-1 text-xs font-medium text-ink-800">
          {v || "—"}
        </span>
      ),
    },
    {
      header: "Discount",
      render: (_, row) => <ValueBadge coupon={row} />,
    },
    {
      header: "Expiry",
      accessor: "expiry_date",
      render: (v, row) => (
        <div className="min-w-0">
          <p className="text-xs font-semibold text-ink-900">{formatDate(v)}</p>
          {row.is_expired && (
            <span className="mt-0.5 inline-flex rounded-full bg-danger-50 px-2 py-0.5 text-[10px] font-medium text-danger-700">
              Expired
            </span>
          )}
        </div>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      render: (value) => <StatusBadge active={!!value} />,
    },
    {
      header: "Actions",
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          {canView && (
            <IconBtn title="View" onClick={() => handleView(row)}>
              <FiEye className="h-4 w-4" />
            </IconBtn>
          )}

          {canManage && (
            <>
              <IconBtn title="Edit" onClick={() => handleEdit(row)}>
                <FiEdit2 className="h-4 w-4" />
              </IconBtn>

              <ActionToggle
                active={!!row.status}
                onClick={() => handleToggleClick(row)}
                loading={
                  toggleStatus.isPending &&
                  toggleStatus.variables?.coupon?.id === row.id
                }
              />

              <IconBtn
                title="Delete"
                onClick={() => handleDeleteClick(row)}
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

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
            Coupons
          </h1>
          <p className="mt-0.5 text-xs text-ink-500 sm:text-sm">
            {total > 0
              ? `${total} coupon${total > 1 ? "s" : ""} total`
              : "Manage discount coupons for the store"}
          </p>
        </div>
        {canManage && (
          <button
            onClick={handleAdd}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-surface hover:bg-brand-700 sm:w-auto"
          >
            <FiPlus className="h-4 w-4" />
            Add Coupon
          </button>
        )}
      </div>

      {/* Search + Filters */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-form-border bg-surface px-3">
            <FiSearch className="h-4 w-4 shrink-0 text-ink-400" />
            <input
              type="text"
              placeholder="Search by coupon code or name..."
              value={search}
              maxLength={100}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-form-placeholder"
            />
          </div>

          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition ${
              filtersOpen || hasActiveFilters
                ? "border-brand-300 bg-brand-50 text-brand-700"
                : "border-ink-200 bg-surface text-ink-700 hover:bg-ink-50"
            }`}
          >
            <FiFilter className="h-4 w-4" />
            <span className="hidden sm:inline">Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-surface">
                {activeFilterCount}
              </span>
            )}
          </button>

          <button
            onClick={() => refetch()}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-ink-200 bg-surface px-3 text-sm font-medium text-ink-700 hover:bg-ink-50"
          >
            <FiRefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        {filtersOpen && (
          <div className="space-y-3 rounded-lg border border-ink-100 bg-ink-50/40 p-3 sm:p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  Status
                </label>
                <FilterSelect
                  value={statusFilter}
                  onChange={(v) => {
                    setStatusFilter(v);
                    setPage(1);
                  }}
                  options={STATUS_OPTIONS}
                  placeholder="All Status"
                  isClearable
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  Expiry From
                </label>
                <DatePicker
                  name="expiry_from"
                  isFormik={false}
                  value={expiryFrom}
                  onChange={(v) => {
                    setExpiryFrom(v || "");
                    setPage(1);
                  }}
                  placeholder="From date"
                  max={expiryTo || ""}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-ink-500">
                  Expiry To
                </label>
                <DatePicker
                  name="expiry_to"
                  isFormik={false}
                  value={expiryTo}
                  onChange={(v) => {
                    setExpiryTo(v || "");
                    setPage(1);
                  }}
                  placeholder="To date"
                  min={expiryFrom || ""}
                />
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex justify-end">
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

      {/* Table */}
      {isLoading ? (
        <Loader text="Loading coupons..." />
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
            hasActiveFilters
              ? "No coupons found for your filters."
              : "No coupons yet."
          }
        />
      )}

      {/* Confirm Modal — toggle + delete dono */}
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

// ==================== SUB-COMPONENTS ====================
const StatusBadge = ({ active }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
      active ? "bg-brand-50 text-brand-700" : "bg-ink-100 text-ink-600"
    }`}
  >
    {active ? "Active" : "Inactive"}
  </span>
);

const ValueBadge = ({ coupon }) => {
  if (!coupon) return <span>—</span>;
  const isPercentage = coupon.value_type === "percentage";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isPercentage
          ? "bg-accent-50 text-accent-800"
          : "bg-brand-50 text-brand-700"
      }`}
    >
      <FiTag className="h-3 w-3" />
      {formatValue(coupon)}
    </span>
  );
};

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

export default CouponList;
