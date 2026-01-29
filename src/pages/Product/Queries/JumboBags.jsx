import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  fetchAllJumboBagQueries,
  reviewJumboBagQuery,
  acceptJumboBagQuery,
  deleteJumboBagQueryAdmin,
} from "../../../features/Prodcut/jumboBagQueries.service";

function JumboBags() {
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

  /* ================= SNACKBAR ================= */
  const showSnackbarMessage = (message) => {
    setSnackbarMessage(message);
    setShowSnackbar(true);
    setTimeout(() => setShowSnackbar(false), 3000);
  };

  /* ================= ACTION LOADER ================= */
  const ActionLoader = () => (
    <div className="flex items-center justify-center gap-1.5 py-0.5">
      <div className="h-2 w-2 animate-bounce rounded-full bg-current opacity-60"></div>
      <div className="h-2 w-2 animate-bounce rounded-full bg-current opacity-80" style={{ animationDelay: "0.2s" }}></div>
      <div className="h-2 w-2 animate-bounce rounded-full bg-current" style={{ animationDelay: "0.4s" }}></div>
    </div>
  );

  /* ================= FETCH ================= */
  const loadQueries = async () => {
    try {
      setLoading(true);
      const data = await fetchAllJumboBagQueries();
      setQueries(data || []);
    } catch (err) {
      showSnackbarMessage("Failed to load jumbo bag enquiries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueries();
  }, []);

  /* ================= SEARCH & FILTER ================= */
  const filteredQueries = useMemo(() => {
    return queries.filter((q) => {
      if (statusFilter !== "all" && q.Status !== statusFilter) return false;
      if (!searchTerm.trim()) return true;

      const term = searchTerm.toLowerCase().trim();

      const searchableFields = [
        q.id,
        q.JumboBagQueryPublicId,
        q.Category?.CategoryName,
        q.Colour,
        q.Status,
        q.RaisedBy?.user_name,
        q.RaisedBy?.email,
        q.RaisedBy?.company_name,
        q.RaisedBy?.phone_number,
      ];

      return searchableFields.some(
        (field) =>
          field && field.toString().toLowerCase().includes(term)
      );
    });
  }, [queries, searchTerm, statusFilter]);

  /* ================= STATS ================= */
  const stats = {
    total: queries.length,
    pending: queries.filter((q) => q.Status === "pending").length,
    reviewed: queries.filter((q) => q.Status === "reviewed").length,
    accepted: queries.filter((q) => q.Status === "accepted").length,
    deleted: queries.filter((q) => q.Status === "deleted").length,
    filtered: filteredQueries.length,
  };

  /* ================= ACTIONS ================= */
  const openReviewModal = (id) => {
    setCurrentQueryId(id);
    setShowReviewModal(true);
  };

  const handleReview = async (id) => {
    try {
      setActionLoading(id);
      await reviewJumboBagQuery({ id, Reason: reviewNote });
      setShowReviewModal(false);
      setReviewNote("");
      setCurrentQueryId(null);
      loadQueries();
      showSnackbarMessage("Enquiry reviewed successfully");
    } catch {
      showSnackbarMessage("Failed to review enquiry");
    } finally {
      setActionLoading(null);
    }
  };

  const handleAccept = async (id) => {
    try {
      setActionLoading(id);
      await acceptJumboBagQuery(id);
      loadQueries();
      showSnackbarMessage("Enquiry accepted successfully");
    } catch {
      showSnackbarMessage("Failed to accept enquiry");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      setActionLoading(id);
      await deleteJumboBagQueryAdmin(id);
      loadQueries();
      showSnackbarMessage("Enquiry deleted successfully");
    } catch {
      showSnackbarMessage("Failed to delete enquiry");
    } finally {
      setActionLoading(null);
    }
  };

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
      {/* ================= REVIEW MODAL ================= */}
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
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative z-10 w-full max-w-md rounded-[2.5rem] bg-white p-8 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-amber-50 flex items-center justify-center">
                  <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </div>
                <h3 className="text-2xl font-black text-[#4b2e1a]">Review Enquiry</h3>
              </div>

              <textarea
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Enter validation notes for the jumbo bag specs..."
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
                  Cancel
                </button>
                <button
                  onClick={() =>
                    reviewNote.trim() ? handleReview(currentQueryId) : null
                  }
                  disabled={!reviewNote.trim() || actionLoading === currentQueryId}
                  className="flex-[2] rounded-2xl bg-[#4b2e1a] py-3 text-sm font-bold text-white shadow-xl shadow-[#4b2e1a]/20 disabled:opacity-50 transition-all"
                >
                  {actionLoading === currentQueryId ? <ActionLoader /> : "Submit Review"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= SNACKBAR ================= */}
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

      {/* ================= HEADER ================= */}
      <header className="py-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-1 bg-[#4b2e1a] rounded-full"></div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8b7355]">Bulk Operations</span>
          </div>
          <h1 className="text-4xl font-black text-[#4b2e1a] tracking-tight">Jumbo Bags</h1>
          <p className="text-gray-500 max-w-md font-medium">Processing FIBC (Big Bag) industrial customer enquiries.</p>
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

      {/* ================= SEARCH & FILTER ================= */}
      <div className="sticky top-4 z-40 mb-10">
        <div className="bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2rem] shadow-2xl p-4 flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <svg className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by IDs, Users, Specifications..."
              className="w-full bg-gray-50 border-none rounded-2xl px-14 py-4 text-sm font-semibold focus:ring-4 focus:ring-[#4b2e1a]/5 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {["all", "pending", "reviewed", "accepted", "deleted"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-5 py-3 rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
                  statusFilter === status
                    ? "bg-[#4b2e1a] text-white shadow-lg scale-105"
                    : "bg-white text-gray-400 border border-gray-100"
                }`}
              >
                {status} <span className="ml-1 opacity-50">({status === "all" ? stats.total : stats[status]})</span>
              </button>
            ))}
            <button onClick={resetFilters} className="p-3.5 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100 transition-colors">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
      </div>

      {/* ================= LIST ================= */}
      <AnimatePresence mode="wait">
        {loading ? (
          <div className="py-24 text-center">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-[#4b2e1a] border-r-transparent"></div>
          </div>
        ) : filteredQueries.length === 0 ? (
          <div className="bg-white rounded-[3rem] p-24 text-center border-2 border-dashed border-gray-100">
            <h3 className="text-2xl font-black text-[#4b2e1a]">No Jumbo Enquiries</h3>
            <p className="text-gray-400 mt-2">Adjust filters to see other records.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {filteredQueries.map((q, idx) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group relative bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden"
              >
                <div className={`absolute top-0 left-0 w-2 h-full ${
                  q.Status === 'pending' ? 'bg-amber-400' : 
                  q.Status === 'reviewed' ? 'bg-blue-500' :
                  q.Status === 'accepted' ? 'bg-emerald-500' : 'bg-rose-500'
                }`} />

                <div className="p-8 md:p-10">
                  {/* UPPER SECTION */}
                  <div className="flex flex-col lg:flex-row justify-between items-start gap-6 mb-10">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 bg-[#4b2e1a] text-white text-[10px] font-black rounded-lg">
                          JID: {q.JumboBagQueryPublicId ?? `#${q.id}`}
                        </span>
                        <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          q.Status === 'pending' ? 'bg-amber-50 text-amber-600' : 
                          q.Status === 'reviewed' ? 'bg-blue-50 text-blue-600' :
                          'bg-emerald-50 text-emerald-600'
                        }`}>
                          {q.Status}
                        </span>
                      </div>
                      <h2 className="text-3xl font-black text-[#4b2e1a]">{q.Category?.CategoryName ?? "Industrial Jumbo Bag"}</h2>
                      <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Created on {new Date(q.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                    </div>

                    <div className="flex gap-2 w-full lg:w-auto">
                      {q.Status === "pending" && (
                        <button onClick={() => openReviewModal(q.id)} className="flex-1 lg:flex-none px-8 py-4 bg-[#4b2e1a] text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-[#4b2e1a]/20">
                          {actionLoading === q.id ? <ActionLoader /> : "Approve Review"}
                        </button>
                      )}
                      {q.Status === "reviewed" && (
                        <button onClick={() => handleAccept(q.id)} className="flex-1 lg:flex-none px-8 py-4 bg-emerald-600 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-xl shadow-emerald-200">
                          {actionLoading === q.id ? <ActionLoader /> : "Accept Enquiry"}
                        </button>
                      )}
                      {q.Status !== "deleted" && (
                        <button onClick={() => handleDelete(q.id)} className="px-6 py-4 bg-rose-50 text-rose-600 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-rose-100">
                          {actionLoading === q.id ? <ActionLoader /> : "Delete"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* INFO GRID */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* CLIENT */}
                    <div className="bg-gray-50 rounded-[2rem] p-6 border border-gray-100">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Raised By</h4>
                      <div className="space-y-4">
                        <div>
                          <p className="text-base font-black text-gray-800 leading-tight">{q.RaisedBy?.user_name ?? "Independent User"}</p>
                          <p className="text-xs text-[#8b7355] font-bold mt-1">{q.RaisedBy?.email}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-y-4 pt-4 border-t border-gray-200">
                          <DetailItem label="Business" value={q.RaisedBy?.company_name} />
                          <DetailItem label="Role" value={q.RaisedBy?.user_role} />
                          <DetailItem label="GSTIN" value={q.RaisedBy?.gstin_number} />
                          <DetailItem label="Contact" value={q.RaisedBy?.phone_number} />
                        </div>
                      </div>
                    </div>

                    {/* SPECS */}
                    <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-8">
                      <SpecItem label="Size (W×H×L)" value={`${q.Width}" × ${q.Height}" × ${q.Length}"`} icon="S" />
                      <SpecItem label="Bag Weight" value={q.Weight} icon="W" />
                      <SpecItem label="Fabric Color" value={q.Colour} icon="C" />
                      <SpecItem label="Liner" value={q.HasLiner ? "Included" : "None"} icon="L" />
                      <SpecItem label="Duffle Top" value={q.HasDuffleTop ? "Yes" : "No"} icon="D" />
                      <SpecItem label="Bottom Spout" value={q.HasSpout ? q.SpoutSize : "None"} icon="S" />
                      <SpecItem label="Flat Bottom" value={q.HasFlatBottom ? "Yes" : "No"} icon="F" />
                      <SpecItem label="A4 Pocket" value={q.HasA4Pocket ? "Yes" : "No"} icon="A" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* HELPER COMPONENTS */
const DetailItem = ({ label, value }) => (
  <div>
    <p className="text-[9px] font-black text-gray-400 uppercase">{label}</p>
    <p className="text-[11px] font-bold text-gray-700 truncate">{value ?? "—"}</p>
  </div>
);

const SpecItem = ({ label, value, icon }) => (
  <div className="space-y-1">
    <div className="flex items-center gap-2">
      <div className="w-6 h-6 rounded-lg bg-[#f3e9df] flex items-center justify-center text-[10px] font-black text-[#4b2e1a]">{icon}</div>
      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{label}</p>
    </div>
    <p className="text-sm font-black text-gray-800 pl-8">{value ?? "—"}</p>
  </div>
);

export default JumboBags;