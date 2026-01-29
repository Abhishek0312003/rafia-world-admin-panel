import api from "../../services/api";

/* ============================
   FETCH ALL JUMBO BAG QUERIES (ADMIN)
============================ */
export const fetchAllJumboBagQueries = async () => {
  const res = await api.get("/jumbo-bags/admin/all");
  return res.data.data;
};

/* ============================
   REVIEW JUMBO BAG QUERY (ADMIN)
============================ */
export const reviewJumboBagQuery = async ({ id, Reason }) => {
  const res = await api.patch(
    `/jumbo-bags/admin/review/${id}`,
    {
      Reason
    }
  );

  return res.data;
};

/* ============================
   ACCEPT JUMBO BAG QUERY (ADMIN)
============================ */
export const acceptJumboBagQuery = async (id) => {
  const res = await api.patch(
    `/jumbo-bags/admin/accept/${id}`
  );

  return res.data;
};

/* ============================
   DELETE JUMBO BAG QUERY (ADMIN FORCE)
============================ */
export const deleteJumboBagQueryAdmin = async (id) => {
  const res = await api.patch(
    `/jumbo-bags/admin/delete/${id}`
  );

  return res.data;
};
