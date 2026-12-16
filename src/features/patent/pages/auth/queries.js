// import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
// import { api } from "../../../../lib/axios";
// import { useAuthStore } from "../../../../stores/authStore";
// import { useToast } from "../../common/toast/ToastContext";

// // ============= HELPER =============
// const getErrorMessage = (err, fallback = "Something went wrong") => {
//     const data = err.response?.data;
//     if (data?.errors) {
//         const first = Object.values(data.errors)[0];
//         if (Array.isArray(first)) return first[0];
//     }
//     return data?.message || fallback;
// };

// // ============= LOGIN =============
// export const useLogin = () => {
//     const login = useAuthStore((s) => s.login);

//     return useMutation({
//         mutationFn: (credentials) =>
//             api.post("/admin/auth/login", credentials).then((r) => r.data),

//         onSuccess: (response) => {
//             // ✅ Pura data pass karo taaki is_provider bhi chala jaye
//             const payload = response.data;
//             const token = payload.token;

//             // admin object ke andar is_provider merge karke bhej rahe hain
//             login(
//                 { ...payload.admin, is_provider: payload.is_provider },
//                 token
//             );
//         },

//         onError: (error) => {
//             console.error("Login failed:", error.response?.data);
//         },
//     });
// };

// // ============= LOGOUT =============
// export const useLogout = () => {
//     const logout = useAuthStore((s) => s.logout);

//     return useMutation({
//         mutationFn: () => api.post("/admin/auth/logout").then((r) => r.data),
//         onSuccess: () => logout(),
//         onError: () => logout(),
//     });
// };

// // ============= CURRENT ADMIN (ME) =============
// export const useMe = () => {
//     const token = useAuthStore((s) => s.token);
//     const updateUser = useAuthStore((s) => s.updateUser);

//     return useQuery({
//         queryKey: ["admin", "me"],
//         queryFn: async () => {
//             const r = await api.get("/admin/auth/me");
//             const payload = r.data?.data || {};

//             const admin = payload.admin || null;
//             const permissions = Array.isArray(payload.permissions)
//                 ? payload.permissions
//                 : [];

//             const merged = admin
//                 ? {
//                     ...admin,
//                     permissions,
//                     role_id: payload.role_id ?? admin.role_id ?? null,
//                     role_name: payload.role_name ?? admin.role_name ?? null,
//                     // ✅ API se is_provider add karo
//                     is_provider: payload.is_provider === true,
//                 }
//                 : null;

//             if (merged) updateUser(merged);

//             return merged;
//         },
//         enabled: !!token,
//         retry: false,
//     });
// };

// // ============= UPDATE PROFILE =============
// export const useUpdateProfile = () => {
//     const updateUser = useAuthStore((s) => s.updateUser);
//     const qc = useQueryClient();
//     const toast = useToast();

//     return useMutation({
//         mutationFn: (payload) =>
//             api.put("/admin/auth/profile", payload).then((r) => r.data),

//         onSuccess: (response) => {
//             const admin =
//                 response?.data?.admin ||
//                 response?.data?.data?.admin ||
//                 response?.data ||
//                 null;

//             if (admin) {
//                 const existing = useAuthStore.getState().user || {};
//                 updateUser({
//                     ...existing,
//                     ...admin,
//                     permissions: admin.permissions || existing.permissions || [],
//                     // ✅ Purana is_provider bacha ke rakho
//                     is_provider: existing.is_provider === true,
//                 });
//             }

//             qc.invalidateQueries({ queryKey: ["admin", "me"] });

//             toast.success(response?.message || "Profile updated successfully");
//         },

//         onError: (err) => {
//             toast.error(getErrorMessage(err, "Failed to update profile"));
//         },
//     });
// }; 

// src/features/patent/pages/auth/queries.js

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../../lib/axios";
import { useAuthStore } from "../../../../stores/authStore";
import { useToast } from "../../common/toast/ToastContext";

// ============= HELPER =============
const getErrorMessage = (err, fallback = "Something went wrong") => {
    const data = err.response?.data;
    if (data?.errors) {
        const first = Object.values(data.errors)[0];
        if (Array.isArray(first)) return first[0];
    }
    return data?.message || fallback;
};

// ============= NORMALIZE ADMIN PAYLOAD =============
const normalizeAdminPayload = (payload = {}) => {
    const admin = payload.admin || null;
    if (!admin) return null;

    const permissions = Array.isArray(payload.permissions)
        ? payload.permissions
        : Array.isArray(admin.permissions)
            ? admin.permissions
            : [];

    return {
        ...admin,
        permissions,
        role_id: payload.role_id ?? admin.role_id ?? admin.role?.id ?? null,
        role_name:
            payload.role_name ?? admin.role_name ?? admin.role?.name ?? null,
        is_provider: payload.is_provider === true,
    };
};

// ============= SHALLOW EQUAL CHECK =============
// Store me same data dobara update karne se re-render loop hota hai.
// Ye check ensure karta hai ki sirf tab update ho jab data actually change hua ho.
const isSameUser = (a, b) => {
    if (!a || !b) return false;
    if (a.id !== b.id) return false;
    if (a.is_super_admin !== b.is_super_admin) return false;
    if (a.role_id !== b.role_id) return false;
    if (a.role_name !== b.role_name) return false;
    if (a.is_provider !== b.is_provider) return false;

    const pa = Array.isArray(a.permissions) ? a.permissions : [];
    const pb = Array.isArray(b.permissions) ? b.permissions : [];
    if (pa.length !== pb.length) return false;

    // Permission names ka set compare karo (order matter nahi karta)
    const namesA = new Set(pa.map((p) => p?.name));
    for (const p of pb) {
        if (!namesA.has(p?.name)) return false;
    }
    return true;
};

// ============= LOGIN =============
export const useLogin = () => {
    const login = useAuthStore((s) => s.login);

    return useMutation({
        mutationFn: (credentials) =>
            api.post("/admin/auth/login", credentials).then((r) => r.data),

        onSuccess: (response) => {
            const payload = response.data || response || {};
            const token = payload.token;

            const merged = normalizeAdminPayload(payload);

            login(merged, token);
        },

        onError: (error) => {
            console.error("Login failed:", error.response?.data);
        },
    });
};

// ============= LOGOUT =============
export const useLogout = () => {
    const logout = useAuthStore((s) => s.logout);

    return useMutation({
        mutationFn: () => api.post("/admin/auth/logout").then((r) => r.data),
        onSuccess: () => logout(),
        onError: () => logout(),
    });
};

// ============= CURRENT ADMIN (ME) =============
export const useMe = () => {
    const token = useAuthStore((s) => s.token);
    const updateUser = useAuthStore((s) => s.updateUser);

    return useQuery({
        queryKey: ["admin", "me"],
        queryFn: async () => {
            const r = await api.get("/admin/auth/me");
            const payload = r.data?.data || {};

            const merged = normalizeAdminPayload(payload);

            if (merged) {
                const existing = useAuthStore.getState().user;
                // 👇 Sirf tab store update karo jab data actually change hua ho
                if (!isSameUser(existing, merged)) {
                    updateUser(merged);
                }
            }

            return merged;
        },
        enabled: !!token,
        retry: false,
        // 👇 KEY FIX: staleTime badhaya + refetchOnMount false
        //    Isse har mount pe refetch nahi hoga → loop nahi banega
        staleTime: 5 * 60 * 1000, // 5 minutes
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
};

// ============= UPDATE PROFILE =============
export const useUpdateProfile = () => {
    const updateUser = useAuthStore((s) => s.updateUser);
    const qc = useQueryClient();
    const toast = useToast();

    return useMutation({
        mutationFn: (payload) =>
            api.put("/admin/auth/profile", payload).then((r) => r.data),

        onSuccess: (response) => {
            const admin =
                response?.data?.admin ||
                response?.data?.data?.admin ||
                response?.data ||
                null;

            if (admin) {
                const existing = useAuthStore.getState().user || {};
                updateUser({
                    ...existing,
                    ...admin,
                    permissions:
                        Array.isArray(admin.permissions)
                            ? admin.permissions
                            : existing.permissions || [],
                    is_provider: existing.is_provider === true,
                });
            }

            qc.invalidateQueries({ queryKey: ["admin", "me"] });

            toast.success(
                response?.message || "Profile updated successfully"
            );
        },

        onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to update profile"));
        },
    });
};