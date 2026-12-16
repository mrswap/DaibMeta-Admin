// src/features/patent/pages/dashboard/DashboardPage.jsx

import { useState, useMemo, memo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiUsers,
  FiCalendar,
  FiActivity,
  FiDollarSign,
  FiShoppingBag,
  FiRefreshCw,
  FiLock,
  FiArrowRight,
  FiTrendingUp,
} from "react-icons/fi";
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { useDashboardReport, PERIOD_OPTIONS } from "../../queries/reports";
import { FilterSelect, DatePicker } from "../../common/form";
import { usePermission } from "../../hooks/usePermission";
import Loader from "../../common/Loader";

// ==================== HELPERS ====================
const COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed"];

const num = (v) => Number(v) || 0;

const formatCurrency = (v) => {
  const n = Number(v);
  if (isNaN(n)) return "₹0";
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
};

const pretty = (s) =>
  String(s ?? "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const formatDate = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const toList = (arr, labelKey, valueKey) =>
  Array.isArray(arr)
    ? arr.map((r) => ({ name: pretty(r[labelKey]), value: num(r[valueKey]) }))
    : [];

const toTrend = (arr, labelKey, valueKey) =>
  Array.isArray(arr)
    ? arr.map((r) => ({
        label: formatDate(r[labelKey]),
        value: num(r[valueKey]),
      }))
    : [];

// ==================== MINI COMPONENTS ====================
const StatCard = memo(
  ({ label, value, icon: Icon, tone = "brand", currency }) => {
    const tones = {
      brand: "bg-brand-50 text-brand-700",
      accent: "bg-accent-50 text-accent-800",
      warn: "bg-warn-100 text-warn-900",
      danger: "bg-danger-50 text-danger-700",
      ink: "bg-ink-100 text-ink-700",
    };
    return (
      <div className="rounded-xl border border-ink-100 bg-surface p-3 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[10px] font-medium uppercase tracking-wide text-ink-500 sm:text-[11px]">
            {label}
          </p>
          <div
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-8 sm:w-8 ${
              tones[tone] || tones.brand
            }`}
          >
            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        </div>
        <p className="mt-2 text-xl font-bold leading-none text-ink-900 sm:text-2xl">
          {currency
            ? formatCurrency(value)
            : num(value).toLocaleString("en-IN")}
        </p>
      </div>
    );
  },
);

const MiniDonut = memo(({ data, color }) => {
  const filtered = data.filter((d) => d.value > 0);
  if (filtered.length === 0)
    return (
      <div className="flex h-24 items-center justify-center text-[11px] text-ink-400">
        No data
      </div>
    );
  return (
    <div className="flex items-center gap-3">
      <div className="h-20 w-20 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={filtered}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={22}
              outerRadius={36}
              paddingAngle={2}
              isAnimationActive={false}
            >
              {filtered.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length] || color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        {filtered.slice(0, 3).map((d, i) => (
          <div key={i} className="flex items-center gap-1.5 text-[11px]">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: COLORS[i % COLORS.length] || color }}
            />
            <span className="truncate text-ink-600">{d.name}</span>
            <span className="ml-auto shrink-0 font-semibold text-ink-900">
              {d.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
});

const MiniTrend = memo(({ data, color }) => {
  if (data.length === 0)
    return (
      <div className="flex h-24 items-center justify-center text-[11px] text-ink-400">
        No data
      </div>
    );
  return (
    <div className="h-24 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 5, right: 5, bottom: 0, left: -20 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#f1f3f5"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 9, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 9, fill: "#9ca3af" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              fontSize: 11,
              borderRadius: 6,
              border: "1px solid #e5e7eb",
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={{ r: 2.5, fill: color }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

// ==================== SECTION CARD ====================
const SectionCard = memo(
  ({ title, icon: Icon, tone = "brand", stats, children, onViewAll }) => {
    const tones = {
      brand: "bg-brand-50 text-brand-600",
      accent: "bg-accent-50 text-accent-600",
      warn: "bg-warn-100 text-warn-700",
      ink: "bg-ink-100 text-ink-700",
    };
    return (
      <div className="overflow-hidden rounded-xl border border-ink-100 bg-surface">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-ink-100 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                tones[tone] || tones.brand
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
            </div>
            <h2 className="truncate text-sm font-semibold text-ink-900">
              {title}
            </h2>
          </div>
          {onViewAll && (
            <button
              onClick={onViewAll}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-brand-600 transition-colors hover:bg-brand-50"
            >
              View Report
              <FiArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Stats */}
        {stats && stats.length > 0 && (
          <div className="grid grid-cols-2 gap-2 p-3">
            {stats.map((s, i) => (
              <div key={i} className="rounded-lg bg-ink-50/50 px-2.5 py-2">
                <p className="truncate text-[10px] font-medium uppercase tracking-wide text-ink-500">
                  {s.label}
                </p>
                <p className="mt-0.5 text-base font-bold leading-none text-ink-900">
                  {s.currency
                    ? formatCurrency(s.value)
                    : num(s.value).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Charts */}
        {children && (
          <div className="grid grid-cols-1 gap-2 border-t border-ink-50 p-3 sm:grid-cols-2">
            {children}
          </div>
        )}
      </div>
    );
  },
);

const MiniPanel = ({ title, children }) => (
  <div className="rounded-lg bg-ink-50/40 p-2.5">
    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-ink-500">
      {title}
    </p>
    {children}
  </div>
);

// ==================== DASHBOARD ====================
const DashboardPage = () => {
  const navigate = useNavigate();
  const { can, isLoading: permLoading } = usePermission();
  const canView = can("dashboard", "view");

  const [period, setPeriod] = useState(
    PERIOD_OPTIONS.find((p) => p.value === "this_month"),
  );
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const isCustom = period?.value === "custom";
  const ready = canView && (!isCustom || (fromDate && toDate));

  const params = useMemo(() => {
    const p = { period: period?.value || "this_month" };
    if (isCustom) {
      if (fromDate) p.from_date = fromDate;
      if (toDate) p.to_date = toDate;
    }
    return p;
  }, [period, isCustom, fromDate, toDate]);

  const {
    data: raw,
    isLoading,
    isFetching,
    refetch,
  } = useDashboardReport(params, {
    enabled: !!ready,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const data = raw?.data?.patients ? raw.data : raw;

  const d = useMemo(() => {
    const pS = data?.patients?.summary || {};
    const pC = data?.patients?.charts || {};
    const aS = data?.appointments?.summary || {};
    const aC = data?.appointments?.charts || {};
    const vS = data?.visits?.summary || {};
    const vC = data?.visits?.charts || {};
    const fS = data?.financial?.summary || {};
    const fC = data?.financial?.charts || {};
    const sS = data?.store?.summary || {};
    const sC = data?.store?.charts || {};

    return {
      filters: data?.filters || {},
      pS,
      aS,
      vS,
      fS,
      sS,
      gender: toList(pC.gender_distribution, "label", "value"),
      regTrend: toTrend(pC.registration_trend, "period", "total"),
      apptStatus: toList(aS.status_breakdown, "status", "total"),
      apptTrend: toTrend(aC.appointment_trend, "date", "total"),
      visitStatus: toList(vS.status_breakdown, "status", "total"),
      visitTrend: toTrend(vC.visit_trend, "date", "total"),
      payTrend: toTrend(fC.payment_trend, "date", "total_amount"),
      payStatus: toList(
        fS.payment_status_breakdown,
        "payment_status",
        "total_records",
      ),
      storeStatus: toList(sS.status_breakdown, "status", "total"),
      bookTrend: toTrend(sC.booking_trend, "date", "total_bookings"),
    };
  }, [data]);

  // ==================== NAVIGATE + SCROLL TOP ====================
  const goToReport = (path) => {
    navigate(path);
    // Scroll to top after navigation
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  // ==================== GUARD ====================
  if (permLoading && !canView) return <Loader text="Checking permissions..." />;
  if (!canView) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-danger-50 text-danger-500">
          <FiLock className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-ink-900">
          Access denied
        </h2>
        <p className="mt-1 max-w-md text-sm text-ink-500">
          You do not have permission to view the dashboard.
        </p>
      </div>
    );
  }

  // ==================== RENDER ====================
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-jakarta text-xl font-bold text-ink-900 sm:text-2xl">
            Dashboard
          </h1>
          <p className="mt-0.5 text-xs text-ink-500 sm:text-sm">
            {d.filters.from_date
              ? `${formatDate(d.filters.from_date)} – ${formatDate(d.filters.to_date)}`
              : "Clinic overview"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-36 sm:w-40">
            <FilterSelect
              value={period}
              onChange={setPeriod}
              options={PERIOD_OPTIONS}
              placeholder="This Month"
              isClearable={false}
            />
          </div>

          {isCustom && (
            <>
              <div className="w-36 sm:w-40">
                <DatePicker
                  name="from_date"
                  isFormik={false}
                  value={fromDate}
                  onChange={(v) => setFromDate(v || "")}
                  placeholder="From"
                  max={toDate || ""}
                />
              </div>
              <div className="w-36 sm:w-40">
                <DatePicker
                  name="to_date"
                  isFormik={false}
                  value={toDate}
                  onChange={(v) => setToDate(v || "")}
                  placeholder="To"
                  min={fromDate || ""}
                />
              </div>
            </>
          )}

          <button
            onClick={() => refetch()}
            title="Refresh"
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-ink-200 bg-surface px-3 text-sm font-medium text-ink-700 hover:bg-ink-50"
          >
            <FiRefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {isLoading ? (
        <Loader text="Loading dashboard..." />
      ) : (
        <>
          {/* ========== TOP STATS ROW ========== */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
            <StatCard
              label="Total Patients"
              value={d.pS.total_patients}
              icon={FiUsers}
              tone="brand"
            />
            <StatCard
              label="Appointments"
              value={d.aS.total_appointments}
              icon={FiCalendar}
              tone="accent"
            />
            <StatCard
              label="Visits"
              value={d.vS.total_visits}
              icon={FiActivity}
              tone="warn"
            />
            <StatCard
              label="Revenue"
              value={d.fS.total_amount}
              icon={FiDollarSign}
              tone="brand"
              currency
            />
            <StatCard
              label="Store Orders"
              value={d.sS.total_bookings}
              icon={FiShoppingBag}
              tone="ink"
            />
          </div>

          {/* ========== SECTION CARDS GRID ========== */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {/* PATIENTS */}
            <SectionCard
              title="Patients"
              icon={FiUsers}
              tone="brand"
              onViewAll={() => goToReport("/reports/patients")}
              stats={[
                { label: "Total", value: d.pS.total_patients },
                { label: "New Today", value: d.pS.registered_today },
                { label: "Active", value: d.pS.active_patients },
                { label: "Family", value: d.pS.family_members },
              ]}
            >
              <MiniPanel title="Gender">
                <MiniDonut data={d.gender} color="#2563eb" />
              </MiniPanel>
              <MiniPanel title="Registrations">
                <MiniTrend data={d.regTrend} color="#2563eb" />
              </MiniPanel>
            </SectionCard>

            {/* APPOINTMENTS */}
            <SectionCard
              title="Appointments"
              icon={FiCalendar}
              tone="accent"
              onViewAll={() => goToReport("/reports/appointments")}
              stats={[
                { label: "Total", value: d.aS.total_appointments },
                { label: "Walk-in", value: d.aS.walk_in_appointments },
                { label: "Free Slot", value: d.aS.free_slot_appointments },
                {
                  label: "Unique Patients",
                  value: d.aS.unique_registered_patients,
                },
              ]}
            >
              <MiniPanel title="Status">
                <MiniDonut data={d.apptStatus} color="#16a34a" />
              </MiniPanel>
              <MiniPanel title="Trend">
                <MiniTrend data={d.apptTrend} color="#16a34a" />
              </MiniPanel>
            </SectionCard>

            {/* VISITS */}
            <SectionCard
              title="Visits"
              icon={FiActivity}
              tone="warn"
              onViewAll={() => goToReport("/reports/visits")}
              stats={[
                { label: "Total", value: d.vS.total_visits },
                { label: "Completed", value: d.vS.completed_visits },
                { label: "Unique Patients", value: d.vS.unique_patients },
                { label: "Follow-ups", value: d.vS.visits_with_follow_up },
              ]}
            >
              <MiniPanel title="Status">
                <MiniDonut data={d.visitStatus} color="#f59e0b" />
              </MiniPanel>
              <MiniPanel title="Trend">
                <MiniTrend data={d.visitTrend} color="#f59e0b" />
              </MiniPanel>
            </SectionCard>

            {/* FINANCIAL */}
            <SectionCard
              title="Financial"
              icon={FiDollarSign}
              tone="brand"
              onViewAll={() => goToReport("/reports/financial")}
              stats={[
                { label: "Revenue", value: d.fS.total_amount, currency: true },
                { label: "Records", value: d.fS.total_payment_records },
                { label: "Tax", value: d.fS.total_tax, currency: true },
                { label: "Balance", value: d.fS.total_balance, currency: true },
              ]}
            >
              <MiniPanel title="Payment Status">
                <MiniDonut data={d.payStatus} color="#2563eb" />
              </MiniPanel>
              <MiniPanel title="Payment Trend">
                <MiniTrend data={d.payTrend} color="#2563eb" />
              </MiniPanel>
            </SectionCard>

            {/* STORE */}
            <SectionCard
              title="Store"
              icon={FiShoppingBag}
              tone="ink"
              onViewAll={() => goToReport("/reports/store")}
              stats={[
                { label: "Orders", value: d.sS.total_bookings },
                {
                  label: "Order Value",
                  value: d.sS.total_order_value,
                  currency: true,
                },
                { label: "Qty Sold", value: d.sS.total_quantity_sold },
                { label: "Products", value: d.sS.unique_products_sold },
              ]}
            >
              <MiniPanel title="Status">
                <MiniDonut data={d.storeStatus} color="#7c3aed" />
              </MiniPanel>
              <MiniPanel title="Bookings">
                <MiniTrend data={d.bookTrend} color="#7c3aed" />
              </MiniPanel>
            </SectionCard>
          </div>

          {/* ========== QUICK INSIGHT ROW ========== */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-[11px] text-ink-400">
            <FiTrendingUp className="h-3 w-3" />
            <span>
              For detailed breakdowns and filters, open individual report pages.
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
