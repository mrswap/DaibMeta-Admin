// // src/features/patent/queries/storeLeads.js

// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { api } from "../../../lib/axios";
// import { useToast } from "../common/toast/ToastContext";

// // ==================== QUERY KEYS ====================
// export const storeLeadKeys = {
//     all: ["storeLeads"],
//     lists: () => [...storeLeadKeys.all, "list"],
//     list: (params) => [...storeLeadKeys.lists(), params],
//     details: () => [...storeLeadKeys.all, "detail"],
//     detail: (id) => [...storeLeadKeys.details(), id],
// };

// // ==================== HELPERS ====================
// const getErrorMessage = (err, fallback = "Something went wrong") => {
//     const data = err.response?.data;
//     if (data?.errors) {
//         const first = Object.values(data.errors)[0];
//         if (Array.isArray(first)) return first[0];
//     }
//     return data?.message || fallback;
// };

// // ==================== LIST ====================
// export const useStoreLeads = (params = {}) => {
//     return useQuery({
//         queryKey: storeLeadKeys.list(params),
//         queryFn: () =>
//             api.get("/admin/store/leads", { params }).then((r) => {
//                 const body = r.data.data || {};
//                 if (body.data && Array.isArray(body.data)) {
//                     return { list: body.data, meta: body.meta || r.data.meta || {} };
//                 }
//                 if (Array.isArray(body)) {
//                     return {
//                         list: body,
//                         meta: r.data.meta || {
//                             total: body.length,
//                             current_page: 1,
//                             last_page: 1,
//                             per_page: body.length,
//                         },
//                     };
//                 }
//                 return { list: [], meta: {} };
//             }),
//         keepPreviousData: true,
//     });
// };

// // ==================== SINGLE ====================
// export const useStoreLead = (id) => {
//     return useQuery({
//         queryKey: storeLeadKeys.detail(id),
//         queryFn: () =>
//             api.get(`/admin/store/leads/${id}`).then((r) => r.data.data),
//         enabled: !!id,
//     });
// };

// // ==================== CHANGE STATUS ====================
// export const useChangeStoreLeadStatus = () => {
//     const qc = useQueryClient();
//     const toast = useToast();
//     return useMutation({
//         mutationFn: ({ id, status }) =>
//             api.post(`/admin/store/leads/${id}/change-status`, { status }).then((r) => r.data),
//         onSuccess: (_, variables) => {
//             qc.invalidateQueries({ queryKey: storeLeadKeys.all });
//             qc.invalidateQueries({ queryKey: storeLeadKeys.detail(variables.id) });
//             toast.success("Lead status updated successfully");
//         },
//         onError: (err) => {
//             toast.error(getErrorMessage(err, "Failed to update lead status"));
//         },
//     });
// };

// src/features/patent/queries/storeLeads.js

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../lib/axios";
import { useToast } from "../common/toast/ToastContext";

// ==================== QUERY KEYS ====================
export const storeLeadKeys = {
    all: ["storeLeads"],
    lists: () => [...storeLeadKeys.all, "list"],
    list: (params) => [...storeLeadKeys.lists(), params],
    details: () => [...storeLeadKeys.all, "detail"],
    detail: (id) => [...storeLeadKeys.details(), id],
};

// ==================== HELPERS ====================
const getErrorMessage = (err, fallback = "Something went wrong") => {
    const data = err.response?.data;
    if (data?.errors) {
        const first = Object.values(data.errors)[0];
        if (Array.isArray(first)) return first[0];
    }
    return data?.message || fallback;
};

// Universal paginator normalizer
const normalizePaginator = (body) => {
    const inner = body?.data;

    // Case 1: Laravel paginator → body has data[], total, last_page etc.
    if (Array.isArray(inner)) {
        return {
            list: inner,
            meta: {
                current_page: body.current_page ?? 1,
                last_page: body.last_page ?? 1,
                per_page: body.per_page ?? inner.length,
                total: body.total ?? inner.length,
                from: body.from ?? 1,
                to: body.to ?? inner.length,
            },
        };
    }

    // Case 2: nested "data.data"
    if (inner?.data && Array.isArray(inner.data)) {
        return {
            list: inner.data,
            meta: inner.meta || {
                current_page: inner.current_page ?? 1,
                last_page: inner.last_page ?? 1,
                per_page: inner.per_page ?? inner.data.length,
                total: inner.total ?? inner.data.length,
            },
        };
    }

    // Case 3: body is raw array
    if (Array.isArray(body)) {
        return {
            list: body,
            meta: {
                current_page: 1,
                last_page: 1,
                per_page: body.length,
                total: body.length,
            },
        };
    }

    return { list: [], meta: {} };
};

// Shared fixer: extract { list, meta } from any of the supported response shapes.
const parseListResponse = (root) => {
    if (!root) return { list: [], meta: {} };

    // Case A: { success, message, data: [...], meta: {...} }
    if (Array.isArray(root.data)) {
        return { list: root.data, meta: root.meta || {} };
    }

    // Case B: { data: { data: [...], meta: {...} } }
    if (root.data && Array.isArray(root.data.data)) {
        return {
            list: root.data.data,
            meta: root.data.meta || root.meta || {},
        };
    }

    // Case C: raw array
    if (Array.isArray(root)) {
        return normalizePaginator(root);
    }

    return { list: [], meta: {} };
};

// ==================== LIST ====================
export const useStoreLeads = (params = {}, options = {}) => {
    return useQuery({
        queryKey: storeLeadKeys.list(params),
        queryFn: () =>
            api.get("/admin/store/leads", { params }).then((r) => {
                return parseListResponse(r.data);
            }),
        keepPreviousData: true,
        ...options,
    });
};

// ==================== SINGLE ====================
export const useStoreLead = (id) => {
    return useQuery({
        queryKey: storeLeadKeys.detail(id),
        queryFn: () =>
            api.get(`/admin/store/leads/${id}`).then((r) => r.data.data),
        enabled: !!id,
    });
};

// ==================== CHANGE STATUS ====================
export const useChangeStoreLeadStatus = () => {
    const qc = useQueryClient();
    const toast = useToast();
    return useMutation({
        mutationFn: ({ id, status }) =>
            api.post(`/admin/store/leads/${id}/change-status`, { status }).then((r) => r.data),
        onSuccess: (_, variables) => {
            qc.invalidateQueries({ queryKey: storeLeadKeys.all });
            qc.invalidateQueries({ queryKey: storeLeadKeys.detail(variables.id) });
            toast.success("Lead status updated successfully");
        },
        onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to update lead status"));
        },
    });
};