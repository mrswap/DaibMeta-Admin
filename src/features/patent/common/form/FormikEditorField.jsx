// src/features/patent/common/form/FormikEditorField.jsx

import React, { useCallback, useEffect, useMemo, useRef, memo } from "react";
import { Field } from "formik";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import imageCompression from "browser-image-compression";

const MAX_IMAGE_SIZE_MB = 10; // raw file max (compress hone se pehle)

const FORMATS = [
  "header",
  "font",
  "size",
  "bold",
  "italic",
  "underline",
  "strike",
  "color",
  "background",
  "script",
  "list",
  "indent",
  "align",
  "blockquote",
  "code-block",
  "link",
  "image",
];

const TOOLBAR_CONTAINER = [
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
];

const LOADING_GIF =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const FormikEditorField = ({
  name,
  label,
  placeholder = "Write something...",
  required = false,
  className = "",
  minHeight = 200,
}) => {
  const quillRef = useRef(null);
  const debounceRef = useRef(null);
  const lastEmittedRef = useRef("");

  // ==================== MULTIPLE IMAGE UPLOAD HANDLER ====================
  const imageHandler = useCallback(() => {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    input.setAttribute("multiple", "true"); // 🔥 MULTIPLE IMAGES ALLOW

    input.click();

    input.onchange = async () => {
      const files = Array.from(input.files || []);
      if (!files.length) return;

      const quill = quillRef.current?.getEditor();
      if (!quill) return;

      // Har file ko ek-ek karke process karo
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          alert(`Skipping ${file.name}: Not a valid image.`);
          continue;
        }

        if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
          alert(
            `Skipping ${file.name}: File is larger than ${MAX_IMAGE_SIZE_MB}MB.`,
          );
          continue;
        }

        // Insert Loading GIF first at current selection
        const range = quill.getSelection(true) || { index: quill.getLength() };
        const loadingIndex = range.index;

        quill.insertEmbed(loadingIndex, "image", LOADING_GIF);
        quill.setSelection(loadingIndex + 1);

        try {
          // Compress
          const compressed = await imageCompression(file, {
            maxSizeMB: 0.25,
            maxWidthOrHeight: 1000,
            useWebWorker: true,
            initialQuality: 0.8,
          });

          // Convert to Base64
          const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(compressed);
          });

          // Replace Loading GIF with actual Base64 Image
          // Note: Hum same loadingIndex use karenge, jisse ek ke baad ek image attach hoti jayegi
          quill.deleteText(loadingIndex, 1);
          quill.insertEmbed(loadingIndex, "image", base64);
          quill.setSelection(loadingIndex + 1);
        } catch (err) {
          console.error("Image compression failed:", err);
          // Remove loading GIF if error occurs
          quill.deleteText(loadingIndex, 1);
          alert(`Image compress failed for ${file.name}. Try another image.`);
        }
      }
    };
  }, []);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: TOOLBAR_CONTAINER,
        handlers: { image: imageHandler },
      },
    }),
    [imageHandler],
  );

  useEffect(
    () => () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    },
    [],
  );

  return (
    <Field name={name}>
      {({ field, form, meta }) => {
        const incoming = field.value ?? "";

        if (quillRef.current && incoming !== lastEmittedRef.current) {
          const quill = quillRef.current.getEditor();
          if (quill) {
            const normalizedIncoming =
              incoming === "" ? "<p><br></p>" : incoming;
            if (normalizedIncoming !== quill.root.innerHTML) {
              const sel = quill.getSelection();
              quill.setContents(
                quill.clipboard.convert({ html: normalizedIncoming }),
                "silent",
              );
              if (sel) quill.setSelection(sel.index);
            }
          }
          lastEmittedRef.current = incoming;
        }

        const handleChange = (html) => {
          lastEmittedRef.current = html;
          if (debounceRef.current) clearTimeout(debounceRef.current);
          debounceRef.current = setTimeout(() => {
            form.setFieldValue(name, html);
          }, 200);
        };

        const handleBlur = () => {
          if (debounceRef.current) {
            clearTimeout(debounceRef.current);
            debounceRef.current = null;
            form.setFieldValue(name, lastEmittedRef.current);
          }
          form.setFieldTouched(name, true);
        };

        return (
          <div className={className}>
            {label && (
              <label className="mb-1.5 block text-sm font-medium text-form-label">
                {label}
                {required && (
                  <span className="ml-0.5 text-form-required">*</span>
                )}
              </label>
            )}

            <div
              className="quill-wrapper overflow-hidden rounded-lg border border-form-border bg-form-bg"
              style={{ "--quill-min-height": `${minHeight}px` }}
            >
              <ReactQuill
                ref={quillRef}
                theme="snow"
                defaultValue={incoming}
                onChange={handleChange}
                onBlur={handleBlur}
                modules={modules}
                formats={FORMATS}
                placeholder={placeholder}
              />
            </div>

            {meta.touched && meta.error && (
              <p className="mt-1 text-xs text-form-error">{meta.error}</p>
            )}
          </div>
        );
      }}
    </Field>
  );
};

export default memo(FormikEditorField);
