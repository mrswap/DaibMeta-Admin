// src/features/patent/pages/store/coupons/CouponForm.jsx

import { useNavigate, useParams } from "react-router-dom";
import { Formik, Form, useFormikContext, useField } from "formik";
import * as Yup from "yup";
import { FiArrowLeft, FiLock, FiInfo } from "react-icons/fi";

import {
  useStoreCoupon,
  useCreateStoreCoupon,
  useUpdateStoreCoupon,
} from "../../../queries/storeCoupons";
import Loader from "../../../common/Loader";
import { TextInput, SelectField, ToggleSwitch } from "../../../common/form";
import { usePermission } from "../../../hooks/usePermission";

// ==================== VALUE TYPE OPTIONS ====================
const VALUE_TYPE_OPTIONS = [
  { value: "fixed", label: "Fixed Amount" },
  { value: "percentage", label: "Percentage" },
];

// ==================== HELPERS ====================
const toDatetimeLocal = (str) => {
  if (!str) return "";
  const d = new Date(str.replace(" ", "T"));
  if (isNaN(d)) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate(),
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const toApiDatetime = (localStr) => {
  if (!localStr) return "";
  return `${localStr.replace("T", " ")}:00`;
};

// ==================== DATETIME FIELD (Formik-compatible) ====================
// Native datetime-local — used because expiry_date is datetime (date+time).
const DatetimeField = ({ label, name, required }) => {
  const [field, meta, helpers] = useField(name);
  const hasError = meta.touched && meta.error;
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-form-label">
        {label} {required && <span className="text-form-required">*</span>}
      </label>
      <input
        type="datetime-local"
        name={field.name}
        value={field.value || ""}
        onChange={(e) => helpers.setValue(e.target.value)}
        onBlur={() => helpers.setTouched(true)}
        className={`h-10 w-full rounded-lg border bg-surface px-3 text-sm text-ink-900 outline-none focus:border-brand-500 ${
          hasError ? "border-danger-400" : "border-form-border"
        }`}
      />
      {hasError && (
        <p className="mt-1 text-[11px] text-danger-600">{meta.error}</p>
      )}
    </div>
  );
};

// ==================== UPPERCASE WATCHER ====================
const UppercaseWatcher = () => {
  const { values, setFieldValue } = useFormikContext();
  // Forza uppercase on every change (formik initialValues load ke baad bhi)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  if (
    values.coupon_code &&
    values.coupon_code !== values.coupon_code.toUpperCase()
  ) {
    setFieldValue("coupon_code", values.coupon_code.toUpperCase(), false);
  }
  return null;
};

// ==================== FORM INNER ====================
const CouponFormInner = ({ isEdit, isPending, onCancel }) => {
  const { values } = useFormikContext();
  const isPercentage = values.value_type?.value === "percentage";

  return (
    <Form className="space-y-5 rounded-xl border border-ink-200 bg-surface p-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          label="Coupon Code"
          name="coupon_code"
          required
          placeholder="e.g. NST100"
          maxLength={50}
        />

        <TextInput
          label="Coupon Name"
          name="coupon_name"
          required
          placeholder="e.g. First Order Discount"
          maxLength={100}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          label="Value Type"
          name="value_type"
          required
          options={VALUE_TYPE_OPTIONS}
          placeholder="Select value type..."
        />

        <TextInput
          label={isPercentage ? "Percentage (%)" : "Amount (₹)"}
          name="value"
          type="number"
          required
          placeholder={isPercentage ? "e.g. 10" : "e.g. 100"}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DatetimeField label="Expiry Date & Time" name="expiry_date" required />
      </div>

      <ToggleSwitch
        label="Active Status"
        name="status"
        description="Inactive coupons cannot be applied at checkout."
      />

      <div className="rounded-lg border border-accent-200 bg-accent-50/50 px-3 py-2.5">
        <div className="flex items-start gap-2">
          <FiInfo className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-700" />
          <p className="text-[11px] text-accent-800">
            Coupon code is auto-uppercased. Percentage value must be between
            0.01 and 100. Expiry date must be in the future.
          </p>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="cursor-pointer rounded-lg border border-ink-200 px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-surface transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && (
            <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}
          {isEdit ? "Update Coupon" : "Save Coupon"}
        </button>
      </div>
    </Form>
  );
};

// ==================== MAIN ====================
const CouponForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const { can, isLoading: permLoading } = usePermission();
  const canView = can("store", "view");
  const canManage = can("store", "manage");

  const { data: coupon, isLoading: couponLoading } = useStoreCoupon(id);
  const createMutation = useCreateStoreCoupon();
  const updateMutation = useUpdateStoreCoupon();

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
          You do not have permission to access coupons.
        </p>
      </div>
    );
  }

  if (!canManage) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-danger-50 text-danger-500">
          <FiLock className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-ink-900">
          Access Denied
        </h2>
        <p className="mt-1 max-w-md text-sm text-ink-500">
          You do not have permission to manage coupons.
        </p>
      </div>
    );
  }

  if (isEdit && couponLoading) {
    return <Loader text="Loading coupon..." />;
  }

  // ==================== VALIDATION ====================
  const validationSchema = Yup.object({
    coupon_code: Yup.string()
      .required("Coupon code is required")
      .matches(
        /^[A-Z0-9_-]+$/,
        "Only uppercase letters, numbers, underscore and hyphen allowed",
      )
      .max(50, "Too long"),
    coupon_name: Yup.string()
      .required("Coupon name is required")
      .max(100, "Too long"),
    value_type: Yup.object().nullable().required("Value type is required"),
    value: Yup.number()
      .typeError("Value must be a number")
      .required("Value is required")
      .when([], {
        is: () => false, // placeholder — value conditionally checked in field
        then: (s) => s,
        otherwise: (s) => s,
      }),
    expiry_date: Yup.string().required("Expiry date is required"),
    status: Yup.boolean(),
  });

  // NOTE: percentage max validation dynamically handle karte hain submit mein
  // (Yup `when` with object value_type awkward hai — simpler to check in submit)

  const initialValues = {
    coupon_code: coupon?.coupon_code
      ? String(coupon.coupon_code).toUpperCase()
      : "",
    coupon_name: coupon?.coupon_name || "",
    value_type: coupon?.value_type
      ? VALUE_TYPE_OPTIONS.find((o) => o.value === coupon.value_type) || null
      : VALUE_TYPE_OPTIONS[0],
    value: coupon?.value !== undefined ? Number(coupon.value) : "",
    expiry_date: coupon?.expiry_date ? toDatetimeLocal(coupon.expiry_date) : "",
    status: coupon?.status ?? true,
  };

  const handleSubmit = (values, { setSubmitting, setFieldError }) => {
    // Dynamic percentage check
    if (values.value_type?.value === "percentage") {
      const num = Number(values.value);
      if (isNaN(num) || num < 0.01 || num > 100) {
        setFieldError("value", "Percentage must be between 0.01 and 100");
        setSubmitting(false);
        return;
      }
    } else {
      const num = Number(values.value);
      if (isNaN(num) || num <= 0) {
        setFieldError("value", "Fixed amount must be greater than 0");
        setSubmitting(false);
        return;
      }
    }

    const payload = {
      coupon_code: values.coupon_code.trim().toUpperCase(),
      coupon_name: values.coupon_name.trim(),
      value_type: values.value_type?.value,
      value: Number(values.value),
      expiry_date: toApiDatetime(values.expiry_date),
      status: !!values.status,
    };

    const onError = (err) => {
      const errors = err.response?.data?.errors;
      if (errors) {
        Object.entries(errors).forEach(([field, msgs]) => {
          if (Array.isArray(msgs) && msgs[0]) {
            setFieldError(field, msgs[0]);
          }
        });
      }
      setSubmitting(false);
    };

    if (isEdit) {
      updateMutation.mutate(
        { id, payload },
        {
          onSuccess: () => navigate("/store/coupons"),
          onError,
          onSettled: () => setSubmitting(false),
        },
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => navigate("/store/coupons"),
        onError,
        onSettled: () => setSubmitting(false),
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="min-w-0">
        <button
          type="button"
          onClick={() => navigate("/store/coupons")}
          className="mb-2 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-500 hover:text-ink-700"
        >
          <FiArrowLeft className="h-3.5 w-3.5" />
          Back to Coupons
        </button>
        <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
          {isEdit ? "Edit Coupon" : "Add Coupon"}
        </h1>
        <p className="mt-0.5 text-xs text-ink-500 sm:text-sm">
          {isEdit
            ? "Update the coupon details."
            : "Create a new discount coupon."}
        </p>
      </div>

      <Formik
        key={coupon?.id || "new"}
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        <>
          <UppercaseWatcher />
          <CouponFormInner
            isEdit={isEdit}
            isPending={isPending}
            onCancel={() => navigate("/store/coupons")}
          />
        </>
      </Formik>
    </div>
  );
};

export default CouponForm;
