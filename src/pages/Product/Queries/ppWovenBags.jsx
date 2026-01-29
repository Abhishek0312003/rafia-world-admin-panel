import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  fetchAllPPWovenBagQueries,
  reviewPPWovenBagQuery,
  acceptPPWovenBagQuery,
  deletePPWovenBagQueryAdmin,
} from "../../../features/Prodcut/ppWovenBagQuery.service";

function PPWovenBags() {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [currentQueryId, setCurrentQueryId] = useState(null);
  const [reviewNote, setReviewNote] = useState("");
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  /* ============================
     SNACKBAR
  ============================ */
  const showSnackbarMessage = (message) => {
    setSnackbarMessage(message);
    setShowSnackbar(true);
    setTimeout(() => setShowSnackbar(false), 3000);
  };

  /* ============================
     ACTION LOADER (Improved Design)
  ============================ */
  const ActionLoader = () => (
    <div className="flex items-center justify-center gap-1.5 py-0.5">
      <div className="h-2 w-2 animate-bounce rounded-full bg-current opacity-60"></div>
      <div className="h-2 w-2 animate-bounce rounded-full bg-current opacity-80" style={{ animationDelay: "0.2s" }}></div>
      <div className="h-2 w-2 animate-bounce rounded-full bg-current" style={{ animationDelay: "0.4s" }}></div>
    </div>
  );

  /* ============================
     FETCH DATA
  ============================ */
  const loadQueries = async () => {
    try {
      setLoading(true);
      const data = await fetchAllPPWovenBagQueries();
      setQueries(data || []);
    } catch (err) {
      console.error("Failed to load PP woven bag queries", err);
      showSnackbarMessage("Failed to load queries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueries();
  }, []);

  /* ============================
     SEARCH & FILTER
  ============================ */
  const filteredQueries = useMemo(() => {
    return queries.filter((q) => {
      if (statusFilter !== "all" && q.Status !== statusFilter) return false;
      if (!searchTerm.trim()) return true;

      const term = searchTerm.toLowerCase().trim();

      const searchableFields = [
        q.id,
        q.PPWovenBagQueryPublicId,
        q.Category?.CategoryName,
        q.Colour,
        q.ThreadColour,
        q.LaminationSide,
        q.Status,
        q.RaisedBy?.user_name,
        q.RaisedBy?.email,
        q.RaisedBy?.company_name,
        q.RaisedBy?.phone_number,
      ];

      return searchableFields.some(
        (field) =>
          field &&
          field.toString().toLowerCase().includes(term)
      );
    });
  }, [queries, searchTerm, statusFilter]);

  /* ============================
     STATS
  ============================ */
  const stats = {
    total: queries.length,
    pending: queries.filter((q) => q.Status === "pending").length,
    reviewed: queries.filter((q) => q.Status === "reviewed").length,
    accepted: queries.filter((q) => q.Status === "accepted").length,
    deleted: queries.filter((q) => q.Status === "deleted").length,
    filtered: filteredQueries.length,
  };

  /* ============================
     ACTION HANDLERS
  ============================ */
  const handleReview = async (id) => {
    try {
      setActionLoading(id);
      await Promise.all([
        reviewPPWovenBagQuery({ id, Reason: reviewNote }),
        new Promise((r) => setTimeout(r, 3000)),
      ]);
      setShowReviewModal(false);
      setReviewNote("");
      setCurrentQueryId(null);
      loadQueries();
      showSnackbarMessage("Enquiry reviewed successfully");
    } catch (err) {
      showSnackbarMessage("Failed to review enquiry");
    } finally {
      setActionLoading(null);
    }
  };

  const openReviewModal = (id) => {
    setCurrentQueryId(id);
    setShowReviewModal(true);
  };

  const handleAccept = async (id) => {
    try {
      setActionLoading(id);
      await Promise.all([
        acceptPPWovenBagQuery(id),
        new Promise((r) => setTimeout(r, 3000)),
      ]);
      loadQueries();
      showSnackbarMessage("Enquiry accepted successfully");
    } catch (err) {
      showSnackbarMessage("Failed to accept enquiry");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      setActionLoading(id);
      await Promise.all([
        deletePPWovenBagQueryAdmin(id),
        new Promise((r) => setTimeout(r, 3000)),
      ]);
      loadQueries();
      showSnackbarMessage("Enquiry deleted successfully");
    } catch (err) {
      showSnackbarMessage("Failed to delete enquiry");
    } finally {
      setActionLoading(null);
    }
  };

  /* ============================
     RESET FILTERS
  ============================ */
  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto pb-20 px-4 sm:px-6"
    >
      {/* ================= REVIEW MODAL (Enhanced Design) ================= */}
      <AnimatePresence>
        {showReviewModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#4b2e1a]/40 backdrop-blur-md"
              onClick={() => {
                setShowReviewModal(false);
                setReviewNote("");
                setCurrentQueryId(null);
              }}
            ></motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative z-10 w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-amber-50 flex items-center justify-center">
                  <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </div>
                <h3 className="text-2xl font-black text-[#4b2e1a] tracking-tight">Review Enquiry</h3>
              </div>
              
              <p className="mb-4 text-sm font-medium text-gray-500">Add administrative notes and verification details below:</p>
              
              <textarea
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Ex: Fabric quality verified, awaiting shipping quote..."
                className="w-full rounded-2xl border-2 border-gray-100 bg-gray-50 p-4 text-sm font-medium focus:border-[#4b2e1a] focus:bg-white focus:outline-none transition-all"
                rows={5}
              />
              
              <div className="mt-8 flex gap-3">
                <button
                  onClick={() => {
                    setShowReviewModal(false);
                    setReviewNote("");
                    setCurrentQueryId(null);
                  }}
                  className="flex-1 rounded-2xl border-2 border-gray-100 py-3 text-sm font-bold text-gray-400 hover:bg-gray-50 transition-colors"
                >
                  Discard
                </button>
                <button
                  onClick={() => reviewNote.trim() ? handleReview(currentQueryId) : null}
                  disabled={!reviewNote.trim() || actionLoading === currentQueryId}
                  className="flex-[2] rounded-2xl bg-[#4b2e1a] py-3 text-sm font-bold text-white shadow-lg shadow-[#4b2e1a]/20 hover:bg-[#3a2415] disabled:opacity-50 transition-all"
                >
                  {actionLoading === currentQueryId ? <ActionLoader /> : "Complete Review"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= SNACKBAR (Enhanced Design) ================= */}
      <AnimatePresence>
        {showSnackbar && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            className="fixed bottom-8 left-1/2 z-[100] flex items-center gap-3 rounded-2xl bg-[#4b2e1a] px-6 py-4 text-sm font-bold text-white shadow-2xl min-w-[300px]"
          >
            <div className="h-2 w-2 rounded-full bg-amber-400 animate-pulse"></div>
            {snackbarMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= HEADER SECTION ================= */}
      <header className="py-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-1 bg-[#4b2e1a] rounded-full"></div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8b7355]">Product Operations</span>
          </div>
          <h1 className="text-4xl font-black text-[#4b2e1a] tracking-tight">
            PP Woven Bags
          </h1>
          <p className="text-gray-500 max-w-md font-medium">
            Manage global customer enquiries for Polypropylene woven bag specifications.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="bg-white border-2 border-gray-50 px-5 py-2.5 rounded-2xl shadow-sm flex flex-col items-center min-w-[110px]">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total</span>
            <span className="text-2xl font-black text-[#4b2e1a]">{stats.total}</span>
          </div>
          <div className="bg-[#4b2e1a] px-5 py-2.5 rounded-2xl shadow-xl flex flex-col items-center min-w-[110px]">
            <span className="text-[10px] font-bold text-amber-200/60 uppercase tracking-widest">Showing</span>
            <span className="text-2xl font-black text-white">{stats.filtered}</span>
          </div>
        </div>
      </header>

      {/* ================= SEARCH & FILTERS (Glassmorphism) ================= */}
      <div className="sticky top-4 z-40 mb-10">
        <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2rem] shadow-2xl p-4 flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <svg className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Filter by Buyer, ID, Specifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-2xl px-14 py-4 text-sm font-semibold focus:ring-4 focus:ring-[#4b2e1a]/5 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {['all', 'pending', 'reviewed', 'accepted', 'deleted'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                  statusFilter === status 
                    ? "bg-[#4b2e1a] text-white shadow-lg shadow-[#4b2e1a]/30 scale-105" 
                    : "bg-white text-gray-400 hover:bg-gray-50 border border-gray-100"
                }`}
              >
                {status} <span className="ml-1 opacity-50">{stats[status] ?? ''}</span>
              </button>
            ))}
            <button
              onClick={resetFilters}
              className="p-3.5 rounded-2xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors border border-rose-100"
              title="Clear All Filters"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
      </div>

      {/* ================= CONTENT AREA ================= */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-24 bg-white rounded-[3rem] border-4 border-dashed border-gray-100"
          >
            <div className="relative w-20 h-20 mb-6">
              <div className="absolute inset-0 border-4 border-[#4b2e1a]/10 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-t-[#4b2e1a] rounded-full animate-spin"></div>
            </div>
            <p className="text-[#4b2e1a] text-lg font-black tracking-tight">Fetching Enquiries</p>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">Syncing with server...</p>
          </motion.div>
        ) : filteredQueries.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[3rem] border border-gray-100 p-24 text-center shadow-sm"
          >
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-50 rounded-full mb-8">
              <svg className="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="text-2xl font-black text-[#4b2e1a]">Inbox is Empty</h3>
            <p className="text-gray-400 font-medium mt-2 max-w-xs mx-auto">No woven bag enquiries match your current filter criteria.</p>
            <button onClick={resetFilters} className="mt-8 px-10 py-4 bg-[#4b2e1a] text-white rounded-[1.5rem] font-bold text-sm shadow-xl shadow-[#4b2e1a]/20 hover:scale-105 transition-transform">
              Reset View
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {filteredQueries.map((q, idx) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group relative bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-[#4b2e1a]/5 transition-all duration-500 overflow-hidden"
              >
                {/* STATUS INDICATOR STRIP */}
                <div className={`absolute top-0 left-0 w-2 h-full transition-colors ${
                  q.Status === 'pending' ? 'bg-amber-400' : 
                  q.Status === 'reviewed' ? 'bg-blue-500' :
                  q.Status === 'accepted' ? 'bg-emerald-500' : 'bg-rose-500'
                }`} />

                <div className="p-8 md:p-10">
                  {/* UPPER HEADER */}
                  <div className="flex flex-col lg:flex-row justify-between items-start gap-6 mb-10">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="px-3 py-1 bg-[#4b2e1a] text-white text-[10px] font-black rounded-lg uppercase tracking-tighter">
                          PUBLIC ID: {q.PPWovenBagQueryPublicId ?? `#${q.id}`}
                        </span>
                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border-2 ${
                          q.Status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                          q.Status === 'reviewed' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                          q.Status === 'accepted' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                          'bg-rose-50 text-rose-600 border-rose-100'
                        }`}>
                          {q.Status}
                        </span>
                      </div>
                      <h2 className="text-3xl font-black text-[#4b2e1a] tracking-tight group-hover:text-[#8b7355] transition-colors">
                        {q.Category?.CategoryName ?? "Woven Packaging"}
                      </h2>
                      <div className="flex items-center gap-2 text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        Logged on {new Date(q.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 w-full lg:w-auto">
                      {q.Status === "pending" && (
                        <button
                          disabled={actionLoading === q.id}
                          onClick={() => openReviewModal(q.id)}
                          className="flex-1 lg:flex-none px-8 py-4 bg-[#4b2e1a] text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-[#4b2e1a]/20 hover:scale-105 disabled:opacity-50 transition-all min-w-[140px]"
                        >
                          {actionLoading === q.id ? <ActionLoader /> : "Approve Review"}
                        </button>
                      )}
                      {q.Status === "reviewed" && (
                        <button
                          disabled={actionLoading === q.id}
                          onClick={() => handleAccept(q.id)}
                          className="flex-1 lg:flex-none px-8 py-4 bg-emerald-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-emerald-200 hover:scale-105 disabled:opacity-50 transition-all min-w-[140px]"
                        >
                          {actionLoading === q.id ? <ActionLoader /> : "Final Accept"}
                        </button>
                      )}
                      {q.Status !== "deleted" && (
                        <button
                          disabled={actionLoading === q.id}
                          onClick={() => handleDelete(q.id)}
                          className="px-6 py-4 bg-rose-50 text-rose-600 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-rose-100 disabled:opacity-50 transition-all border border-rose-100"
                        >
                          {actionLoading === q.id ? <ActionLoader /> : "Delete"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* INFO GRID */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* CLIENT PROFILE */}
                    <div className="bg-gray-50 rounded-[2rem] p-6 border border-gray-100 relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-5">
                        <svg className="w-16 h-16 text-[#4b2e1a]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                      </div>
                      <div className="flex items-center gap-3 mb-5">
                        <div className="h-8 w-8 rounded-xl bg-white flex items-center justify-center shadow-sm">
                          <svg className="w-4 h-4 text-[#4b2e1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        </div>
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Buyer Information</h4>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <p className="text-base font-black text-gray-800 leading-tight">{q.RaisedBy?.user_name ?? "Independent Buyer"}</p>
                          <p className="text-xs text-[#8b7355] font-bold mt-0.5">{q.RaisedBy?.email}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-y-4 gap-x-2 pt-4 border-t border-gray-200/60">
                          <DetailItem label="Business" value={q.RaisedBy?.company_name} />
                          <DetailItem label="Role" value={q.RaisedBy?.user_role} />
                          <DetailItem label="GSTIN" value={q.RaisedBy?.gstin_number} />
                          <DetailItem label="Contact" value={q.RaisedBy?.phone_number} />
                        </div>
                      </div>
                    </div>

                    {/* PRODUCT SPECIFICATIONS */}
                    <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-8 content-start">
                      <SpecBlock label="Dimensions" value={`${q.Width}" × ${q.Length}"`} icon="S" />
                      <SpecBlock label="GSM Density" value={q.Weight ? `${q.Weight} GSM` : null} icon="W" />
                      <SpecBlock label="Fabric Color" value={q.Colour} icon="C" />
                      <SpecBlock label="Batch Qty" value={q.IsQuantitySpecified ? q.Quantity : "Open Order"} icon="Q" />
                      <SpecBlock label="Lamination" value={q.IsLaminated ? q.LaminationSide : "Standard"} icon="L" />
                      <SpecBlock label="Branding" value={q.IsPrinted ? "Multi-Color" : "Plain"} icon="P" />
                      <SpecBlock label="Hemming" value={q.MouthHemming ? "Reinforced" : "Regular"} icon="H" />
                      <SpecBlock label="Stitching" value={q.ThreadColour} icon="T" />
                    </div>
                  </div>

                  {/* ADMIN TIMELINE */}
                  {q.Notes?.length > 0 && (
                    <div className="mt-12 pt-10 border-t border-gray-100">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6">Review History & Remarks</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {q.Notes.map((note, i) => (
                          <div key={i} className="flex gap-5 p-5 bg-[#faf7f2] rounded-3xl border border-[#f3e9df] relative overflow-hidden group/note">
                            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#4b2e1a]/20 group-hover/note:bg-[#4b2e1a] transition-colors"></div>
                            <div className="flex-1">
                              <div className="flex justify-between items-center mb-2">
                                <p className="text-[11px] font-black text-[#4b2e1a] uppercase tracking-wide">{note.Type}</p>
                                <p className="text-[10px] font-bold text-gray-400">{new Date(note.AddedAt).toLocaleDateString()}</p>
                              </div>
                              <p className="text-xs font-bold text-gray-600 leading-relaxed italic">
                                "{note.Reason || "Verified for production pipeline"}"
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ============================
   SUB-COMPONENTS (Clean Architecture)
============================ */

const DetailItem = ({ label, value }) => (
  <div>
    <p className="text-[9px] font-black text-gray-400 uppercase tracking-tighter">{label}</p>
    <p className="text-[11px] font-bold text-gray-700 truncate">{value ?? "—"}</p>
  </div>
);

const SpecBlock = ({ label, value, icon }) => (
  <div className="space-y-1.5">
    <div className="flex items-center gap-2">
      <div className="w-6 h-6 rounded-lg bg-[#f3e9df] flex items-center justify-center text-[10px] font-black text-[#4b2e1a] shadow-inner">{icon}</div>
      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{label}</p>
    </div>
    <p className="text-[13px] font-black text-gray-800 pl-8">{value ?? "N/A"}</p>
  </div>
);

export default PPWovenBags;