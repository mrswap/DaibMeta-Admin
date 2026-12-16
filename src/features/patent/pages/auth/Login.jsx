// import { useState } from "react";
// import { MdVisibility, MdVisibilityOff } from "react-icons/md";
// import { Formik, Form } from "formik";
// import * as Yup from "yup";
// import { useNavigate } from "react-router-dom";
// import logo from "../../../../assets/daibmetalogo.jpeg";
// import { useLogin } from "./queries";
// import { useToast } from "../../common/toast/ToastContext";
// import { TextInput, FormButton } from "../../common/form";

// const Login = () => {
//   const navigate = useNavigate();
//   const loginMutation = useLogin();
//   const toast = useToast();
//   const [showPassword, setShowPassword] = useState(false);

//   const initialValues = {
//     email: "",
//     password: "",
//   };

//   const validationSchema = Yup.object({
//     email: Yup.string()
//       .email("Invalid email address")
//       .required("Email is required")
//       .max(150, "Email must be at most 150 characters"),
//     password: Yup.string()
//       .min(6, "Password must be at least 6 characters")
//       .max(128, "Password must be at most 128 characters")
//       .required("Password is required"),
//   });

//   const handleSubmit = (values, { setSubmitting }) => {
//     loginMutation.mutate(
//       {
//         email: values.email,
//         password: values.password,
//       },
//       {
//         onSuccess: () => {
//           toast.success("Welcome back! Login successful");
//           navigate("/dashboard");
//         },
//         onError: (err) => {
//           const data = err.response?.data;
//           const msg =
//             data?.errors?.email?.[0] ||
//             data?.errors?.password?.[0] ||
//             data?.message ||
//             "Login failed. Please try again.";
//           toast.error(msg);
//         },
//         onSettled: () => setSubmitting(false),
//       },
//     );
//   };

//   const handleOtpLogin = () => {
//     navigate("/verify-email");
//   };

//   return (
//     <div className="flex min-h-screen items-center justify-center bg-app p-4">
//       <div className="w-full max-w-md rounded-xl border border-ink-200 bg-surface p-6 shadow-sm sm:p-8">
//         <img
//           src={logo}
//           alt="DiabMeta - Diabetes, Thyroid & Obesity Clinic"
//           className="mx-auto mb-6 h-24 w-auto"
//         />

//         <h1 className="font-jakarta text-2xl font-bold tracking-tight text-ink-900">
//           Welcome back
//         </h1>
//         <p className="mb-6 mt-1 text-sm text-ink-500">
//           Sign in to your clinical admin panel
//         </p>

//         <Formik
//           initialValues={initialValues}
//           validationSchema={validationSchema}
//           onSubmit={handleSubmit}
//         >
//           {({ isSubmitting }) => (
//             <Form noValidate>
//               {/* Email */}
//               <TextInput
//                 label="Email Address"
//                 name="email"
//                 type="email"
//                 placeholder="doctor@example.com"
//                 maxLength={150}
//                 required
//               />

//               {/* Password with show/hide */}
//               <div className="relative">
//                 <TextInput
//                   label="Password"
//                   name="password"
//                   type={showPassword ? "text" : "password"}
//                   placeholder="Enter your password"
//                   maxLength={128}
//                   required
//                 />
//                 <button
//                   type="button"
//                   aria-label={showPassword ? "Hide password" : "Show password"}
//                   onClick={() => setShowPassword((v) => !v)}
//                   className="absolute right-3 top-[32px] cursor-pointer text-ink-500 hover:text-ink-900 sm:top-[38px]"
//                 >
//                   {showPassword ? (
//                     <MdVisibilityOff size={18} />
//                   ) : (
//                     <MdVisibility size={18} />
//                   )}
//                 </button>
//               </div>

//               {/* Forgot password */}
//               <div className="mb-4 flex justify-end">
//                 <a
//                   href="#"
//                   className="cursor-pointer text-xs font-medium text-brand-700 hover:underline"
//                 >
//                   Forgot password?
//                 </a>
//               </div>

//               {/* Submit */}
//               <FormButton
//                 type="submit"
//                 text={
//                   loginMutation.isPending || isSubmitting
//                     ? "Signing in..."
//                     : "Sign In"
//                 }
//                 disabled={loginMutation.isPending || isSubmitting}
//               />

//               {/* Divider */}
//               <div className="my-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
//                 <span className="h-px flex-1 bg-ink-200" />
//                 or
//                 <span className="h-px flex-1 bg-ink-200" />
//               </div>

//               {/* OTP button */}
//               <button
//                 type="button"
//                 onClick={handleOtpLogin}
//                 className="h-11 w-full cursor-pointer rounded-lg border border-form-border bg-surface text-sm font-medium text-ink-900 transition hover:bg-ink-50"
//               >
//                 Login with OTP
//               </button>
//             </Form>
//           )}
//         </Formik>
//       </div>
//     </div>
//   );
// };

// export default Login;

// src/features/patent/pages/auth/Login.jsx

import { useState } from "react";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import logo from "../../../../assets/daibmetalogo.jpeg";
import { useLogin } from "./queries";
import { useToast } from "../../common/toast/ToastContext";
import { TextInput, FormButton } from "../../common/form";
import { useAuthStore } from "../../../../stores/authStore";

// Pehla allowed route nikaalo (Access Denied se bachne ke liye)
export const getFirstAllowedRoute = (user) => {
  if (!user) return "/profile";

  const isSuperAdmin = user.is_super_admin === true;
  if (isSuperAdmin) return "/dashboard";

  const perms = new Set(
    (Array.isArray(user.permissions) ? user.permissions : []).map(
      (p) => p.name,
    ),
  );

  const has = (resource, action = "view") => {
    if (perms.has(`${resource}.${action}`)) return true;
    if (action !== "manage" && perms.has(`${resource}.manage`)) return true;
    return false;
  };

  const priority = [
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

  for (const [resource, action, path] of priority) {
    if (has(resource, action)) return path;
  }

  return "/profile";
};

const Login = () => {
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const toast = useToast();
  const qc = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);

  const initialValues = {
    email: "",
    password: "",
  };

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required")
      .max(150, "Email must be at most 150 characters"),
    password: Yup.string()
      .min(6, "Password must be at least 6 characters")
      .max(128, "Password must be at most 128 characters")
      .required("Password is required"),
  });

  const handleSubmit = (values, { setSubmitting }) => {
    loginMutation.mutate(
      {
        email: values.email,
        password: values.password,
      },
      {
        onSuccess: () => {
          toast.success("Welcome back! Login successful");

          const user = useAuthStore.getState().user;

          qc.invalidateQueries({ queryKey: ["admin", "me"] });

          const target = getFirstAllowedRoute(user);
          navigate(target, { replace: true });
        },
        onError: (err) => {
          const data = err.response?.data;
          const msg =
            data?.errors?.email?.[0] ||
            data?.errors?.password?.[0] ||
            data?.message ||
            "Login failed. Please try again.";
          toast.error(msg);
        },
        onSettled: () => setSubmitting(false),
      },
    );
  };

  const handleOtpLogin = () => {
    navigate("/verify-email");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app p-4">
      <div className="w-full max-w-md rounded-xl border border-ink-200 bg-surface p-6 shadow-sm sm:p-8">
        <img
          src={logo}
          alt="DiabMeta - Diabetes, Thyroid & Obesity Clinic"
          className="mx-auto mb-6 h-24 w-auto"
        />

        <h1 className="font-jakarta text-2xl font-bold tracking-tight text-ink-900">
          Welcome back
        </h1>
        <p className="mb-6 mt-1 text-sm text-ink-500">
          Sign in to your clinical admin panel
        </p>

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form noValidate>
              <TextInput
                label="Email Address"
                name="email"
                type="email"
                placeholder="doctor@example.com"
                maxLength={150}
                required
              />

              <div className="relative">
                <TextInput
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  maxLength={128}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-[32px] cursor-pointer text-ink-500 hover:text-ink-900 sm:top-[38px]"
                >
                  {showPassword ? (
                    <MdVisibilityOff size={18} />
                  ) : (
                    <MdVisibility size={18} />
                  )}
                </button>
              </div>

              <div className="mb-4 flex justify-end">
                <a
                  href="#"
                  className="cursor-pointer text-xs font-medium text-brand-700 hover:underline"
                >
                  Forgot password?
                </a>
              </div>

              <FormButton
                type="submit"
                text={
                  loginMutation.isPending || isSubmitting
                    ? "Signing in..."
                    : "Sign In"
                }
                disabled={loginMutation.isPending || isSubmitting}
              />

              <div className="my-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                <span className="h-px flex-1 bg-ink-200" />
                or
                <span className="h-px flex-1 bg-ink-200" />
              </div>

              <button
                type="button"
                onClick={handleOtpLogin}
                className="h-11 w-full cursor-pointer rounded-lg border border-form-border bg-surface text-sm font-medium text-ink-900 transition hover:bg-ink-50"
              >
                Login with OTP
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default Login;
