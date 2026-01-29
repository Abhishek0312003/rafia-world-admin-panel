import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  fetchCategories,
  fetchCategoriesWithGraphics,
  uploadGraphics,
  deleteGraphic,
} from "../../features/graphics/graphicService";

/* =====================
   MOTION VARIANTS
===================== */
const fadeUp = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35 },
  },
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 }
};

const staggerChildren = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

const itemAnimation = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: { opacity: 1, scale: 1 }
};

export default function Graphics() {
  const [categories, setCategories] = useState([]);
  const [categoriesWithGraphics, setCategoriesWithGraphics] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  /* ================= FETCH ALL ================= */
  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);

      const [cats, graphics] = await Promise.all([
        fetchCategories(),
        fetchCategoriesWithGraphics(),
      ]);

      setCategories(cats || []);
      setCategoriesWithGraphics(graphics || []);
    } catch (err) {
      setError("Failed to load graphics library");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  /* ================= UPLOAD ================= */
  const handleUpload = async () => {
    if (!selectedCategory || files.length === 0) return;

    try {
      setUploading(true);
      setError(null);

      const res = await uploadGraphics({
        categoryPublicId: selectedCategory,
        files,
      });

      setMessage(res.message);
      setFiles([]);
      setSelectedCategory("");
      loadAll();
      setTimeout(() => setMessage(null), 4000);
    } catch (err) {
      setError("Graphic upload failed");
    } finally {
      setUploading(false);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (graphicPublicId) => {
    if (deletingId) return;

    try {
      setDeletingId(graphicPublicId);
      await deleteGraphic(graphicPublicId);
      loadAll();
    } catch (err) {
      setError("Unable to delete graphic");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <motion.div
      className="max-w-7xl mx-auto px-4 sm:px-6 pb-20"
      initial="hidden"
      animate="visible"
      variants={fadeUp}
    >
      {/* HEADER */}
      <header className="py-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-1 bg-[#4b2e1a] rounded-full"></div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8b7355]">Visual Assets</span>
          </div>
          <h1 className="text-4xl font-black text-[#4b2e1a] tracking-tight">Graphics Management</h1>
          <p className="text-gray-500 font-medium">Upload and organize brand assets across product categories.</p>
        </div>
      </header>

      {/* STATUS MESSAGES */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            className="mb-8 bg-rose-50 border-2 border-rose-100 text-rose-700 px-6 py-4 rounded-2xl flex items-center gap-3 shadow-sm"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <svg className="h-5 w-5 text-rose-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm font-bold">{error}</p>
          </motion.div>
        )}
        
        {message && (
          <motion.div
            className="mb-8 bg-emerald-50 border-2 border-emerald-100 text-emerald-700 px-6 py-4 rounded-2xl flex items-center gap-3 shadow-sm"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <svg className="h-5 w-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <p className="text-sm font-bold">{message}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* UPLOAD SECTION */}
      <motion.div 
        className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-8 mb-12"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-[#f3e9df] rounded-xl">
             <svg className="w-5 h-5 text-[#4b2e1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
             </svg>
          </div>
          <h3 className="text-xl font-black text-[#4b2e1a]">Import Assets</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Category Select */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Target Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-4 text-sm font-bold text-gray-700 focus:bg-white focus:border-[#4b2e1a] focus:ring-0 transition-all appearance-none cursor-pointer"
            >
              <option value="">Select Category...</option>
              {categories.map((c) => (
                <option key={c.CategoryPublicId} value={c.CategoryPublicId}>
                  {c.CategoryName}
                </option>
              ))}
            </select>
          </div>

          {/* File Input */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Graphic Files</label>
            <div className="relative group">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setFiles([...e.target.files])}
                className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-3.5 text-sm font-bold text-gray-500 focus:bg-white focus:border-[#4b2e1a] focus:ring-0 transition-all file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-[#4b2e1a] file:text-white cursor-pointer"
              />
            </div>
          </div>

          {/* Upload Button */}
          <div className="flex items-end">
            <button
              onClick={handleUpload}
              disabled={uploading || !selectedCategory || files.length === 0}
              className="w-full bg-[#4b2e1a] text-white rounded-2xl px-6 py-4 text-[11px] font-black uppercase tracking-widest hover:bg-[#3a2314] disabled:opacity-30 shadow-xl shadow-[#4b2e1a]/20 transition-all flex items-center justify-center gap-2"
            >
              {uploading ? (
                  <div className="flex gap-1">
                    <div className="h-1.5 w-1.5 bg-white rounded-full animate-bounce"></div>
                    <div className="h-1.5 w-1.5 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="h-1.5 w-1.5 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  </div>
              ) : "Initialize Upload"}
            </button>
          </div>
        </div>
        {files.length > 0 && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-[10px] font-black uppercase tracking-tighter text-[#8b7355]">
            Queued: {files.length} unique asset{files.length !== 1 ? 's' : ''}
          </motion.p>
        )}
      </motion.div>

      {/* CONTENT SECTION */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="h-12 w-12 rounded-full border-4 border-[#4b2e1a]/10 border-t-[#4b2e1a] animate-spin"></div>
          <p className="mt-6 text-xs font-black uppercase tracking-[0.2em] text-[#8b7355]">Syncing Library...</p>
        </div>
      ) : (
        <motion.div
          variants={staggerChildren}
          initial="hidden"
          animate="visible"
          className="space-y-12"
        >
          {categoriesWithGraphics.map((cat) => (
            <motion.div
              key={cat.CategoryPublicId}
              variants={itemAnimation}
              className="space-y-6"
            >
              {/* Category Header */}
              <div className="flex items-center justify-between border-b-2 border-gray-50 pb-4 px-2">
                <div className="flex items-center gap-4">
                   <h4 className="text-2xl font-black text-[#4b2e1a] tracking-tight">{cat.CategoryName}</h4>
                   <span className="px-3 py-1 bg-[#f3e9df] text-[#4b2e1a] text-[10px] font-black rounded-lg uppercase tracking-tighter">
                    {cat.Graphics?.length || 0} Assets
                  </span>
                </div>
              </div>

              {/* Graphics Grid */}
              <div>
                {cat.Graphics?.length === 0 ? (
                  <div className="bg-gray-50/50 rounded-[2rem] border-2 border-dashed border-gray-100 py-12 text-center">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No assets in this category</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {cat.Graphics.map((g) => (
                      <motion.div
                        key={g.GraphicPublicId}
                        className="group relative aspect-square bg-white rounded-[2rem] border-2 border-gray-50 overflow-hidden hover:border-[#4b2e1a]/20 hover:shadow-2xl hover:shadow-[#4b2e1a]/5 transition-all duration-500"
                        whileHover={{ y: -5 }}
                      >
                        <div className="w-full h-full p-6">
                          <img
                            src={g.ImageUrl}
                            alt=""
                            className="w-full h-full object-contain filter drop-shadow-sm group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                        
                        {/* Hover Actions */}
                        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center p-4 text-center">
                            <button
                              onClick={() => handleDelete(g.GraphicPublicId)}
                              disabled={deletingId === g.GraphicPublicId}
                              className="bg-white text-rose-600 p-3 rounded-2xl hover:bg-rose-600 hover:text-white transition-all transform scale-90 group-hover:scale-100"
                            >
                              {deletingId === g.GraphicPublicId ? (
                                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                              ) : (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              )}
                            </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* EMPTY GLOBAL STATE */}
      {!loading && categoriesWithGraphics.length === 0 && (
        <div className="bg-white rounded-[3rem] p-24 text-center border-2 border-dashed border-gray-100">
          <h3 className="text-2xl font-black text-[#4b2e1a] mb-2">Vault Empty</h3>
          <p className="text-gray-400 font-medium">There are no categories or graphics initialized in the system.</p>
        </div>
      )}
    </motion.div>
  );
}