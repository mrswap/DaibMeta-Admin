// // src/features/patent/pages/cms/banners/BannerForm.jsx

// import React, { useRef, useState, useEffect } from "react";
// import { Formik, Form } from "formik";
// import * as Yup from "yup";
// import { useNavigate, useParams } from "react-router-dom";
// import { FiArrowLeft, FiUpload, FiX } from "react-icons/fi";
// import TextInput from "../../../common/form/TextInput";
// import ToggleSwitch from "../../../common/form/ToggleSwitch";
// import Loader from "../../../common/Loader";
// import {
//   useBanners,
//   useCreateBanner,
//   useUpdateBanner,
// } from "../../../queries/banners";

// const MAX_IMAGE_SIZE_MB = 2;

// const BannerForm = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const fileInputRef = useRef(null);
//   const isEdit = !!id && id !== "new";

//   const { data: bannersData, isLoading } = useBanners({ per_page: 100 });
//   const existing = isEdit
//     ? bannersData?.list.find((b) => b.id === Number(id))
//     : null;

//   const createMutation = useCreateBanner();
//   const updateMutation = useUpdateBanner();

//   const [imagePreview, setImagePreview] = useState("");
//   const [imageFile, setImageFile] = useState(null);
//   const [imageError, setImageError] = useState("");

//   useEffect(() => {
//     if (existing?.image_url) setImagePreview(existing.image_url);
//   }, [existing]);

//   const initialValues = {
//     title: existing?.title || "",
//     navigation_path: existing?.target_url || "",
//     sort_order: existing?.sort_order || 1,
//     status: existing?.status ?? true,
//   };

//   const validationSchema = Yup.object({
//     title: Yup.string().required("Title is required").max(150),
//     navigation_path: Yup.string().max(250),
//     sort_order: Yup.number().required("Sort order is required").min(0),
//   });

//   const handleImageChange = (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     if (
//       !file.type.startsWith("image/") ||
//       file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024
//     ) {
//       setImageError("Invalid file or size exceeds 2MB");
//       return;
//     }
//     setImageError("");
//     setImageFile(file);
//     const reader = new FileReader();
//     reader.onloadend = () => setImagePreview(reader.result);
//     reader.readAsDataURL(file);
//   };

//   const handleRemoveImage = () => {
//     setImagePreview("");
//     setImageFile(null);
//     if (fileInputRef.current) fileInputRef.current.value = "";
//   };

//   const handleSubmit = (values, { setSubmitting }) => {
//     if (!isEdit && !imageFile) {
//       setImageError("Image is required");
//       setSubmitting(false);
//       return;
//     }

//     const formData = new FormData();
//     formData.append("title", values.title);
//     formData.append("sort_order", values.sort_order);
//     formData.append("status", values.status ? "1" : "0");
//     formData.append("target_url", values.navigation_path);

//     if (imageFile) {
//       formData.append("image", imageFile);
//     }

//     const onSuccess = () => navigate("/cms/banners");

//     if (isEdit) {
//       updateMutation.mutate(
//         { id, formData },
//         { onSettled: () => setSubmitting(false), onSuccess },
//       );
//     } else {
//       createMutation.mutate(formData, {
//         onSettled: () => setSubmitting(false),
//         onSuccess,
//       });
//     }
//   };

//   if (isEdit && isLoading) return <Loader text="Loading..." />;

//   return (
//     <div className="space-y-6">
//       <div className="flex items-center gap-4">
//         <button
//           onClick={() => navigate("/cms/banners")}
//           className="cursor-pointer rounded-lg border p-2 hover:bg-ink-50"
//         >
//           <FiArrowLeft className="h-5 w-5" />
//         </button>
//         <h1 className="font-jakarta text-2xl font-bold">
//           {isEdit ? "Edit Banner" : "Add Banner"}
//         </h1>
//       </div>

//       <Formik
//         initialValues={initialValues}
//         validationSchema={validationSchema}
//         enableReinitialize
//         onSubmit={handleSubmit}
//       >
//         {({ isSubmitting }) => (
//           <Form className="space-y-6">
//             <div className="rounded-card border border-ink-100 bg-surface p-5 space-y-5">
//               <TextInput
//                 label="Title"
//                 name="title"
//                 placeholder="Enter banner title"
//                 maxLength={150}
//                 required
//               />

//               <TextInput
//                 label="Navigation Link / Path"
//                 name="navigation_path"
//                 placeholder="e.g. /appointment"
//               />

//               <TextInput
//                 label="Sort Order"
//                 name="sort_order"
//                 type="number"
//                 placeholder="e.g. 1"
//                 required
//               />

//               {/* --- BANNER IMAGE SECTION START --- */}
//               <div>
//                 <label className="mb-2 block text-sm font-medium text-ink-900">
//                   Banner Image{" "}
//                   {!isEdit && <span className="text-danger-500">*</span>}
//                 </label>

//                 <div className="flex flex-col md:flex-row md:items-start gap-6">
//                   {/* LEFT: Image Upload / Preview */}
//                   <div className="shrink-0">
//                     {imagePreview ? (
//                       <div className="relative inline-block">
//                         <div className="flex h-[100px] w-[250px] items-center justify-center overflow-hidden rounded-xl border border-ink-200 bg-white">
//                           <img
//                             src={imagePreview}
//                             className="h-full w-full object-contain"
//                             alt="Preview"
//                           />
//                         </div>
//                         <button
//                           type="button"
//                           onClick={handleRemoveImage}
//                           className="absolute -right-2 -top-2 rounded-full bg-danger-500 p-1 text-white shadow-sm hover:bg-danger-600 transition"
//                         >
//                           <FiX size={14} />
//                         </button>
//                       </div>
//                     ) : (
//                       <button
//                         type="button"
//                         onClick={() => fileInputRef.current?.click()}
//                         className="flex h-[100px] w-[250px] flex-col items-center justify-center border border-dashed rounded-xl bg-ink-50/40 text-ink-500 hover:border-brand-300 hover:text-brand-700 transition"
//                       >
//                         <FiUpload className="h-5 w-5 mb-1" />
//                         <span className="text-xs text-center px-1">
//                           Upload Image File
//                         </span>
//                       </button>
//                     )}
//                     <input
//                       ref={fileInputRef}
//                       type="file"
//                       accept="image/*"
//                       onChange={handleImageChange}
//                       className="hidden"
//                     />
//                     {imageError && (
//                       <p className="text-danger-500 text-xs mt-1 max-w-[250px]">
//                         {imageError}
//                       </p>
//                     )}
//                   </div>

//                   {/* RIGHT: Simple Text Guide */}
//                   <div className="text-xs text-ink-600 space-y-1.5 mt-1">
//                     <p>
//                       <span className="font-medium text-ink-900">Size:</span>{" "}
//                       896 x 360 px
//                     </p>
//                     <p className="pt-1">Max 2 MB. JPG / PNG / WebP.</p>
//                   </div>
//                 </div>
//               </div>
//               {/* --- BANNER IMAGE SECTION END --- */}

//               <ToggleSwitch
//                 name="status"
//                 label="Active Status"
//                 description="Inactive banners will be hidden on the app"
//               />
//             </div>

//             <div className="flex justify-end gap-3">
//               <button
//                 type="button"
//                 onClick={() => navigate("/cms/banners")}
//                 className="border px-4 py-2.5 rounded-lg text-sm bg-surface"
//               >
//                 Cancel
//               </button>
//               <button
//                 type="submit"
//                 disabled={
//                   isSubmitting ||
//                   createMutation.isPending ||
//                   updateMutation.isPending
//                 }
//                 className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
//               >
//                 {(isSubmitting ||
//                   createMutation.isPending ||
//                   updateMutation.isPending) && (
//                   <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
//                 )}
//                 {isEdit ? "Update Banner" : "Create Banner"}
//               </button>
//             </div>
//           </Form>
//         )}
//       </Formik>
//     </div>
//   );
// };

// export default BannerForm;

// src/features/patent/pages/cms/banners/BannerForm.jsx

import React, { useRef, useState, useEffect } from "react";
import { Formik, Form, useField, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiUpload, FiX } from "react-icons/fi";
import Select from "react-select";
import TextInput from "../../../common/form/TextInput";
import ToggleSwitch from "../../../common/form/ToggleSwitch";
import Loader from "../../../common/Loader";
import {
  useBannerDetails, // <-- Naya hook import kiya
  useCreateBanner,
  useUpdateBanner,
  useBannerDestinations,
} from "../../../queries/banners";

const MAX_IMAGE_SIZE_MB = 2;

const ReactSelectField = ({ name, options, isLoading, placeholder }) => {
  const [field, , helpers] = useField(name);

  const selectedOption =
    options?.find((opt) => opt.value === field.value) || null;

  return (
    <Select
      name={name}
      options={options}
      value={selectedOption}
      onChange={(option) => helpers.setValue(option?.value || "")}
      onBlur={() => helpers.setTouched(true)}
      isLoading={isLoading}
      placeholder={placeholder}
      isSearchable={true}
      className="react-select-container"
      classNamePrefix="react-select"
      styles={{
        control: (base, state) => ({
          ...base,
          borderColor: state.isFocused ? "#6366f1" : "#e5e7eb",
          boxShadow: state.isFocused ? "0 0 0 1px #6366f1" : "none",
          "&:hover": { borderColor: state.isFocused ? "#6366f1" : "#d1d5db" },
          minHeight: "42px",
          borderRadius: "0.5rem",
          fontSize: "0.875rem",
        }),
        menu: (base) => ({
          ...base,
          zIndex: 50,
        }),
      }}
    />
  );
};

const BannerForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const isEdit = !!id && id !== "new";

  // useBannerDetails se exact banner ka data fetch karenge list ke bajaye
  const { data: existing, isLoading } = useBannerDetails(id);

  const { data: actionOptions, isLoading: isOptionsLoading } =
    useBannerDestinations();

  const createMutation = useCreateBanner();
  const updateMutation = useUpdateBanner();

  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    if (existing?.image_url) setImagePreview(existing.image_url);
  }, [existing]);

  const initialValues = {
    title: existing?.title || "",
    // Backend agar 'action_type' bhej raha hai toh wo lega, nahi toh 'target_url' (fallback)
    action_type: existing?.action_type || existing?.target_url || "none",
    sort_order: existing?.sort_order || 1,
    status: existing?.status ?? true,
  };

  const validationSchema = Yup.object({
    title: Yup.string().required("Title is required").max(150),
    action_type: Yup.string().required("Action type is required"),
    sort_order: Yup.number().required("Sort order is required").min(0),
  });

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !file.type.startsWith("image/") ||
      file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024
    ) {
      setImageError("Invalid file or size exceeds 2MB");
      return;
    }
    setImageError("");
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImagePreview("");
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (values, { setSubmitting }) => {
    if (!isEdit && !imageFile) {
      setImageError("Image is required");
      setSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("sort_order", values.sort_order);
    formData.append("status", values.status ? "1" : "0");
    formData.append("action_type", values.action_type); // Yahan action_type jayega

    if (imageFile) {
      formData.append("image", imageFile);
    }

    const onSuccess = () => navigate("/cms/banners");

    if (isEdit) {
      updateMutation.mutate(
        { id, formData },
        { onSettled: () => setSubmitting(false), onSuccess },
      );
    } else {
      createMutation.mutate(formData, {
        onSettled: () => setSubmitting(false),
        onSuccess,
      });
    }
  };

  if (isEdit && isLoading) return <Loader text="Loading banner details..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate("/cms/banners")}
          className="cursor-pointer rounded-lg border p-2 hover:bg-ink-50"
        >
          <FiArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-jakarta text-2xl font-bold">
          {isEdit ? "Edit Banner" : "Add Banner"}
        </h1>
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-6">
            <div className="rounded-card border border-ink-100 bg-surface p-5 space-y-5">
              <TextInput
                label="Title"
                name="title"
                placeholder="Enter banner title"
                maxLength={150}
                required
              />

              <div>
                <label className="mb-1 block text-sm font-medium text-ink-900">
                  Action Type <span className="text-danger-500">*</span>
                </label>
                <ReactSelectField
                  name="action_type"
                  options={actionOptions || []}
                  isLoading={isOptionsLoading}
                  placeholder="Select Action Type..."
                />
                <ErrorMessage
                  name="action_type"
                  component="p"
                  className="mt-1 text-xs text-danger-500"
                />
              </div>

              <TextInput
                label="Sort Order"
                name="sort_order"
                type="number"
                placeholder="e.g. 1"
                required
              />

              {/* --- BANNER IMAGE SECTION START --- */}
              <div>
                <label className="mb-2 block text-sm font-medium text-ink-900">
                  Banner Image{" "}
                  {!isEdit && <span className="text-danger-500">*</span>}
                </label>

                <div className="flex flex-col md:flex-row md:items-start gap-6">
                  <div className="shrink-0">
                    {imagePreview ? (
                      <div className="relative inline-block">
                        <div className="flex h-[100px] w-[250px] items-center justify-center overflow-hidden rounded-xl border border-ink-200 bg-white">
                          <img
                            src={imagePreview}
                            className="h-full w-full object-contain"
                            alt="Preview"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute -right-2 -top-2 rounded-full bg-danger-500 p-1 text-white shadow-sm hover:bg-danger-600 transition"
                        >
                          <FiX size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex h-[100px] w-[250px] flex-col items-center justify-center border border-dashed rounded-xl bg-ink-50/40 text-ink-500 hover:border-brand-300 hover:text-brand-700 transition"
                      >
                        <FiUpload className="h-5 w-5 mb-1" />
                        <span className="text-xs text-center px-1">
                          Upload Image File
                        </span>
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    {imageError && (
                      <p className="text-danger-500 text-xs mt-1 max-w-[250px]">
                        {imageError}
                      </p>
                    )}
                  </div>

                  <div className="text-xs text-ink-600 space-y-1.5 mt-1">
                    <p>
                      <span className="font-medium text-ink-900">Size:</span>{" "}
                      896 x 360 px
                    </p>
                    <p className="pt-1">Max 2 MB. JPG / PNG / WebP.</p>
                  </div>
                </div>
              </div>

              <ToggleSwitch
                name="status"
                label="Active Status"
                description="Inactive banners will be hidden on the app"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate("/cms/banners")}
                className="border px-4 py-2.5 rounded-lg text-sm bg-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  createMutation.isPending ||
                  updateMutation.isPending
                }
                className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
              >
                {(isSubmitting ||
                  createMutation.isPending ||
                  updateMutation.isPending) && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                )}
                {isEdit ? "Update Banner" : "Create Banner"}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default BannerForm;
