// import React, { useState } from "react";
// import { Outlet } from "react-router-dom";
// import AdminNavbar from "../components/AdminNavbar";
// import AdminSidebar from "../components/AdminSidebar";

// const AdminLayout = () => {
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   return (
//     <div className="min-h-screen bg-app font-inter text-ink-800">
//       <div className="flex">
//         <AdminSidebar
//           sidebarOpen={sidebarOpen}
//           setSidebarOpen={setSidebarOpen}
//         />

//         <div className="flex min-w-0 flex-1 flex-col">
//           <AdminNavbar setSidebarOpen={setSidebarOpen} />
//           <main className="flex-1 p-4 sm:p-6">
//             <Outlet />
//           </main>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdminLayout;

// src/features/patent/layout/AdminLayout.jsx

import { useState, useEffect, useMemo } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import AdminNavbar from "../components/AdminNavbar";
import AdminSidebar from "../components/AdminSidebar";
import { usePermission } from "../hooks/usePermission";

const ROUTE_PERMISSION_MAP = [
  { prefix: "/dashboard", resource: "dashboard" },
  { prefix: "/reports", resource: "dashboard" },
  { prefix: "/patients", resource: "patients" },
  { prefix: "/app-users", resource: "patients" },
  { prefix: "/appointments", resource: "appointment" },
  { prefix: "/booking-calendar", resource: "appointment" },
  { prefix: "/exception-management", resource: "appointment" },
  { prefix: "/visits", resource: "visits" },
  { prefix: "/provider-availabilities", resource: "availability" },
  { prefix: "/health-quiz", resource: "health_quiz" },
  { prefix: "/contact-messages", resource: "contact_messages" },
  { prefix: "/service-manager", resource: "services" },
  { prefix: "/health-packages", resource: "services" },
  { prefix: "/health-tips", resource: "health_tips" },
  { prefix: "/notifications", resource: "notifications" },
  { prefix: "/store", resource: "store" },
  { prefix: "/staff", resource: "staff" },
  { prefix: "/roles", resource: "roles" },
  { prefix: "/specializations", resource: "specializations" },
  { prefix: "/appointment-types", resource: "appointment_types" },
  { prefix: "/settings", resource: "settings" },
  { prefix: "/cms", resource: "cms" },
];

const PRIORITY_ROUTES = [
  ["dashboard", "view", "/dashboard"],
  ["appointment", "view", "/appointments"],
  ["patients", "view", "/patients"],
  ["visits", "view", "/visits"],
  ["availability", "view", "/provider-availabilities"],
  ["staff", "view", "/staff"],
  ["roles", "view", "/roles"],
  ["specializations", "view", "/specializations"],
  ["appointment_types", "view", "/appointment-types"],
  ["notifications", "view", "/notifications"],
  ["contact_messages", "view", "/contact-messages"],
  ["health_quiz", "view", "/health-quiz/questions"],
  ["services", "view", "/service-manager"],
  ["health_tips", "view", "/health-tips"],
  ["store", "view", "/store/products"],
  ["cms", "view", "/cms/banners"],
  ["settings", "view", "/settings"],
];

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { can, isLoading, isSuperAdmin } = usePermission();

  const firstAllowedRoute = useMemo(() => {
    if (isSuperAdmin) return "/dashboard";
    for (const [resource, action, path] of PRIORITY_ROUTES) {
      if (can(resource, action)) return path;
    }
    return "/profile";
  }, [can, isSuperAdmin]);

  useEffect(() => {
    if (isLoading || isSuperAdmin) return;

    if (
      location.pathname === "/profile" ||
      location.pathname === "/theme-preview"
    ) {
      return;
    }

    const match = ROUTE_PERMISSION_MAP.find((r) =>
      location.pathname.startsWith(r.prefix),
    );

    if (!match) return;

    const allowed = can(match.resource, "view");

    if (!allowed && firstAllowedRoute !== location.pathname) {
      navigate(firstAllowedRoute, { replace: true });
    }
  }, [
    location.pathname,
    isLoading,
    isSuperAdmin,
    can,
    navigate,
    firstAllowedRoute,
  ]);

  return (
    <div className="min-h-screen bg-app font-inter text-ink-800">
      <div className="flex">
        <AdminSidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminNavbar setSidebarOpen={setSidebarOpen} />
          <main className="flex-1 p-4 sm:p-6">
            {isLoading ? (
              <div className="flex min-h-[60vh] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-ink-200 border-t-brand-600" />
                  <p className="mt-3 text-sm text-ink-500">
                    Loading permissions...
                  </p>
                </div>
              </div>
            ) : (
              <Outlet />
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
