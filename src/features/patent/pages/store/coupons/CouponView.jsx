// src/features/patent/pages/store/coupons/CouponView.jsx

import { useNavigate, useParams } from "react-router-dom";
import {
  FiArrowLeft,
  FiEdit2,
  FiLock,
  FiTag,
  FiCalendar,
  FiHash,
  FiPercent,
  FiClock,
} from "react-icons/fi";

import { useStoreCoupon } from "../../../queries/storeCoupons";
import Loader from "../../../common/Loader";
import { usePermission } from "../../../hooks/usePermission";

// ==================== HELPERS ====================
const formatDatetime = (str) => {
  if (!str) return "—";
  try {
    return new Date(str.replace(" ", "T")).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return str;
  }
};

const formatValue = (coupon) => {
  if (!coupon) return "—";
  if (coupon.value_type === "percentage") {
    return `${Number(coupon.value)}%`;
  }
  return `₹${Number(coupon.value).toFixed(2)}`;
};

const CouponView = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const { can, isLoading: permLoading } = usePermission();
  const canView = can("store", "view");
  const canManage = can("store", "manage");

  const { data: coupon, isLoading, isError } = useStoreCoupon(id);

  // ==================== ACCESS GUARD ====================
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
          You do not have permission to view coupons.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return <Loader text="Loading coupon..." />;
  }

  if (isError || !coupon) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink-100 text-ink-400">
          <FiTag className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-ink-900">
          Coupon not found
        </h2>
        <p className="mt-1 max-w-md text-sm text-ink-500">
          This coupon may have been deleted or does not exist.
        </p>
        <button
          onClick={() => navigate("/store/coupons")}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink-200 bg-surface px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50"
        >
          <FiArrowLeft className="h-4 w-4" />
          Back to Coupons
        </button>
      </div>
    );
  }

  const isPercentage = coupon.value_type === "percentage";

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => navigate("/store/coupons")}
            className="mb-2 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-500 hover:text-ink-700"
          >
            <FiArrowLeft className="h-3.5 w-3.5" />
            Back to Coupons
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
              {coupon.coupon_name || "Coupon"}
            </h1>
            <StatusBadge status={coupon.status} />
            {coupon.is_expired && (
              <span className="inline-flex rounded-full bg-danger-50 px-2.5 py-0.5 text-xs font-medium text-danger-700">
                Expired
              </span>
            )}
          </div>

          <div className="mt-1 flex items-center gap-2">
            <code className="rounded bg-ink-100 px-2 py-0.5 font-mono text-sm font-semibold tracking-wider text-ink-800">
              {coupon.coupon_code}
            </code>
          </div>
        </div>

        {canManage && (
          <button
            onClick={() => navigate(`/store/coupons/${coupon.id}/edit`)}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-surface hover:bg-brand-700 sm:w-auto"
          >
            <FiEdit2 className="h-4 w-4" />
            Edit Coupon
          </button>
        )}
      </div>

      {/* Discount Highlight Card */}
      <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-surface">
            {isPercentage ? (
              <FiPercent className="h-6 w-6" />
            ) : (
              <FiTag className="h-6 w-6" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-700">
              {isPercentage ? "Percentage Discount" : "Fixed Discount"}
            </p>
            <p className="mt-0.5 text-3xl font-bold text-ink-900">
              {formatValue(coupon)}
            </p>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Coupon Info */}
        <div className="overflow-hidden rounded-xl border border-ink-200 bg-surface">
          <div className="border-b border-ink-200 bg-ink-50/40 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <FiTag className="h-4 w-4 text-ink-500" />
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-600">
                Coupon Information
              </p>
            </div>
          </div>
          <div className="divide-y divide-ink-100">
            <DetailRow
              icon={FiHash}
              label="Coupon Code"
              value={
                <code className="rounded bg-ink-100 px-2 py-0.5 font-mono text-xs font-semibold tracking-wider text-ink-800">
                  {coupon.coupon_code}
                </code>
              }
            />
            <DetailRow
              icon={FiTag}
              label="Coupon Name"
              value={coupon.coupon_name || "—"}
            />
            <DetailRow
              icon={FiPercent}
              label="Value Type"
              value={
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    isPercentage
                      ? "bg-accent-50 text-accent-800"
                      : "bg-brand-50 text-brand-700"
                  }`}
                >
                  {isPercentage ? "Percentage" : "Fixed Amount"}
                </span>
              }
            />
            <DetailRow
              icon={FiTag}
              label="Discount Value"
              value={
                <span className="font-semibold text-ink-900">
                  {formatValue(coupon)}
                </span>
              }
            />
            <DetailRow
              icon={FiTag}
              label="Status"
              value={<StatusBadge status={coupon.status} />}
            />
          </div>
        </div>

        {/* Validity & Meta */}
        <div className="overflow-hidden rounded-xl border border-ink-200 bg-surface">
          <div className="border-b border-ink-200 bg-ink-50/40 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <FiCalendar className="h-4 w-4 text-ink-500" />
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-600">
                Validity &amp; Metadata
              </p>
            </div>
          </div>
          <div className="divide-y divide-ink-100">
            <DetailRow
              icon={FiCalendar}
              label="Expiry Date & Time"
              value={
                <div className="flex flex-col">
                  <span className="font-semibold text-ink-900">
                    {formatDatetime(coupon.expiry_date)}
                  </span>
                  {coupon.is_expired && (
                    <span className="mt-0.5 text-[11px] font-medium text-danger-600">
                      Expired
                    </span>
                  )}
                </div>
              }
            />
            <DetailRow
              icon={FiClock}
              label="Created At"
              value={formatDatetime(coupon.created_at)}
            />
            <DetailRow
              icon={FiClock}
              label="Last Updated"
              value={formatDatetime(coupon.updated_at)}
            />
            <DetailRow
              icon={FiHash}
              label="Coupon ID"
              value={`#${coupon.id}`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// ==================== SUB-COMPONENTS ====================
const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
      status ? "bg-brand-50 text-brand-700" : "bg-ink-100 text-ink-600"
    }`}
  >
    {status ? "Active" : "Inactive"}
  </span>
);

const DetailRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 px-4 py-3">
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-ink-500">
      <Icon className="h-4 w-4" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-[11px] font-medium uppercase tracking-wide text-ink-500">
        {label}
      </p>
      <div className="mt-0.5 text-sm text-ink-900">{value}</div>
    </div>
  </div>
);

export default CouponView;
