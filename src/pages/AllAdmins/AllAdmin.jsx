import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FaSearch, 
  FaFilter, 
  FaUser, 
  FaUserCheck, 
  FaUserTimes, 
  FaSync,
  FaPlus,
  FaEye,
  FaEyeSlash,
  FaCamera
} from "react-icons/fa";
import {
  getAllAdmins,
  toggleAdminStatus,
  createAdminByAdmin,
} from "../../features/auth/authService";

/* ============================
   FALLBACK IMAGE & HELPERS
============================ */
import fallbackImage from "../../assets/fallbackimg_with_background.png";

const forceCloudinaryJpg = (url) => {
  if (!url) return null;
  if (!url.includes("res.cloudinary.com")) return url;
  if (url.includes("/upload/f_jpg")) return url;
  return url.replace("/upload/", "/upload/f_jpg,q_auto/");
};

/* ============================
   ANIMATION VARIANTS
============================ */
const fadeUp = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } }
};

export default function AllAdmin() {
  const { admin: currentAdmin } = useSelector((state) => state.auth);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  
  // Create Admin States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");
  
  // Form States
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(fallbackImage);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const res = await getAllAdmins();
      // Filter current user
      const list = res.data || [];
      const filtered = currentAdmin?.AdminPublicId 
        ? list.filter(a => a.AdminPublicId !== currentAdmin.AdminPublicId)
        : list;
      setAdmins(filtered);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load admins");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchAdmins(); }, []);

  const handleToggleStatus = async (adminPublicId, currentStatus) => {
    try {
      setUpdatingId(adminPublicId);
      await toggleAdminStatus(adminPublicId, !currentStatus);
      setAdmins(prev => prev.map(a => a.AdminPublicId === adminPublicId ? { ...a, IsActive: !currentStatus } : a));
    } catch (err) {
      alert("Status update failed.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) return setCreateError("Passwords do not match");

    try {
      setCreatingAdmin(true);
      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("email", email.toLowerCase());
      formData.append("password", password);
      if (profileImage) formData.append("profileImage", profileImage);

      const res = await createAdminByAdmin(formData);
      setAdmins(prev => [res.data, ...prev]);
      setCreateSuccess("Admin created successfully!");
      setTimeout(() => handleCloseModal(), 2000);
    } catch (err) {
      setCreateError(err?.response?.data?.message || "Creation failed");
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setProfileImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setFullName(""); setEmail(""); setPassword(""); setConfirmPassword("");
    setProfileImage(null); setPreviewImage(fallbackImage);
    setCreateError(""); setCreateSuccess("");
  };

  const filteredAdmins = admins.filter(a => {
    const matchesSearch = a.FullName?.toLowerCase().includes(searchTerm.toLowerCase()) || a.Email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || (statusFilter === "active" ? a.IsActive : !a.IsActive);
    return matchesSearch && matchesStatus;
  });

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f6f2eb]">
      <div className="h-12 w-12 rounded-full border-4 border-[#4b2e1a]/10 border-t-[#4b2e1a] animate-spin" />
      <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-[#8b7355]">Syncing Admin Vault...</p>
    </div>
  );

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUp} className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 pt-10">
      
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-1 bg-[#4b2e1a] rounded-full"></div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8b7355]">Personnel Management</span>
          </div>
          <h1 className="text-4xl font-black text-[#4b2e1a] tracking-tight">System Administrators</h1>
          <p className="text-gray-500 font-medium">Manage access levels and operational status for admin personnel.</p>
        </div>
        
        <div className="flex gap-3">
          <button onClick={() => setRefreshing(true) || fetchAdmins()} className="p-4 bg-white border-2 border-gray-100 rounded-2xl hover:border-[#4b2e1a]/20 transition-all">
            <FaSync className={refreshing ? "animate-spin" : ""} />
          </button>
          <button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2 px-6 py-4 bg-[#4b2e1a] text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-[#4b2e1a]/20 hover:bg-[#3a2314] transition-all">
            <FaPlus /> New Admin
          </button>
        </div>
      </header>

      {/* STATS OVERVIEW */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <StatCard label="Total Staff" value={admins.length} icon={<FaUser />} color="text-[#4b2e1a]" />
        <StatCard label="Active Status" value={admins.filter(a=>a.IsActive).length} icon={<FaUserCheck />} color="text-emerald-600" />
        <StatCard label="Suspended" value={admins.filter(a=>!a.IsActive).length} icon={<FaUserTimes />} color="text-rose-600" />
      </div>

      {/* FILTERS BAR */}
      <div className="bg-white rounded-[2rem] p-4 mb-8 border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <FaSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" placeholder="Search by name or email..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-gray-50 border-2 border-transparent rounded-2xl pl-12 pr-5 py-3.5 text-sm font-bold focus:bg-white focus:border-[#4b2e1a] transition-all"
          />
        </div>
        <div className="flex bg-gray-50 p-1.5 rounded-2xl border-2 border-transparent">
          {["all", "active", "inactive"].map(f => (
            <button key={f} onClick={() => setStatusFilter(f)} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${statusFilter === f ? "bg-[#4b2e1a] text-white shadow-lg" : "text-gray-400 hover:text-[#4b2e1a]"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* ADMIN TABLE */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="p-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Personnel</th>
              <th className="p-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Contact Email</th>
              <th className="p-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Status</th>
              <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredAdmins.map((admin, idx) => (
              <motion.tr key={admin.AdminPublicId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }} className="hover:bg-gray-50/50 transition-all">
                <td className="p-6">
                  <div className="flex items-center gap-4">
                    <img 
                      src={forceCloudinaryJpg(admin.ProfilePicUrl) || fallbackImage} 
                      className="w-12 h-12 rounded-full object-cover border-2 border-gray-100" alt="" 
                    />
                    <div>
                      <p className="text-base font-black text-[#4b2e1a]">{admin.FullName}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">Public ID: {admin.AdminPublicId}</p>
                    </div>
                  </div>
                </td>
                <td className="p-6">
                  <span className="text-sm font-bold text-[#8b7355]">{admin.Email}</span>
                </td>
                <td className="p-6">
                  <span className={`inline-flex px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${admin.IsActive ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-rose-50 text-rose-600 border-rose-100"}`}>
                    {admin.IsActive ? "Operational" : "Suspended"}
                  </span>
                </td>
                <td className="p-6 text-right">
                  <button 
                    disabled={updatingId === admin.AdminPublicId}
                    onClick={() => handleToggleStatus(admin.AdminPublicId, admin.IsActive)}
                    className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${admin.IsActive ? "bg-white border-2 border-rose-100 text-rose-600 hover:bg-rose-50" : "bg-[#4b2e1a] text-white shadow-lg"}`}
                  >
                    {updatingId === admin.AdminPublicId ? "Syncing..." : admin.IsActive ? "Suspend" : "Activate"}
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        {filteredAdmins.length === 0 && (
          <div className="p-20 text-center text-gray-400 text-xs font-bold uppercase tracking-widest">No personnel records found.</div>
        )}
      </div>

      {/* CREATE MODAL */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={handleCloseModal} className="absolute inset-0 bg-[#4b2e1a]/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden">
              <div className="p-8">
                <h3 className="text-2xl font-black text-[#4b2e1a] mb-6 tracking-tight">Initialize New Admin</h3>
                
                {createError && <p className="mb-4 text-xs font-bold text-rose-600 bg-rose-50 p-3 rounded-xl border border-rose-100">{createError}</p>}
                {createSuccess && <p className="mb-4 text-xs font-bold text-emerald-600 bg-emerald-50 p-3 rounded-xl border border-emerald-100">{createSuccess}</p>}

                <form onSubmit={handleCreateAdmin} className="space-y-4">
                  <div className="flex flex-col items-center mb-6">
                    <div className="relative group cursor-pointer">
                      <img src={previewImage} className="w-24 h-24 rounded-full object-cover border-4 border-gray-50 shadow-inner" alt="" />
                      <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        <FaCamera className="text-white" />
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                      </label>
                    </div>
                    <span className="mt-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Profile Image</span>
                  </div>

                  <InputGroup label=" Full Name" value={fullName} onChange={setFullName} placeholder="John Doe" />
                  <InputGroup label="System Email" type="email" value={email} onChange={setEmail} placeholder="admin@system.com" />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <PasswordGroup label="Password" value={password} onChange={setPassword} show={showPassword} toggle={() => setShowPassword(!showPassword)} />
                    <PasswordGroup label="Confirm Password" value={confirmPassword} onChange={setConfirmPassword} show={showConfirmPassword} toggle={() => setShowConfirmPassword(!showConfirmPassword)} />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button type="button" onClick={handleCloseModal} className="flex-1 py-4 text-[11px] font-black uppercase tracking-widest text-gray-400 hover:text-[#4b2e1a]">Cancel</button>
                    <button type="submit" disabled={creatingAdmin} className="flex-1 bg-[#4b2e1a] text-white py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-[#4b2e1a]/20">
                      {creatingAdmin ? "Processing..." : "Grant Access"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}

/* ============================
   SUB-COMPONENTS
============================ */
const StatCard = ({ label, value, icon, color }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-5">
    <div className={`w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-xl ${color}`}>{icon}</div>
    <div>
      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{label}</p>
      <p className="text-2xl font-black text-[#4b2e1a]">{value}</p>
    </div>
  </div>
);

const InputGroup = ({ label, type = "text", value, onChange, placeholder }) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">{label}</label>
    <input 
      type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required
      className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 text-sm font-bold focus:bg-white focus:border-[#4b2e1a] transition-all"
    />
  </div>
);

const PasswordGroup = ({ label, value, onChange, show, toggle, placeholder }) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">{label}</label>
    <div className="relative">
      <input 
        type={show ? "text" : "password"} value={value} onChange={e => onChange(e.target.value)} placeholder="••••••••" required
        className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 text-sm font-bold focus:bg-white focus:border-[#4b2e1a] transition-all"
      />
      <button type="button" onClick={toggle} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
        {show ? <FaEyeSlash size={14} /> : <FaEye size={14} />}
      </button>
    </div>
  </div>
);