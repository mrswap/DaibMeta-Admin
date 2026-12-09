// src/features/patent/pages/bookingCalendar/components/EmergencyBookingModal.jsx

import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiX,
  FiAlertTriangle,
  FiUser,
  FiActivity,
  FiCreditCard,
  FiCheck,
  FiUserPlus,
  FiUserCheck,
} from "react-icons/fi";
import {
  useCreateEmergencyVisit,
  PAYMENT_STATUSES,
} from "../../../queries/visits";
import { useCreatePatient, usePatients } from "../../../queries/patients";
import {
  FilterSelect,
  PhoneInputField,
  validatePhone,
} from "../../../common/form";
import { usePermission } from "../../../hooks/usePermission";

// ==================== HELPERS ====================
const PAYMENT_OPTIONS = PAYMENT_STATUSES.map((p) => ({
  value: p.value,
  label: p.label,
}));

const DEFAULT_PAYMENT =
  PAYMENT_OPTIONS.find((o) => o.value === "paid") || PAYMENT_OPTIONS[0];

const SEX_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const isValidAge = (age) => {
  if (age === "" || age === null || age === undefined) return false;
  const n = Number(age);
  return !isNaN(n) && n >= 0 && n <= 150;
};

// ==================== COMPONENT ====================
const EmergencyBookingModal = ({
  open,
  onClose,
  providers = [],
  onSuccess,
}) => {
  const navigate = useNavigate();
  const createEmergencyVisit = useCreateEmergencyVisit();
  const createPatient = useCreatePatient();
  const { can, isLoading: permLoading } = usePermission();

  const canManageVisit = can("visits", "manage");
  const canManagePatient = can("patients", "manage");
  const canViewPatient = can("patients", "view");

  // ==================== STATE ====================
  const [patientMode, setPatientMode] = useState("new");

  // New patient fields
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState(null);

  // Existing patient
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Common
  const [provider, setProvider] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(DEFAULT_PAYMENT);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const isPending = createEmergencyVisit.isPending || createPatient.isPending;

  // ==================== PATIENT MODES ====================
  const patientModes = useMemo(() => {
    const arr = [];
    if (canManagePatient) {
      arr.push({ value: "new", label: "New Patient", icon: FiUserPlus });
    }
    if (canViewPatient) {
      arr.push({
        value: "existing",
        label: "Existing Patient",
        icon: FiUserCheck,
      });
    }
    return arr;
  }, [canManagePatient, canViewPatient]);

  // ==================== PATIENTS ====================
  const { data: patientsData } = usePatients({ per_page: 200 });
  const patientsList = useMemo(() => patientsData?.list || [], [patientsData]);

  const patientOptions = useMemo(() => {
    return patientsList.map((p) => ({
      value: p.id,
      label: `${p.name} — ${p.patient_id || `#${p.id}`}${
        p.mobile ? ` · ${p.mobile}` : ""
      }`,
      raw: p,
    }));
  }, [patientsList]);

  // ==================== PROVIDERS ====================
  const providerOptions = useMemo(() => {
    return (providers || []).map((p) => ({
      value: p.id,
      label: p.name,
      raw: p,
    }));
  }, [providers]);

  // ==================== RESET ON OPEN ====================
  useEffect(() => {
    if (!open) return;
    if (permLoading) return;

    setPatientMode(patientModes[0]?.value || "new");
    setName("");
    setMobile("");
    setAge("");
    setSex(null);
    setSelectedPatient(null);
    setProvider(null);
    setPaymentStatus(DEFAULT_PAYMENT);
    setErrors({});
    setSubmitError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, permLoading]);

  // Safety-net for invalid mode
  useEffect(() => {
    if (!open || permLoading) return;
    const validModes = patientModes.map((m) => m.value);
    if (!patientMode || !validModes.includes(patientMode)) {
      setPatientMode(validModes[0] || "new");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, permLoading, patientModes.length, patientMode]);

  if (!open || permLoading) return null;

  if (!canManageVisit) return null;

  const isExistingMode = patientMode === "existing";

  // ==================== FORM COMPLETE ====================
  const isFormComplete = (() => {
    if (!provider?.raw) return false;
    if (!paymentStatus?.value) return false;

    if (isExistingMode) {
      return !!selectedPatient?.raw;
    }

    if (!name.trim() || name.trim().length > 150) return false;
    if (!mobile || !validatePhone(mobile)) return false;
    if (!isValidAge(age)) return false;
    if (!sex) return false;
    return true;
  })();

  // ==================== VALIDATION ====================
  const validate = () => {
    const e = {};

    if (!provider?.raw) e.provider = "Please select a provider";
    if (!paymentStatus?.value) e.paymentStatus = "Please select payment status";

    if (isExistingMode) {
      if (!selectedPatient?.raw) e.patient = "Please select a patient";
    } else {
      if (!name.trim()) e.name = "Patient name is required";
      else if (name.trim().length > 150) e.name = "Max 150 characters";

      if (!mobile) e.mobile = "Mobile number is required";
      else if (!validatePhone(mobile)) e.mobile = "Invalid mobile number";

      if (age === "" || age === null || age === undefined) {
        e.age = "Age is required";
      } else if (isNaN(Number(age))) {
        e.age = "Age must be a number";
      } else if (Number(age) < 0 || Number(age) > 150) {
        e.age = "Invalid age";
      }

      if (!sex) e.sex = "Sex is required";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // ==================== SUBMIT ====================
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canManageVisit) {
      setSubmitError("You don't have permission to create emergency visit.");
      return;
    }
    if (!validate()) return;
    setSubmitError(null);

    try {
      let patientId;

      if (isExistingMode) {
        patientId = selectedPatient.raw.id;
      } else {
        // Step 1: create patient first
        const patientRes = await createPatient.mutateAsync({
          name: name.trim(),
          mobile: mobile.trim(),
          age: Number(age),
          sex: sex?.value || sex || "other",
          pin: "0000",
          status: true,
        });

        const patientData =
          patientRes?.data?.data || patientRes?.data || patientRes;
        patientId = patientData?.id;

        if (!patientId) {
          throw new Error("Patient creation failed — no ID returned.");
        }
      }

      // Step 2: create emergency visit
      const payload = {
        patient_id: patientId,
        provider_id: provider.raw.id,
        payment_status: paymentStatus.value,
      };

      const res = await createEmergencyVisit.mutateAsync(payload);
      const visitData = res?.data?.data || res?.data || res;
      const visitId = visitData?.id;

      if (onSuccess) onSuccess();

      onClose();

      if (visitId) {
        navigate(`/visits/${visitId}`);
      }
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to create emergency visit. Please try again.";
      setSubmitError(msg);
    }
  };

  const handleClose = () => {
    if (isPending) return;
    onClose();
  };

  const handleModeChange = (mode) => {
    if (isPending) return;
    setPatientMode(mode);
    setErrors({});
    setSubmitError(null);
  };

  // ==================== RENDER ====================
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={isPending ? undefined : handleClose}
      />

      <div className="relative z-10 flex max-h-[95vh] w-full max-w-md flex-col overflow-hidden rounded-xl border border-ink-200 bg-surface shadow-xl">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-danger-200 bg-danger-50/60 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-danger-100 text-danger-600">
              <FiAlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-jakarta text-base font-bold text-ink-900">
                Emergency Booking
              </h2>
              <p className="text-[11px] text-ink-500">
                Direct visit — no slot required
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isPending}
            className="cursor-pointer rounded-lg p-1 text-ink-500 hover:bg-ink-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>

        {/* BODY */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {/* PATIENT MODE TOGGLE */}
            {patientModes.length > 1 && (
              <div className="grid grid-cols-2 gap-2">
                {patientModes.map((mode) => {
                  const Icon = mode.icon;
                  const isActive = patientMode === mode.value;
                  return (
                    <button
                      key={mode.value}
                      type="button"
                      onClick={() => handleModeChange(mode.value)}
                      disabled={isPending}
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        isActive
                          ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500"
                          : "border-ink-200 bg-surface hover:border-ink-300 hover:bg-ink-50"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? "text-brand-600" : "text-ink-400"
                        }`}
                      />
                      <span
                        className={`text-xs font-semibold ${
                          isActive ? "text-brand-800" : "text-ink-700"
                        }`}
                      >
                        {mode.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* PATIENT FIELDS */}
            {isExistingMode ? (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-form-label">
                  <FiUser className="h-3 w-3 text-ink-400" />
                  Patient <span className="text-form-required">*</span>
                </label>
                <FilterSelect
                  name="emergency_patient"
                  options={patientOptions}
                  value={selectedPatient}
                  onChange={(opt) => {
                    setSelectedPatient(opt);
                    if (errors.patient)
                      setErrors((p) => ({ ...p, patient: "" }));
                  }}
                  placeholder="Search patient by name or mobile..."
                  isDisabled={isPending}
                />
                {errors.patient && (
                  <p className="mt-1 text-xs text-form-error">
                    {errors.patient}
                  </p>
                )}
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-form-label">
                    <FiUser className="h-3 w-3 text-ink-400" />
                    Patient Name <span className="text-form-required">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((p) => ({ ...p, name: "" }));
                    }}
                    placeholder="Enter patient name"
                    maxLength={150}
                    disabled={isPending}
                    className="h-10 w-full rounded-lg border border-ink-200 bg-surface px-3 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 hover:border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-form-error">
                      {errors.name}
                    </p>
                  )}
                </div>

                <PhoneInputField
                  name="mobile"
                  label="Mobile Number"
                  placeholder="Enter phone number"
                  defaultCountry="IN"
                  required
                  isFormik={false}
                  value={mobile}
                  onChange={(val) => {
                    setMobile(val || "");
                    if (errors.mobile) setErrors((p) => ({ ...p, mobile: "" }));
                  }}
                />
                {errors.mobile && (
                  <p className="-mt-3 text-xs text-form-error">
                    {errors.mobile}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-form-label">
                      Age <span className="text-form-required">*</span>
                    </label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => {
                        setAge(e.target.value);
                        if (errors.age) setErrors((p) => ({ ...p, age: "" }));
                      }}
                      placeholder="Age"
                      disabled={isPending}
                      className="h-10 w-full rounded-lg border border-ink-200 bg-surface px-3 text-sm text-ink-800 outline-none transition placeholder:text-ink-400 hover:border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    {errors.age && (
                      <p className="mt-1 text-xs text-form-error">
                        {errors.age}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-form-label">
                      Sex <span className="text-form-required">*</span>
                    </label>
                    <select
                      value={sex?.value || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        const opt = SEX_OPTIONS.find((o) => o.value === val);
                        setSex(opt || null);
                        if (errors.sex) setErrors((p) => ({ ...p, sex: "" }));
                      }}
                      disabled={isPending}
                      className="h-10 w-full cursor-pointer rounded-lg border border-ink-200 bg-surface px-3 text-sm text-ink-800 outline-none transition hover:border-ink-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="">Select</option>
                      {SEX_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    {errors.sex && (
                      <p className="mt-1 text-xs text-form-error">
                        {errors.sex}
                      </p>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* PROVIDER */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-form-label">
                <FiActivity className="h-3 w-3 text-ink-400" />
                Provider <span className="text-form-required">*</span>
              </label>
              <FilterSelect
                name="emergency_provider"
                options={providerOptions}
                value={provider}
                onChange={(opt) => {
                  setProvider(opt);
                  if (errors.provider)
                    setErrors((p) => ({ ...p, provider: "" }));
                }}
                placeholder="Select provider..."
                isDisabled={isPending}
              />
              {errors.provider && (
                <p className="mt-1 text-xs text-form-error">
                  {errors.provider}
                </p>
              )}
              {providerOptions.length === 0 && (
                <p className="mt-1 text-[11px] text-ink-500">
                  No providers available. Set up availability first.
                </p>
              )}
            </div>

            {/* PAYMENT STATUS */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-form-label">
                <FiCreditCard className="h-3 w-3 text-ink-400" />
                Payment Status <span className="text-form-required">*</span>
              </label>
              <FilterSelect
                name="emergency_payment"
                options={PAYMENT_OPTIONS}
                value={paymentStatus}
                onChange={(opt) => setPaymentStatus(opt || DEFAULT_PAYMENT)}
                placeholder="Select payment status..."
                isDisabled={isPending}
              />
              {errors.paymentStatus && (
                <p className="mt-1 text-xs text-form-error">
                  {errors.paymentStatus}
                </p>
              )}
            </div>

            {/* ERROR */}
            {submitError && (
              <div className="flex items-start gap-2 rounded-lg border border-danger-200 bg-danger-50/60 px-3 py-2.5">
                <FiAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger-600" />
                <p className="text-[11px] text-danger-800">{submitError}</p>
              </div>
            )}
          </div>

          {/* FOOTER */}
          <div className="flex justify-end gap-3 border-t border-ink-100 px-5 py-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isPending}
              className="cursor-pointer rounded-lg border border-ink-200 px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || !isFormComplete}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-danger-600 px-5 py-2 text-sm font-semibold text-surface hover:bg-danger-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-surface/40 border-t-surface" />
                  Creating...
                </>
              ) : (
                <>
                  <FiCheck className="h-3.5 w-3.5" />
                  Create Emergency Visit
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmergencyBookingModal;
