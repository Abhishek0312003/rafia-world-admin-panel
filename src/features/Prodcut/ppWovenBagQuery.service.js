import api from "../../services/api";

/* ============================
   FETCH ALL PP WOVEN BAG QUERIES (ADMIN)
============================ */
export const fetchAllPPWovenBagQueries = async () => {
  const res = await api.get("/pp-woven-bags/admin/all");
  return res.data.data;
};

/* ============================
   REVIEW PP WOVEN BAG QUERY (ADMIN)
============================ */
export const reviewPPWovenBagQuery = async ({ id, Reason }) => {
  const res = await api.patch(
    `/pp-woven-bags/admin/review/${id}`,
    {
      Reason
    }
  );

  return res.data;
};

/* ============================
   ACCEPT PP WOVEN BAG QUERY (ADMIN)
============================ */
export const acceptPPWovenBagQuery = async (id) => {
  const res = await api.patch(
    `/pp-woven-bags/admin/accept/${id}`
  );

  return res.data;
};

/* ============================
   DELETE PP WOVEN BAG QUERY (ADMIN FORCE)
============================ */
export const deletePPWovenBagQueryAdmin = async (id) => {
  const res = await api.patch(
    `/pp-woven-bags/admin/delete/${id}`
  );

  return res.data;
};
