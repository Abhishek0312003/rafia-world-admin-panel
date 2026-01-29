import api from "../../services/api";

/* ============================
   USER-WISE FABRIC QUERIES
============================ */
export const fetchUserWiseFabricStats = async () => {
  const res = await api.get("/admin-stats/fabric/user-wise");
  return res.data.data;
};

/* ============================
   CATEGORY-WISE DEMAND
============================ */
export const fetchCategoryWiseFabricStats = async () => {
  const res = await api.get("/admin-stats/fabric/category-wise");
  return res.data.data;
};

/* ============================
   STATUS DISTRIBUTION
============================ */
export const fetchFabricStatusStats = async () => {
  const res = await api.get("/admin-stats/fabric/status-wise");
  return res.data.data;
};

/* ============================
   TIME-BASED GROWTH
============================ */
export const fetchFabricTimeStats = async () => {
  const res = await api.get("/admin-stats/fabric/time-wise");
  return res.data.data;
};

/* ============================
   SLA / RESPONSE TIME
============================ */
export const fetchFabricResponseTimeStats = async () => {
  const res = await api.get("/admin-stats/fabric/response-time");
  return res.data.data;
};


export const fetchUsersAdmin = async (params = {}) => {
    const res = await api.get("/admin-stats/users", { params });
    return res.data;
  };