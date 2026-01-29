import api from "../../services/api";

/* ============================================================
   ADMIN — FETCH ALL QUERIES CONTROL (LIST VIEW)
   - Latest first
============================================================ */
export const fetchAllQueriesControl = async () => {
  const res = await api.get(
    "/admin/all-queries-control/admin/all"
  );
  return res.data.data;
};

/* ============================================================
   ADMIN — FETCH SINGLE QUERY CONTROL DETAILS
   Supports:
   - queriesControlId (UUID)
   - QueriesControlPublicId (QC-xxx)
   - QueryPublicId (FAB-xxx / PPB-xxx)
============================================================ */
export const fetchQueryControlDetails = async (qcId) => {
  const res = await api.get(
    `/admin/all-queries-control/admin/${qcId}`
  );
  return res.data.data;
};

/* ============================================================
   ADMIN — FETCH SELLERS BY CATEGORY
   Used for:
   - Showing eligible vendors before assignment
============================================================ */
export const fetchSellersByCategory = async (categoryName) => {
    const encodedCategory = encodeURIComponent(categoryName);
  
    const res = await api.get(
      `/admin/all-queries-control/admin/sellers-by-category/${encodedCategory}`
    );
  
    return res.data;
  };

/* ============================================================
   ADMIN — ASSIGN QUERY TO SELLERS & SEND QUOTATION EMAILS
   Payload:
   {
     QueriesControlPublicId: "QC-1",
     sellerPublicIds: ["RW-SL-XXXX", "RW-SL-YYYY"]
   }
============================================================ */
export const assignQueryToSellers = async ({
  QueriesControlPublicId,
  sellerPublicIds,
}) => {
  const res = await api.post(
    "/admin/all-queries-control/admin/assign-sellers",
    {
      QueriesControlPublicId,
      sellerPublicIds,
    }
  );

  return res.data;
};
