// // src/features/patent/pages/settings/components/TermsSettingsTab.jsx

// import { useState, useEffect, useMemo } from "react";
// import { FiSave } from "react-icons/fi";
// import ReactQuill from "react-quill-new";
// import "react-quill-new/dist/quill.snow.css";
// import Loader from "../../../common/Loader";
// import {
//   useContentPage,
//   useUpdateContentPage,
//   useCreateContentPage,
// } from "../../../queries/contentPages";
// import { usePermission } from "../../../hooks/usePermission";

// const quillModules = {
//   toolbar: [
//     [{ header: [1, 2, 3, 4, false] }],
//     [{ font: [] }],
//     [{ size: ["small", false, "large", "huge"] }],
//     ["bold", "italic", "underline", "strike"],
//     [{ color: [] }, { background: [] }],
//     [{ script: "sub" }, { script: "super" }],
//     [{ list: "ordered" }, { list: "bullet" }],
//     [{ indent: "-1" }, { indent: "+1" }],
//     [{ align: [] }],
//     ["blockquote", "code-block"],
//     ["link", "image"],
//     ["clean"],
//   ],
// };

// const readOnlyModules = {
//   toolbar: false,
// };

// // 🔥 Quill junk HTML cleaner
// const cleanHtml = (html) => {
//   if (!html) return "";
//   return html
//     .replace(/<span[^>]*style="[^"]*"[^>]*>/g, "")
//     .replace(/<\/span>/g, "")
//     .replace(/&nbsp;/g, " ")
//     .replace(/\s+/g, " ")
//     .replace(/>\s+</g, "><")
//     .trim();
// };

// const TermsSettingsTab = () => {
//   const { can, isLoading: permLoading } = usePermission();

//   const canManage = can("settings", "manage");

//   const { data: response, isLoading } = useContentPage("terms_and_conditions", {
//     enabled: can("settings", "view"),
//   });

//   const apiData = response?.data || response;
//   const updateMutation = useUpdateContentPage();
//   const createMutation = useCreateContentPage();

//   const [content, setContent] = useState("");
//   const [isSaving, setIsSaving] = useState(false);
//   const [isQuillReady, setIsQuillReady] = useState(false);

//   useEffect(() => {
//     if (apiData) {
//       setContent(apiData.content || "");
//       setIsQuillReady(true);
//     }
//   }, [apiData]);

//   const hasChanged = useMemo(() => {
//     if (!canManage) return false;
//     const initialContent = apiData?.content || "";
//     return content !== initialContent;
//   }, [content, apiData, canManage]);

//   if (permLoading || isLoading || !isQuillReady) {
//     return (
//       <div className="flex h-64 items-center justify-center rounded-xl border border-ink-100 bg-surface">
//         <Loader />
//       </div>
//     );
//   }

//   // 🔥 FIXED handleSave — with cleanHtml and async/await
//   const handleSave = async () => {
//     if (!canManage) return;
//     setIsSaving(true);

//     try {
//       const cleanedContent = cleanHtml(content);

//       const formData = new FormData();
//       formData.append("key", "terms_and_conditions");
//       formData.append("heading", apiData?.heading || "Terms and Conditions");
//       formData.append("content", cleanedContent);

//       if (apiData?.id) {
//         formData.append("_method", "PUT");
//         await updateMutation.mutateAsync({ id: apiData.id, payload: formData });
//       } else {
//         await createMutation.mutateAsync(formData);
//       }
//     } catch (err) {
//       console.error("[TermsSettingsTab] save error:", err);
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   return (
//     <div className="space-y-3">
//       <div className="overflow-hidden rounded-lg border border-ink-100 bg-surface">
//         <div className="px-5 py-5 sm:px-6">
//           <div className="space-y-1.5">
//             <div className="flex items-center gap-2">
//               <label className="text-[13px] font-medium text-ink-800">
//                 Terms and Conditions Content
//               </label>
//             </div>

//             <div
//               className={`quill-wrapper overflow-hidden rounded-lg border border-form-border bg-form-bg ${!canManage ? "opacity-80 pointer-events-none" : ""}`}
//               style={{ "--quill-min-height": "300px" }}
//             >
//               <ReactQuill
//                 theme="snow"
//                 value={content}
//                 onChange={(val) => canManage && setContent(val)}
//                 modules={canManage ? quillModules : readOnlyModules}
//                 readOnly={!canManage}
//                 placeholder="Write your terms and conditions here..."
//               />
//             </div>
//           </div>

//           {canManage && (hasChanged || isSaving) && (
//             <div className="mt-3 flex justify-end">
//               <button
//                 type="button"
//                 onClick={handleSave}
//                 disabled={isSaving || !content}
//                 className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
//                   isSaving
//                     ? "cursor-wait bg-ink-100 text-ink-500"
//                     : "cursor-pointer bg-brand-600 text-surface hover:bg-brand-700"
//                 }`}
//               >
//                 {isSaving ? (
//                   <>
//                     <span className="h-3 w-3 animate-spin rounded-full border-2 border-ink-400 border-t-transparent" />
//                     Saving
//                   </>
//                 ) : (
//                   <>
//                     <FiSave className="h-3.5 w-3.5" />
//                     Save
//                   </>
//                 )}
//               </button>
//             </div>
//           )}
//         </div>
//       </div>

//       {canManage && hasChanged && !isSaving && (
//         <div className="pointer-events-none sticky bottom-4 z-10 flex justify-end">
//           <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-ink-200 bg-surface px-3 py-2 shadow-md">
//             <span className="flex h-5 min-w-[20px] items-center justify-center rounded bg-warn-100 px-1 text-[11px] font-bold tabular-nums text-warn-800">
//               1
//             </span>
//             <span className="text-xs font-medium text-ink-700">
//               unsaved change
//             </span>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default TermsSettingsTab;

// src/features/patent/pages/settings/components/TermsSettingsTab.jsx

import { useState, useEffect, useMemo, useRef } from "react";
import { FiSave } from "react-icons/fi";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import Loader from "../../../common/Loader";
import {
  useContentPage,
  useUpdateContentPage,
  useCreateContentPage,
} from "../../../queries/contentPages";
import { usePermission } from "../../../hooks/usePermission";

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, 4, false] }],
    [{ font: [] }],
    [{ size: ["small", false, "large", "huge"] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ script: "sub" }, { script: "super" }],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ indent: "-1" }, { indent: "+1" }],
    [{ align: [] }],
    ["blockquote", "code-block"],
    ["link", "image"],
    ["clean"],
  ],
};

const readOnlyModules = {
  toolbar: false,
};

// 🔥 Server ko bhejne ke liye HTML cleaner
const cleanHtml = (html) => {
  if (!html) return "";
  return html
    .replace(/<span[^>]*style="[^"]*"[^>]*>/g, "")
    .replace(/<\/span>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .replace(/>\s+</g, "><")
    .trim();
};

// 🔥 Comparison ke liye — sirf plain text (tags/formatting ignore)
const htmlToText = (html) => {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
};

const TermsSettingsTab = () => {
  const { can, isLoading: permLoading } = usePermission();

  const canManage = can("settings", "manage");

  const { data: response, isLoading } = useContentPage("terms_and_conditions", {
    enabled: can("settings", "view"),
  });

  const apiData = response?.data || response;
  const updateMutation = useUpdateContentPage();
  const createMutation = useCreateContentPage();

  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isQuillReady, setIsQuillReady] = useState(false);
  const [, setBaselineTick] = useState(0);

  // 🔥 Local baseline — save ke baad server refetch se pehle bhi compare sahi
  const baselineRef = useRef(null);

  useEffect(() => {
    if (apiData) {
      const initialContent = apiData.content || "";
      setContent(initialContent);
      baselineRef.current = htmlToText(initialContent);
      setIsQuillReady(true);
    }
  }, [apiData]);

  const hasChanged = useMemo(() => {
    if (!canManage) return false;
    if (baselineRef.current === null) return false;
    return htmlToText(content) !== baselineRef.current;
  }, [content, canManage]);

  if (permLoading || isLoading || !isQuillReady) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-ink-100 bg-surface">
        <Loader />
      </div>
    );
  }

  // 🔥 FIXED handleSave — baseline + state sync
  const handleSave = async () => {
    if (!canManage) return;
    setIsSaving(true);

    try {
      const cleanedContent = cleanHtml(content);

      const formData = new FormData();
      formData.append("key", "terms_and_conditions");
      formData.append("heading", apiData?.heading || "Terms and Conditions");
      formData.append("content", cleanedContent);

      if (apiData?.id) {
        formData.append("_method", "PUT");
        await updateMutation.mutateAsync({ id: apiData.id, payload: formData });
      } else {
        await createMutation.mutateAsync(formData);
      }

      // 🔥 Save success — baseline update + content sync
      baselineRef.current = htmlToText(cleanedContent);
      setContent(cleanedContent);
      setBaselineTick((t) => t + 1);
    } catch (err) {
      console.error("[TermsSettingsTab] save error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg border border-ink-100 bg-surface">
        <div className="px-5 py-5 sm:px-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <label className="text-[13px] font-medium text-ink-800">
                Terms and Conditions Content
              </label>
            </div>

            <div
              className={`quill-wrapper overflow-hidden rounded-lg border border-form-border bg-form-bg ${!canManage ? "opacity-80 pointer-events-none" : ""}`}
              style={{ "--quill-min-height": "300px" }}
            >
              <ReactQuill
                theme="snow"
                value={content}
                onChange={(val) => canManage && setContent(val)}
                modules={canManage ? quillModules : readOnlyModules}
                readOnly={!canManage}
                placeholder="Write your terms and conditions here..."
              />
            </div>
          </div>

          {canManage && (hasChanged || isSaving) && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || !content}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isSaving
                    ? "cursor-wait bg-ink-100 text-ink-500"
                    : "cursor-pointer bg-brand-600 text-surface hover:bg-brand-700"
                }`}
              >
                {isSaving ? (
                  <>
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-ink-400 border-t-transparent" />
                    Saving
                  </>
                ) : (
                  <>
                    <FiSave className="h-3.5 w-3.5" />
                    Save
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {canManage && hasChanged && !isSaving && (
        <div className="pointer-events-none sticky bottom-4 z-10 flex justify-end">
          <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-ink-200 bg-surface px-3 py-2 shadow-md">
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded bg-warn-100 px-1 text-[11px] font-bold tabular-nums text-warn-800">
              1
            </span>
            <span className="text-xs font-medium text-ink-700">
              unsaved change
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default TermsSettingsTab;
