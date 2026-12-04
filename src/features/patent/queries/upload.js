// // src/features/patent/queries/upload.js

// import { useMutation } from "@tanstack/react-query";
// import { api } from "../../../lib/axios";

// export const useEditorImageUpload = () => {
//     return useMutation({
//         mutationFn: async (file) => {
//             const formData = new FormData();
//             formData.append("image", file);

//             // ✅ Backend ka actual path: /admin/uploads/editor-image
//             const res = await api.post("/admin/uploads/editor-image", formData);

//             return res.data.data;
//         },
//     });
// };