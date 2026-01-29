import api from "../../services/api";

/* ============================
   FETCH ALL CARRY BAG QUERIES (ADMIN)
============================ */
export const fetchAllCarryBagQueries = async () => {
  const res = await api.get("/carry-bags/admin/all");
  return res.data.data;
};

/* ============================
   REVIEW CARRY BAG QUERY (ADMIN)
============================ */
export const reviewCarryBagQuery = async ({ id, Reason }) => {
  const res = await api.patch(
    `/carry-bags/admin/review/${id}`,
    {
      Reason
    }
  );

  return res.data;
};

/* ============================
   ACCEPT CARRY BAG QUERY (ADMIN)
============================ */
export const acceptCarryBagQuery = async (id) => {
  const res = await api.patch(
    `/carry-bags/admin/accept/${id}`
  );

  return res.data;
};

/* ============================
   DELETE CARRY BAG QUERY (ADMIN FORCE)
============================ */
export const deleteCarryBagQueryAdmin = async (id) => {
  const res = await api.patch(
    `/carry-bags/admin/delete/${id}`
  );

  return res.data;
};
