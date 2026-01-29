import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../features/auth/authSlice";
import useAuth from "../hooks/useAuth";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import {
  FaBars,
  FaTimes,
  FaChevronDown,
  FaChevronUp,
  FaBox,
  FaCogs,
  FaUserCircle,
  FaSignOutAlt,
  FaPalette,
  FaTags,
  FaUsersCog,
  FaBell,
  FaClipboardCheck,
} from "react-icons/fa";
import logo from "../assets/logo2.png";
/* 🔔 ADMIN NOTIFICATION SERVICE */
import { fetchAdminNotifications } from "../features/notification/notificationService";

export default function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { admin } = useAuth();

  const [openProducts, setOpenProducts] = useState(false);
  const [openQueriesManagement, setOpenQueriesManagement] = useState(false);
  const [openControl, setOpenControl] = useState(false);
  const [openSettings, setOpenSettings] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [mobileQueriesManagementOpen, setMobileQueriesManagementOpen] = useState(false);
  const [mobileControlOpen, setMobileControlOpen] = useState(false);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);

  const [unreadCount, setUnreadCount] = useState(0);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 flex items-center gap-2
     ${
       isActive
         ? "bg-[#4b2e1a] text-white shadow-md shadow-[#4b2e1a]/20"
         : "text-[#4b2e1a] hover:bg-[#f3e9df]"
     }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all
     ${
       isActive
         ? "bg-[#4b2e1a] text-white"
         : "text-[#4b2e1a] hover:bg-[#f3e9df]"
     }`;

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileProductsOpen(false);
    setMobileQueriesManagementOpen(false);
    setMobileControlOpen(false);
    setMobileSettingsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const loadUnreadCount = async () => {
      try {
        const res = await fetchAdminNotifications({ page: 1, limit: 1 });
        setUnreadCount(res?.unreadCount || 0);
      } catch (err) {
        setUnreadCount(0);
      }
    };
    loadUnreadCount();
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#fcfaf8] flex flex-col font-sans">
      {/* ================= HEADER ================= */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/90 backdrop-blur-md sticky top-0 z-50 border-b border-[#efe6dc] shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              className="md:hidden p-2 rounded-xl bg-[#f3e9df] text-[#4b2e1a]"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>

            <div className="flex flex-col">
              <img src={logo} alt="Logo" className="h-8 sm:h-10 md:h-12 w-auto object-contain" />
              <span className="text-[9px] tracking-[0.3em] text-[#8d6e4b] font-bold uppercase ml-1">
                Admin Panel
              </span>
            </div>
          </div>

          {/* ================= DESKTOP NAV ================= */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/admin/dashboard" className={linkClass}>
              Dashboard
            </NavLink>

            {/* Products Dropdown */}
            <div className="relative" onMouseEnter={() => setOpenProducts(true)} onMouseLeave={() => setOpenProducts(false)}>
              <button className="px-4 py-2 rounded-xl text-sm font-bold text-[#4b2e1a] hover:bg-[#f3e9df] flex items-center gap-1 transition-colors">
                Products <FaChevronDown className={`text-[10px] transition-transform ${openProducts ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {openProducts && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute left-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#efe6dc] overflow-hidden py-2">
                    <div className="px-4 py-2 text-[10px] font-black tracking-widest text-[#8d6e4b]/50">QUERIES BY CATEGORY</div>
                    {["FABRIC", "PP-WOVEN-BAGS", "JUMBO-BAGS", "CARRY-BAGS", "TARPAULIN", "LINER"].map((cat) => (
                      <NavLink key={cat} to={`/admin/products/queries/${cat.toLowerCase()}`} className="block px-4 py-2 text-sm font-semibold text-[#4b2e1a] hover:bg-[#fdf4ec] transition-colors">
                        {cat.replace(/-/g, ' ')}
                      </NavLink>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Queries Management */}
            <div className="relative" onMouseEnter={() => setOpenQueriesManagement(true)} onMouseLeave={() => setOpenQueriesManagement(false)}>
              <button className="px-4 py-2 rounded-xl text-sm font-bold text-[#4b2e1a] hover:bg-[#f3e9df] flex items-center gap-1">
                Management <FaChevronDown className="text-[10px]" />
              </button>
              <AnimatePresence>
                {openQueriesManagement && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute left-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#efe6dc] overflow-hidden py-2">
                    <NavLink to="/admin/queries-control" className="block px-4 py-2 text-sm font-semibold text-[#4b2e1a] hover:bg-[#fdf4ec]">Queries Control</NavLink>
                    <NavLink to="/admin/quotation-control" className="block px-4 py-2 text-sm font-semibold text-[#4b2e1a] hover:bg-[#fdf4ec]">Quotation Control</NavLink>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Control Dropdown */}
            <div className="relative" onMouseEnter={() => setOpenControl(true)} onMouseLeave={() => setOpenControl(false)}>
              <button className="px-4 py-2 rounded-xl text-sm font-bold text-[#4b2e1a] hover:bg-[#f3e9df] flex items-center gap-1">
                Control <FaChevronDown className="text-[10px]" />
              </button>
              <AnimatePresence>
                {openControl && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-[#efe6dc] overflow-hidden py-2">
                    <NavLink to="/admin/graphics" className="flex items-center gap-3 px-4 py-2 text-sm font-semibold text-[#4b2e1a] hover:bg-[#fdf4ec]"><FaPalette className="text-xs opacity-60" /> Graphics</NavLink>
                    <NavLink to="/admin/categories" className="flex items-center gap-3 px-4 py-2 text-sm font-semibold text-[#4b2e1a] hover:bg-[#fdf4ec]"><FaTags className="text-xs opacity-60" /> Categories</NavLink>
                    <NavLink to="/admin/all-admins" className="flex items-center gap-3 px-4 py-2 text-sm font-semibold text-[#4b2e1a] hover:bg-[#fdf4ec]"><FaUsersCog className="text-xs opacity-60" /> Admin Controls</NavLink>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 🔔 NOTIFICATIONS */}
            <button
              onClick={() => navigate("/admin/notifications")}
              className={`relative mx-2 p-2.5 rounded-xl transition-all ${location.pathname === '/admin/notifications' ? 'bg-[#4b2e1a] text-white' : 'bg-[#f3e9df] text-[#4b2e1a] hover:scale-105'}`}
            >
              <FaBell className="text-lg" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-black h-5 w-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            <button onClick={handleLogout} className="ml-2 bg-red-50 text-red-600 border border-red-100 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-600 hover:text-white transition-all flex items-center gap-2">
              <FaSignOutAlt /> Logout
            </button>
          </nav>

          <button onClick={handleLogout} className="md:hidden bg-red-100 text-red-600 p-2.5 rounded-xl">
            <FaSignOutAlt />
          </button>
        </div>

        {/* ================= MOBILE MENU ================= */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="md:hidden bg-white border-t border-[#efe6dc] overflow-hidden">
              <div className="p-4 space-y-2">
                <NavLink to="/admin/dashboard" className={mobileLinkClass}>Dashboard</NavLink>
                
                <button onClick={() => setMobileProductsOpen(!mobileProductsOpen)} className="w-full flex items-center justify-between px-4 py-3 text-[#4b2e1a] font-bold bg-[#fcfaf8] rounded-xl">
                  <div className="flex items-center gap-3"><FaBox /> Products</div>
                  {mobileProductsOpen ? <FaChevronUp /> : <FaChevronDown />}
                </button>
                {mobileProductsOpen && (
                  <div className="pl-10 space-y-1">
                    {["FABRIC", "PP-WOVEN-BAGS", "JUMBO-BAGS", "CARRY-BAGS", "TARPAULIN"].map(item => (
                      <NavLink key={item} to={`/admin/products/queries/${item.toLowerCase()}`} className="block py-2 text-sm font-semibold text-[#8d6e4b]">{item}</NavLink>
                    ))}
                  </div>
                )}

                <button onClick={() => setMobileQueriesManagementOpen(!mobileQueriesManagementOpen)} className="w-full flex items-center justify-between px-4 py-3 text-[#4b2e1a] font-bold bg-[#fcfaf8] rounded-xl">
                  <div className="flex items-center gap-3"><FaClipboardCheck /> Management</div>
                  {mobileQueriesManagementOpen ? <FaChevronUp /> : <FaChevronDown />}
                </button>
                {mobileQueriesManagementOpen && (
                  <div className="pl-10 space-y-1">
                    <NavLink to="/admin/queries-control" className="block py-2 text-sm font-semibold text-[#8d6e4b]">Queries-Control</NavLink>
                    <NavLink to="/admin/quotation-control" className="block py-2 text-sm font-semibold text-[#8d6e4b]">Quotation-Control</NavLink>
                  </div>
                )}

                <button onClick={handleLogout} className="w-full mt-4 bg-red-600 text-white px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-3 shadow-lg shadow-red-200">
                  <FaSignOutAlt /> Sign Out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ================= CONTENT ================= */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-[#efe6dc] p-4 sm:p-8 min-h-[75vh]"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="text-center py-8">
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#8d6e4b]/40 uppercase">
          © {new Date().getFullYear()} Rafia World • Excellence in Packaging
        </p>
      </footer>
    </div>
  );
}