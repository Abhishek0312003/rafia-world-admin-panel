import api from "../../services/api";

/* ============================
   FETCH ALL LINER QUERIES (ADMIN)
============================ */
export const fetchAllLinerQueries = async () => {
  const res = await api.get("/liner/admin/all");
  return res.data.data;
};

/* ============================
   REVIEW LINER QUERY (ADMIN)
============================ */
export const reviewLinerQuery = async ({ id, Reason }) => {
  const res = await api.patch(
    `/liner/admin/review/${id}`,
    {
      Reason
    }
  );

  return res.data;
};

/* ============================
   ACCEPT LINER QUERY (ADMIN)
============================ */
export const acceptLinerQuery = async (id) => {
  const res = await api.patch(
    `/liner/admin/accept/${id}`
  );

  return res.data;
};

/* ============================
   DELETE LINER QUERY (ADMIN FORCE)
============================ */
export const deleteLinerQueryAdmin = async (id) => {
  const res = await api.patch(
    `/liner/admin/delete/${id}`
  );

  return res.data;
};
