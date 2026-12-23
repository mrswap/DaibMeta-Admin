// src/features/patent/queries/storeCoupons.js

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../../lib/axios";
import { useToast } from "../common/toast/ToastContext";

// ==================== QUERY KEYS ====================
export const storeCouponKeys = {
    all: ["storeCoupons"],
    lists: () => [...storeCouponKeys.all, "list"],
    list: (params) => [...storeCouponKeys.lists(), params],
    details: () => [...storeCouponKeys.all, "detail"],
    detail: (id) => [...storeCouponKeys.details(), id],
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
export const useStoreCoupons = (params = {}, options = {}) => {
    return useQuery({
        queryKey: storeCouponKeys.list(params),
        queryFn: () =>
            api.get("/admin/store/coupons", { params }).then((r) => {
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
        ...options,
    });
};

// ==================== SINGLE ====================
export const useStoreCoupon = (id) => {
    return useQuery({
        queryKey: storeCouponKeys.detail(id),
        queryFn: () =>
            api.get(`/admin/store/coupons/${id}`).then((r) => r.data.data),
        enabled: !!id,
    });
};

// ==================== CREATE ====================
export const useCreateStoreCoupon = () => {
    const qc = useQueryClient();
    const toast = useToast();
    return useMutation({
        mutationFn: (payload) =>
            api.post("/admin/store/coupons", payload).then((r) => r.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: storeCouponKeys.all });
            toast.success("Coupon created successfully");
        },
        onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to create coupon"));
        },
    });
};

// ==================== UPDATE ====================
export const useUpdateStoreCoupon = () => {
    const qc = useQueryClient();
    const toast = useToast();
    return useMutation({
        mutationFn: ({ id, payload }) =>
            api.post(`/admin/store/coupons/${id}`, payload).then((r) => r.data),
        onSuccess: (_, variables) => {
            qc.invalidateQueries({ queryKey: storeCouponKeys.all });
            qc.invalidateQueries({ queryKey: storeCouponKeys.detail(variables.id) });
            toast.success("Coupon updated successfully");
        },
        onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to update coupon"));
        },
    });
};

// ==================== TOGGLE STATUS ====================
// API doc: "All coupon fields are required except status."
// Update endpoint needs full body, isliye list row se toggle karte waqt
// baaki fields preserve karke sirf status flip karte hain.
export const useToggleStoreCouponStatus = () => {
    const qc = useQueryClient();
    const toast = useToast();
    return useMutation({
        mutationFn: ({ coupon, nextStatus }) => {
            const payload = {
                coupon_code: coupon.coupon_code,
                coupon_name: coupon.coupon_name,
                value_type: coupon.value_type,
                value: Number(coupon.value),
                expiry_date: coupon.expiry_date,
                status: nextStatus,
            };
            return api
                .post(`/admin/store/coupons/${coupon.id}`, payload)
                .then((r) => r.data);
        },
        onSuccess: (_, variables) => {
            qc.invalidateQueries({ queryKey: storeCouponKeys.all });
            qc.invalidateQueries({
                queryKey: storeCouponKeys.detail(variables.coupon.id),
            });
            toast.success(
                variables.nextStatus
                    ? "Coupon activated successfully"
                    : "Coupon deactivated successfully",
            );
        },
        onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to update status"));
        },
    });
};

// ==================== DELETE ====================
export const useDeleteStoreCoupon = () => {
    const qc = useQueryClient();
    const toast = useToast();
    return useMutation({
        mutationFn: (id) =>
            api.delete(`/admin/store/coupons/${id}`).then((r) => r.data),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: storeCouponKeys.all });
            toast.success("Coupon deleted successfully");
        },
        onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to delete coupon"));
        },
    });
};