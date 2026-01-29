import api from "../../services/api";

/* ============================
   FETCH ALL TARPAULIN QUERIES (ADMIN)
============================ */
export const fetchAllTarpaulinQueries = async () => {
  const res = await api.get("/tarpaulin/admin/all");
  return res.data.data;
};

/* ============================
   REVIEW TARPAULIN QUERY (ADMIN)
============================ */
export const reviewTarpaulinQuery = async ({ id, Reason }) => {
  const res = await api.patch(
    `/tarpaulin/admin/review/${id}`,
    {
      Reason,
    }
  );

  return res.data;
};

/* ============================
   ACCEPT TARPAULIN QUERY (ADMIN)
============================ */
export const acceptTarpaulinQuery = async (id) => {
  const res = await api.patch(
    `/tarpaulin/admin/accept/${id}`
  );

  return res.data;
};

/* ============================
   DELETE TARPAULIN QUERY (ADMIN FORCE)
============================ */
export const deleteTarpaulinQueryAdmin = async (id) => {
  const res = await api.patch(
    `/tarpaulin/admin/delete/${id}`
  );

  return res.data;
};
