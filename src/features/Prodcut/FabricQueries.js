import api from "../../services/api";

/* ============================
   FETCH ALL FABRIC QUERIES (ADMIN)
============================ */
export const fetchAllFabricQueries = async () => {
  const res = await api.get("/fabric/admin/all");
  return res.data.data;
};

/* ============================
   REVIEW FABRIC QUERY (ADMIN)
============================ */
export const reviewFabricQuery = async ({
  id,
  Reason = [],
  AnyOtherReason = [],
}) => {
  const res = await api.patch(
    `/fabric/admin/review/${id}`,
    {
      Reason,
      AnyOtherReason,
    }
  );

  return res.data;
};

/* ============================
   ACCEPT FABRIC QUERY (ADMIN)
============================ */
export const acceptFabricQuery = async (id) => {
  const res = await api.patch(
    `/fabric/admin/accept/${id}`
  );

  return res.data;
};

/* ============================
   DELETE FABRIC QUERY (ADMIN FORCE)
============================ */
export const deleteFabricQueryAdmin = async ({
  id,
  Reason = [],
  AnyOtherReason = [],
}) => {
  const res = await api.patch(
    `/fabric/admin/delete/${id}`,
    {
      Reason,
      AnyOtherReason,
    }
  );

  return res.data;
};
