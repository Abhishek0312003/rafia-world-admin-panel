import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import Login from "../pages/Auth/Login";
import Dashboard from "../pages/Dashboard";
import Graphics from "../pages/Graphic/Graphic";
import Categories from "../pages/Categories/Categories";
import FabricQueries from "../pages/Product/Queries/FabricQueries";
import AllAdmin from "../pages/AllAdmins/AllAdmin";
import MyProfile from "../pages/MyProfile/MyProfile";
import PPWovenBags from "../pages/Product/Queries/ppWovenBags";
import AdminLayout from "../components/AdminLayout";
import ProtectedRoute from "../components/ProtectedRoute";
import Notification from "../pages/Notification/Notification";
import QueriesControl from "../pages/Product/QueriesControl/QueriesControl";
import QueryControlDetails from "../pages/Product/QueriesControl/QueryContorlDetials/QueryControlDetails";
import AssignSellers from "../pages/Product/QueriesControl/QueryContorlDetials/AssignSellers";
import QuotationControl from "../pages/QuotationControl/QuotationControl";
import JumboBags from "../pages/Product/Queries/JumboBags";
import CarryBags from "../pages/Product/Queries/CarryBags";
import Tarpaulin from "../pages/Product/Queries/Tarpaulin";
import Liner from "../pages/Product/Queries/Liner";
// Import more query pages as needed
// import JumboBags from "../pages/Product/Queries/JumboBags";
// import CarryBags from "../pages/Product/Queries/CarryBags";
// import Tarpaulin from "../pages/Product/Queries/Tarpaulin";

export default function AppRouter() {
  const { accessToken } = useSelector((s) => s.auth);

  return (
    <BrowserRouter>
      <Routes>
        {/* ================= LOGIN ================= */}
        <Route
          path="/"
          element={
            accessToken ? (
              <Navigate to="/admin/dashboard" replace />
            ) : (
              <Login />
            )
          }
        />

        {/* ================= ADMIN ================= */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* Default */}
          <Route index element={<Navigate to="dashboard" replace />} />

          {/* Core */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="graphics" element={<Graphics />} />
          <Route path="categories" element={<Categories />} />

          {/* ================= PRODUCT QUERIES ================= */}
          <Route path="products/queries/fabric" element={<FabricQueries />} />
          <Route path="products/queries/pp-woven-bags" element={<PPWovenBags />} />
          <Route path="products/queries/jumbo-bags" element={<JumboBags />} />
    
          <Route path="products/queries/carry-bags" element={<CarryBags />} />
          <Route path="products/queries/tarpaulin" element={<Tarpaulin />} /> 

          <Route path="products/queries/liner" element={<Liner />} /> 
          
          {/* ================= QUERIES MANAGEMENT ================= */}
          <Route path="queries-control" element={<QueriesControl />} />
          <Route path="Quotation-control" element={<QuotationControl/>} />
          <Route path="/admin/queries-control/:qcId" element={<QueryControlDetails />} />
          <Route
  path="queries/:qcId/assign-sellers"
  element={<AssignSellers />}
/>
          
          {/* ================= NOTIFICATIONS ================= */}
          <Route path="notifications" element={<Notification />} />

          {/* ================= ADMIN CONTROL ================= */}
          <Route path="all-admins" element={<AllAdmin />} />

          {/* ================= SETTINGS ================= */}
          <Route path="profile" element={<MyProfile />} />

          {/* Fallback inside admin */}
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Global fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}