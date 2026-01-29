import api from "../services/api";

/* ============================================================
   UPLOAD QUOTATION AGAINST QUERY (ADMIN)
   - multipart/form-data
   - PDFs + notes
============================================================ */
export const uploadQuotationAgainstQuery = async (formData) => {
  const res = await api.post(
    "/admin/quotation/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return res.data;
};

/* ============================================================
   SEND PARTICULAR QUOTATION TO BUYER (ADMIN)
============================================================ */
export const getQueryQuotationSnapshot = async (
  queryIdentifier,
  quotationPublicId
) => {
  if (!queryIdentifier || !quotationPublicId) {
    throw new Error("Query ID and Quotation ID are required");
  }

  const res = await api.get(
    `/admin/quotation/snapshot/${queryIdentifier}/${quotationPublicId}`
  );

  return res.data;
};

/* ============================================================
   DELETE PARTICULAR QUOTATION (ADMIN) ✅
============================================================ */
export const deleteQuotationAgainstQuery = async (
  queryIdentifier,
  quotationPublicId
) => {
  if (!queryIdentifier || !quotationPublicId) {
    throw new Error("Query ID and Quotation ID are required");
  }

  const res = await api.delete(
    `/admin/quotation/${queryIdentifier}/${quotationPublicId}`
  );

  return res.data;
};
