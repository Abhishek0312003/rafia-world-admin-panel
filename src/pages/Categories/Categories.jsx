import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaCheck,
  FaTimes,
  FaToggleOn,
  FaToggleOff,
  FaLayerGroup,
} from "react-icons/fa";
import {
  fetchAllCategoriesAdmin,
  toggleCategoryStatus,
  bulkUpdateCategoryStatus,
  fetchCategoryStats,
} from "../../features/graphics/graphicService";

const BRAND = "#4b2e1a";

/* =====================
   ANIMATIONS
===================== */
const fadeUp = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35 },
  },
};

const fade = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

function Categories() {
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState(null);

  /* ============================
     DERIVED STATE (EDGE SAFE)
  ============================ */
  const selectedCategories = useMemo(
    () =>
      categories.filter((c) =>
        selected.includes(c.CategoryPublicId)
      ),
    [categories, selected]
  );

  const hasActiveSelected = selectedCategories.some((c) => c.IsActive);
  const hasInactiveSelected = selectedCategories.some((c) => !c.IsActive);

  const canActivate = hasInactiveSelected && !actionLoading;
  const canDeactivate = hasActiveSelected && !actionLoading;

  /* ============================
     LOAD
  ============================ */
  const loadData = async () => {
    try {
      setError(null);
      setLoading(true);
      const [cats, stat] = await Promise.all([
        fetchAllCategoriesAdmin(),
        fetchCategoryStats(),
      ]);
      setCategories(cats || []);
      setStats(stat || null);
      setSelected([]);
    } catch {
      setError("System was unable to synchronize category data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ============================
     ACTIONS (450ms UX PAUSE)
  ============================ */
  const withDelay = (fn) =>
    new Promise((res) =>
      setTimeout(async () => res(await fn()), 450)
    );

  const handleToggle = async (id) => {
    try {
      setActionLoading(true);
      await withDelay(() => toggleCategoryStatus(id));
      await loadData();
    } catch {
      setError("Operational failure: Toggle command rejected.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkUpdate = async (isActive) => {
    if (
      (isActive && !hasInactiveSelected) ||
      (!isActive && !hasActiveSelected)
    )
      return;

    try {
      setActionLoading(true);
      await withDelay(() =>
        bulkUpdateCategoryStatus({
          categoryPublicIds: selected,
          isActive,
        })
      );
      await loadData();
    } catch {
      setError("Batch operation failed. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  /* ============================
     SELECTION
  ============================ */
  const toggleSelect = (id) => {
    setSelected((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
    );
  };

  const toggleSelectAll = () => {
    setSelected(
      selected.length === categories.length
        ? []
        : categories.map((c) => c.CategoryPublicId)
    );
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center">
        <div className="h-12 w-12 rounded-full border-4 border-[#4b2e1a]/10 border-t-[#4b2e1a] animate-spin"></div>
        <p className="mt-6 text-xs font-black uppercase tracking-[0.2em] text-[#8b7355]">Syncing Controls...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeUp}
      className="max-w-7xl mx-auto pb-20 px-4 sm:px-6"
    >
      {/* GLOBAL ACTION LOADER */}
      <AnimatePresence>
        {actionLoading && (
          <motion.div
            variants={fade}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-50 bg-[#4b2e1a]/10 backdrop-blur-sm flex items-center justify-center"
          >
            <div className="bg-white px-8 py-6 rounded-[2rem] shadow-2xl text-center border border-gray-100">
              <div className="h-10 w-10 mx-auto mb-4 border-4 border-gray-100 border-t-[#4b2e1a] rounded-full animate-spin" />
              <p className="text-sm font-black uppercase tracking-widest text-[#4b2e1a]">
                Processing...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <header className="py-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-1 bg-[#4b2e1a] rounded-full"></div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8b7355]">Structural Hierarchy</span>
          </div>
          <h1 className="text-4xl font-black text-[#4b2e1a] tracking-tight flex items-center gap-3">
            Categories Control
          </h1>
          <p className="text-gray-500 font-medium">Configure global category availability and structural visibility.</p>
        </div>

        <div className="flex gap-3">
          <StatMini label="Active" value={stats?.active || 0} />
          <StatMini label="Inactive" value={stats?.inactive || 0} highlight />
        </div>
      </header>

      {/* ERROR */}
      <AnimatePresence>
        {error && (
          <motion.div
            variants={fade}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="mb-8 bg-rose-50 border-2 border-rose-100 px-6 py-4 rounded-2xl flex items-center gap-3 text-rose-700 shadow-sm"
          >
            <FaTimes className="flex-shrink-0" />
            <p className="text-sm font-bold">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CONTROL BAR */}
      <div className="sticky top-4 z-40 mb-8">
        <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2rem] shadow-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 ml-2">
            <Checkbox
              checked={selected.length === categories.length && categories.length > 0}
              onClick={toggleSelectAll}
            />
            <span className="text-[11px] font-black uppercase tracking-widest text-[#4b2e1a]">
              {selected.length} Selected
            </span>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <button
              disabled={!canActivate}
              onClick={() => handleBulkUpdate(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#4b2e1a] text-white text-[11px] font-black uppercase tracking-widest disabled:opacity-30 shadow-xl shadow-[#4b2e1a]/20 transition-all"
            >
              <FaCheck size={10} /> Activate Batch
            </button>

            <button
              disabled={!canDeactivate}
              onClick={() => handleBulkUpdate(false)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl border-2 border-gray-100 text-gray-400 text-[11px] font-black uppercase tracking-widest disabled:opacity-30 hover:bg-gray-50 transition-all"
            >
              <FaTimes size={10} /> Deactivate Batch
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="p-6 w-16 text-center"></th>
                <th className="p-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Category Entity</th>
                <th className="p-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Public Identifier</th>
                <th className="p-6 text-left text-[10px] font-black uppercase tracking-widest text-gray-400">Current Status</th>
                <th className="p-6 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Switch</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-50">
              {categories.map((c, idx) => (
                <motion.tr
                  key={c.CategoryPublicId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="hover:bg-gray-50/50 transition-colors group"
                >
                  <td className="p-6 text-center">
                    <Checkbox
                      checked={selected.includes(c.CategoryPublicId)}
                      onClick={() => toggleSelect(c.CategoryPublicId)}
                    />
                  </td>

                  <td className="p-6">
                    <p className="text-base font-black text-[#4b2e1a]">{c.CategoryName}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">System Node</p>
                  </td>

                  <td className="p-6">
                    <code className="text-[11px] font-bold text-[#8b7355] bg-[#f3e9df] px-2 py-1 rounded-md">
                      {c.CategoryPublicId}
                    </code>
                  </td>

                  <td className="p-6">
                    <span
                      className={`inline-flex px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
                        c.IsActive
                          ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                          : "bg-rose-50 text-rose-600 border border-rose-100"
                      }`}
                    >
                      {c.IsActive ? "Operational" : "Suspended"}
                    </span>
                  </td>

                  <td className="p-6 text-right">
                    <button
                      onClick={() => handleToggle(c.CategoryPublicId)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                        c.IsActive 
                        ? 'border-emerald-100 bg-white text-emerald-600 hover:bg-emerald-50' 
                        : 'border-[#4b2e1a] bg-[#4b2e1a] text-white'
                      }`}
                    >
                      {c.IsActive ? (
                        <>
                          <FaToggleOn size={14} /> Deactivate
                        </>
                      ) : (
                        <>
                          <FaToggleOff size={14} /> Activate
                        </>
                      )}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}

const StatMini = ({ label, value, highlight }) => (
  <div className={`${highlight ? 'bg-white border-2 border-gray-100' : 'bg-[#4b2e1a]'} px-6 py-2 rounded-2xl shadow-sm flex flex-col items-center min-w-[100px]`}>
    <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${highlight ? 'text-gray-400' : 'text-amber-200/60'}`}>{label}</span>
    <span className={`text-xl font-black ${highlight ? 'text-[#4b2e1a]' : 'text-white'}`}>{value}</span>
  </div>
);

function Checkbox({ checked, onClick }) {
  return (
    <motion.div
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center cursor-pointer transition-colors ${
        checked
          ? "bg-[#4b2e1a] border-[#4b2e1a]"
          : "border-gray-200 bg-white hover:border-[#4b2e1a]/40"
      }`}
    >
      <AnimatePresence>
        {checked && (
          <motion.span
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 45 }}
          >
            <FaCheck size={10} color="#fff" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default Categories;