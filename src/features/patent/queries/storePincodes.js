// src/features/patent/queries/storePincodes.js

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../lib/axios";
import { useToast } from "../common/toast/ToastContext";

// ==================== QUERY KEYS ====================
export const storePincodeKeys = {
    all: ["storePincodes"],
    lists: () => [...storePincodeKeys.all, "list"],
    list: (params) => [...storePincodeKeys.lists(), params],
    details: () => [...storePincodeKeys.all, "detail"],
    detail: (id) => [...storePincodeKeys.details(), id],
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

// ==================== LIST ====================
export const useStorePincodes = (params = {}) => {
    return useQuery({
        queryKey: storePincodeKeys.list(params),
        queryFn: () =>
            api.get("/admin/store/pincodes", { params }).then((r) => {
                const body = r.data.data || {};
                if (body.data && Array.isArray(body.data)) {
                    return { list: body.data, meta: body.meta || r.data.meta || {} };
                }
                if (Array.isArray(body)) {
                    return {
                        list: body,
                        meta: r.data.meta || {
                            total: body.length,
                            current_page: 1,
                            last_page: 1,
                            per_page: body.length,
                        },
                    };
                }
                return { list: [], meta: {} };
            }),
        keepPreviousData: true,
    });
};

// ==================== SINGLE ====================
export const useStorePincode = (id) => {
    return useQuery({
        queryKey: storePincodeKeys.detail(id),
        queryFn: () =>
            api.get(`/admin/store/pincodes/${id}`).then((r) => r.data.data),
        enabled: !!id,
    });
};

// ==================== CREATE ====================
export const useCreateStorePincode = () => {
    const qc = useQueryClient();
    const toast = useToast();
    return useMutation({
        mutationFn: (payload) =>
            api.post("/admin/store/pincodes", payload).then((r) => r.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: storePincodeKeys.all });
            toast.success("PIN code created successfully");
        },
        onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to create PIN code"));
        },
    });
};

// ==================== UPDATE ====================
export const useUpdateStorePincode = () => {
    const qc = useQueryClient();
    const toast = useToast();
    return useMutation({
        mutationFn: ({ id, payload }) =>
            api.post(`/admin/store/pincodes/${id}`, payload).then((r) => r.data),
        onSuccess: (_, variables) => {
            qc.invalidateQueries({ queryKey: storePincodeKeys.all });
            qc.invalidateQueries({ queryKey: storePincodeKeys.detail(variables.id) });
            toast.success("PIN code updated successfully");
        },
        onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to update PIN code"));
        },
    });
};

// ==================== DELETE ====================
export const useDeleteStorePincode = () => {
    const qc = useQueryClient();
    const toast = useToast();
    return useMutation({
        mutationFn: (id) =>
            api.delete(`/admin/store/pincodes/${id}`).then((r) => r.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: storePincodeKeys.all });
            toast.success("PIN code deleted successfully");
        },
        onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to delete PIN code"));
        },
    });
};