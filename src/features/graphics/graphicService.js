import api from "../../services/api";

/* ============================
   PUBLIC — FETCH
============================ */
export const fetchCategories = async () => {
  const res = await api.get("/category-grahpics/categories");
  return res.data.data;
};

export const fetchCategoriesWithGraphics = async () => {
  const res = await api.get(
    "/category-grahpics/categories/with-graphics"
  );
  return res.data.data;
};

/* ============================
   ADMIN — FETCH
============================ */
export const fetchAllCategoriesAdmin = async () => {
  const res = await api.get(
    "/category-grahpics/admin/categories"
  );
  return res.data.data;
};

export const fetchCategoryByPublicId = async (
  categoryPublicId
) => {
  const res = await api.get(
    `/category-grahpics/admin/category/${categoryPublicId}`
  );
  return res.data.data;
};

export const fetchCategoryStats = async () => {
  const res = await api.get(
    "/category-grahpics/admin/category/stats"
  );
  return res.data.data;
};

/* ============================
   ADMIN — UPLOAD GRAPHICS
============================ */
export const uploadGraphics = async ({
  categoryPublicId,
  files,
}) => {
  const formData = new FormData();
  formData.append("categoryPublicId", categoryPublicId);
  files.forEach((f) => formData.append("images", f));

  const res = await api.post(
    "/category-grahpics/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return res.data;
};

/* ============================
   ADMIN — DELETE GRAPHICS
============================ */
export const deleteGraphic = async (graphicPublicId) => {
  const res = await api.delete(
    `/category-grahpics/delete/${graphicPublicId}`
  );
  return res.data;
};

export const bulkDeleteGraphics = async (
  graphicPublicIds
) => {
  const res = await api.post(
    "/category-grahpics/delete-bulk",
    { graphicPublicIds }
  );
  return res.data;
};

/* ============================
   ADMIN — CATEGORY STATUS
============================ */
export const toggleCategoryStatus = async (
  categoryPublicId
) => {
  const res = await api.patch(
    `/category-grahpics/admin/category/toggle/${categoryPublicId}`
  );
  return res.data;
};

export const setCategoryStatus = async (
  categoryPublicId,
  isActive
) => {
  const res = await api.patch(
    `/category-grahpics/admin/category/set-status/${categoryPublicId}`,
    { isActive }
  );
  return res.data;
};

export const bulkUpdateCategoryStatus = async ({
  categoryPublicIds,
  isActive,
}) => {
  const res = await api.patch(
    "/category-grahpics/admin/category/bulk-status",
    { categoryPublicIds, isActive }
  );
  return res.data;
};
