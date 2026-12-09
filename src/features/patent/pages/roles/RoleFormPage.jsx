// src/features/patent/pages/roles/RoleFormPage.jsx

import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Formik, Form, useFormikContext } from "formik";
import * as Yup from "yup";
import { FiArrowLeft, FiShield, FiLock } from "react-icons/fi";
import {
  useRole,
  useCreateRole,
  useUpdateRole,
  useAvailablePermissions,
  useRolePermissions,
  useUpdateRolePermissions,
} from "../../queries/roles";
import {
  TextInput,
  TextareaField,
  FormButton,
  ToggleSwitch,
} from "../../common/form";
import Loader from "../../common/Loader";
import { usePermission } from "../../hooks/usePermission";

// ==================== HELPERS ====================

const humanize = (key = "") =>
  key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

// Sort: view first, then manage, then others
const sortPermissions = (perms = []) => {
  const rank = (p) => {
    const name = (p.name || "").split(".").pop();
    if (name === "view") return 0;
    if (name === "manage") return 1;
    return 2;
  };
  return [...perms].sort((a, b) => {
    const diff = rank(a) - rank(b);
    if (diff !== 0) return diff;
    return (a.label || a.name || "").localeCompare(b.label || b.name || "");
  });
};

/**
 * Default permission names granted when creating a NEW role.
 * Rule: every new role gets `notifications.view` by default.
 */
const DEFAULT_PERMISSION_NAMES = ["notifications.view"];

// ==================== INNER FORM (fields) ====================

const RoleFields = ({ isSystem }) => {
  const { values } = useFormikContext();

  return (
    <>
      <TextInput
        label="Role Name"
        name="name"
        placeholder="e.g. receptionist"
        maxLength={150}
        required
        isDisabled={isSystem}
      />

      <TextInput
        label="Display Label"
        name="label"
        placeholder="e.g. Receptionist"
        maxLength={150}
      />

      <TextareaField
        label="Description"
        name="description"
        rows={3}
        placeholder="Short description..."
        maxLength={500}
      />

      <div className="mb-4 space-y-3">
        <ToggleSwitch
          name="status"
          label="Status"
          isDisabled={isSystem}
          description={
            isSystem
              ? "System role — cannot be disabled"
              : values.status
                ? "Active"
                : "Inactive"
          }
        />

        <ToggleSwitch
          name="is_provider"
          label="Provider Role"
          description="Enable if this role provides appointment/slot availability"
        />
      </div>
    </>
  );
};

// ==================== PERMISSION PICKER ====================

const PermissionPicker = ({
  grouped,
  selectedIds,
  setSelectedIds,
  canManage,
  loading,
}) => {
  const getViewPermissionId = (module) => {
    const perms = grouped[module] || [];
    return perms.find((p) => (p.name || "").endsWith(".view"))?.id;
  };

  const getManagePermission = (module) => {
    const perms = grouped[module] || [];
    return perms.find((p) => (p.name || "").endsWith(".manage"));
  };

  const togglePermission = (perm, module) => {
    if (!canManage) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const isView = (perm.name || "").endsWith(".view");
      const isManage = (perm.name || "").endsWith(".manage");

      if (next.has(perm.id)) {
        // UNCHECKING
        next.delete(perm.id);
        if (isView) {
          const managePerm = getManagePermission(module);
          if (managePerm) next.delete(managePerm.id);
        }
        // unchecking manage keeps view
      } else {
        // CHECKING
        next.add(perm.id);
        if (isManage) {
          const viewId = getViewPermissionId(module);
          if (viewId) next.add(viewId);
        }
      }
      return next;
    });
  };

  const toggleModule = (module, permList, checkAll) => {
    if (!canManage) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checkAll) permList.forEach((p) => next.add(p.id));
      else permList.forEach((p) => next.delete(p.id));
      return next;
    });
  };

  if (loading) {
    return (
      <div className="px-5 py-10">
        <Loader text="Loading permissions..." />
      </div>
    );
  }

  if (!Object.keys(grouped).length) {
    return (
      <div className="px-5 py-10 text-center">
        <p className="text-sm text-ink-500">
          No permissions available in the system.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-ink-100">
      {Object.entries(grouped).map(([module, rawPerms]) => {
        const perms = sortPermissions(rawPerms);
        const allSelected = perms.every((p) => selectedIds.has(p.id));
        return (
          <div key={module} className="px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-ink-900">
                  {humanize(module)}
                </p>
                <span className="inline-flex items-center rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-medium text-ink-600">
                  {perms.filter((p) => selectedIds.has(p.id)).length}/
                  {perms.length}
                </span>
              </div>
              {canManage && (
                <button
                  type="button"
                  onClick={() => toggleModule(module, perms, !allSelected)}
                  className="cursor-pointer text-xs font-medium text-brand-700 hover:text-brand-800"
                >
                  {allSelected ? "Clear all" : "Select all"}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {perms.map((perm) => {
                const checked = selectedIds.has(perm.id);
                return (
                  <label
                    key={perm.id}
                    className={`flex items-start gap-2.5 rounded-lg border p-2.5 transition ${
                      canManage ? "cursor-pointer" : "cursor-default"
                    } ${
                      checked
                        ? "border-brand-300 bg-brand-50/40"
                        : "border-ink-200 hover:border-ink-300 hover:bg-ink-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!canManage}
                      onChange={() => togglePermission(perm, module)}
                      className="mt-0.5 h-4 w-4 cursor-pointer accent-form-check-accent disabled:cursor-not-allowed disabled:opacity-60"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-ink-800">
                        {perm.label || perm.name}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-ink-500">
                        {perm.name}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ==================== MAIN PAGE ====================

const RoleFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { can } = usePermission();

  const isEdit = !!id;
  const canView = can("roles", "view");
  const canManage = can("roles", "manage");

  // Data queries
  const { data: role, isLoading: roleLoading } = useRole(id, {
    enabled: isEdit && canView,
  });
  const { data: catalogue, isLoading: catalogueLoading } =
    useAvailablePermissions({ enabled: canView });
  const { data: assigned, isLoading: assignedLoading } = useRolePermissions(
    id,
    { enabled: isEdit && canView },
  );

  const createMutation = useCreateRole();
  const updateMutation = useUpdateRole();
  const updatePermissions = useUpdateRolePermissions();

  const [selectedIds, setSelectedIds] = useState(new Set());
  const [permissionsInitialized, setPermissionsInitialized] = useState(false);

  const grouped = catalogue?.grouped || {};

  // ---- Initialize selected permissions ----
  useEffect(() => {
    if (!catalogue) return;

    if (isEdit) {
      // Edit: load assigned permissions once
      if (permissionsInitialized) return;
      if (!assigned?.permissionIds) return;
      setSelectedIds(new Set(assigned.permissionIds));
      setPermissionsInitialized(true);
      return;
    }

    // Create: pre-select default permissions (e.g. notifications.view)
    if (permissionsInitialized) return;
    const defaults = new Set();
    const allPerms = catalogue?.list || [];
    for (const perm of allPerms) {
      if (DEFAULT_PERMISSION_NAMES.includes(perm.name)) {
        defaults.add(perm.id);
      }
    }
    setSelectedIds(defaults);
    setPermissionsInitialized(true);
  }, [catalogue, assigned, isEdit, permissionsInitialized]);

  const isSystem = role?.is_system === true;
  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    updatePermissions.isPending;

  // ---- Access guard ----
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
          You do not have permission to manage roles.
        </p>
        <button
          onClick={() => navigate("/roles")}
          className="mt-4 cursor-pointer rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-surface hover:bg-brand-700"
        >
          Back to Roles
        </button>
      </div>
    );
  }

  if (!canManage) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-warn-50 text-warn-600">
          <FiLock className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-ink-900">
          Read-only Access
        </h2>
        <p className="mt-1 max-w-md text-sm text-ink-500">
          You can view roles but cannot create or edit them.
        </p>
        <button
          onClick={() => navigate("/roles")}
          className="mt-4 cursor-pointer rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-surface hover:bg-brand-700"
        >
          Back to Roles
        </button>
      </div>
    );
  }

  if (isEdit && roleLoading) {
    return <Loader text="Loading role..." />;
  }

  if (isEdit && !role) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/roles")}
            className="cursor-pointer rounded-lg border border-ink-200 bg-surface p-2 text-ink-600 hover:bg-ink-50"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-bold text-ink-900">Role Not Found</h1>
        </div>
      </div>
    );
  }

  // ---- Initial values (sort_order removed) ----
  const initialValues = {
    name: role?.name || "",
    label: role?.label || "",
    description: role?.description || "",
    status: role?.status ?? true,
    is_provider: role?.is_provider ?? false,
  };

  const validationSchema = Yup.object({
    name: Yup.string()
      .trim()
      .required("Role name is required")
      .max(150, "Max 150 characters"),
    label: Yup.string().trim().max(150, "Max 150 characters"),
    description: Yup.string().nullable(),
    status: Yup.boolean(),
    is_provider: Yup.boolean(),
  });

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      // sort_order intentionally omitted
      const payload = {
        label: values.label?.trim() || values.name.trim(),
        description: values.description?.trim() || null,
        is_provider: values.is_provider,
      };

      if (!isSystem) {
        payload.name = values.name.trim();
        payload.status = values.status;
      }

      // 1. Create or update the role
      const savedRole = isEdit
        ? await updateMutation.mutateAsync({ id, payload })
        : await createMutation.mutateAsync(payload);

      // 2. Persist permissions
      const roleId = isEdit ? id : (savedRole?.id ?? savedRole?.data?.id);
      if (roleId) {
        await updatePermissions.mutateAsync({
          roleId,
          permissionIds: Array.from(selectedIds),
        });
      }

      navigate("/roles");
    } catch {
      // errors surfaced by mutation hooks (toasts)
    } finally {
      setSubmitting(false);
    }
  };

  const totalSelected = selectedIds.size;
  const totalAvailable = catalogue?.list?.length || 0;

  return (
    <div className="space-y-5 pb-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/roles")}
          className="cursor-pointer rounded-lg border border-ink-200 bg-surface p-2 text-ink-600 transition-colors hover:bg-ink-50"
        >
          <FiArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-ink-900">
            {isEdit ? "Edit Role" : "Add Role"}
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            {isEdit
              ? "Update role details and permissions"
              : "Create a new role and assign permissions"}
          </p>
        </div>
        {isSystem && (
          <span className="inline-flex items-center gap-1 rounded-full bg-warn-100 px-3 py-1 text-xs font-medium text-warn-900">
            <FiShield className="h-3.5 w-3.5" />
            System Role — name &amp; status locked
          </span>
        )}
      </div>

      <Formik
        key={role?.id || "new"}
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        enableReinitialize
      >
        {({ isSubmitting }) => (
          <Form className="space-y-5">
            {/* Role info card */}
            <div className="overflow-hidden rounded-xl border border-ink-100 bg-surface">
              <div className="border-b border-ink-100 bg-ink-50/40 px-5 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-600">
                  Role Information
                </p>
              </div>
              <div className="px-5 py-5">
                <RoleFields isSystem={isSystem} />
              </div>
            </div>

            {/* Permissions card */}
            <div className="overflow-hidden rounded-xl border border-ink-100 bg-surface">
              <div className="flex flex-col gap-2 border-b border-ink-100 bg-ink-50/40 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-600">
                    Permissions
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-500">
                    {totalSelected} of {totalAvailable} selected
                    {!isEdit &&
                      " • Default: notifications.view is pre-selected"}
                  </p>
                </div>
              </div>

              <PermissionPicker
                grouped={grouped}
                selectedIds={selectedIds}
                setSelectedIds={setSelectedIds}
                canManage={canManage}
                loading={catalogueLoading || (isEdit && assignedLoading)}
              />
            </div>

            {/* Sticky actions */}
            <div className="sticky bottom-0 z-20 border-t border-ink-100 bg-surface/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/roles")}
                  disabled={isPending || isSubmitting}
                  className="cursor-pointer rounded-lg border border-ink-200 px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <div className="w-40">
                  <FormButton
                    type="submit"
                    text={
                      isPending || isSubmitting
                        ? isEdit
                          ? "Updating..."
                          : "Creating..."
                        : isEdit
                          ? "Update Role"
                          : "Create Role"
                    }
                    disabled={isPending || isSubmitting}
                  />
                </div>
              </div>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default RoleFormPage;
