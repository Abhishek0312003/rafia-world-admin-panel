import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  fetchAllFabricQueries,
  reviewFabricQuery,
  acceptFabricQuery,
  deleteFabricQueryAdmin,
} from "../../../features/Prodcut/FabricQueries";

function FabricQueries() {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  /* ============================
     LOADER COMPONENT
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
      const data = await fetchAllFabricQueries();
      setQueries(data || []);
    } catch (err) {
      console.error("Failed to load fabric queries", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueries();
  }, []);

  /* ============================
     SEARCH & FILTER LOGIC
  ============================ */
  const filteredQueries = useMemo(() => {
    return queries.filter((query) => {
      if (statusFilter !== "all" && query.Status !== statusFilter) return false;
      if (!searchTerm.trim()) return true;

      const term = searchTerm.toLowerCase().trim();
      if (query.id?.toString().includes(term)) return true;

      const searchableFields = [
        query.FabricQueryPublicId, 
        query.Category?.CategoryName,
        query.Size,
        query.RaisedBy?.user_name,
        query.RaisedBy?.email,
        query.RaisedBy?.company_name,
        query.RaisedBy?.gstin_number,
        query.RaisedBy?.phone_number,
        query.RaisedBy?.user_role,
        query.Grammage,
        query.Colour,
        query.Strength,
        query.LaminationType,
        query.MeshWidth,
        query.MeshHeight,
        query.Status,
      ];

      return searchableFields.some(
        (field) => field && field.toString().toLowerCase().includes(term)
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
        reviewFabricQuery({
          id,
          Reason: ["Verified by admin"],
          AnyOtherReason: ["Approved for vendor quotation"],
        }),
        new Promise(resolve => setTimeout(resolve, 3500))
      ]);
      loadQueries();
    } finally {
      setActionLoading(null);
    }
  };

  const handleAccept = async (id) => {
    try {
      setActionLoading(id);
      await Promise.all([
        acceptFabricQuery(id),
        new Promise(resolve => setTimeout(resolve, 3500))
      ]);
      loadQueries();
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this query?")) return;
    try {
      setActionLoading(id);
      await Promise.all([
        deleteFabricQueryAdmin({
          id,
          Reason: ["Invalid or cancelled request"],
          AnyOtherReason: [],
        }),
        new Promise(resolve => setTimeout(resolve, 3500))
      ]);
      loadQueries();
    } finally {
      setActionLoading(null);
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
  };

  /* ============================
     UI HELPER COMPONENTS
  ============================ */
  const Badge = ({ status }) => {
    const styles = {
      pending: "bg-amber-100 text-amber-700 border-amber-200",
      reviewed: "bg-blue-100 text-blue-700 border-blue-200",
      accepted: "bg-emerald-100 text-emerald-700 border-emerald-200",
      deleted: "bg-rose-100 text-rose-700 border-rose-200",
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${styles[status] || "bg-gray-100 text-gray-600"}`}>
        {status}
      </span>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto pb-20 px-4 sm:px-6"
    >
      {/* HEADER SECTION */}
      <header className="py-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-1 bg-[#4b2e1a] rounded-full"></div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8b7355]">Operations</span>
          </div>
          <h1 className="text-4xl font-black text-[#4b2e1a] tracking-tight">
            Fabric Queries
          </h1>
          <p className="text-gray-500 max-w-md">
            Manage and process industrial fabric enquiries from the global catalog.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="bg-white border px-4 py-2 rounded-2xl shadow-sm flex flex-col items-center min-w-[100px]">
            <span className="text-[10px] font-bold text-gray-400 uppercase">Total Volume</span>
            <span className="text-xl font-black text-[#4b2e1a]">{stats.total}</span>
          </div>
          <div className="bg-[#4b2e1a] px-4 py-2 rounded-2xl shadow-md flex flex-col items-center min-w-[100px]">
            <span className="text-[10px] font-bold text-amber-200/60 uppercase">Active Filter</span>
            <span className="text-xl font-black text-white">{stats.filtered}</span>
          </div>
        </div>
      </header>

      {/* SEARCH & FILTERS BAR */}
      <div className="sticky top-4 z-30 mb-8">
        <div className="bg-white/80 backdrop-blur-md border border-gray-100 rounded-3xl shadow-xl p-3 flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search IDs, Users, Specifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-2xl px-12 py-3 text-sm focus:ring-2 focus:ring-[#4b2e1a]/20 transition-all"
            />
          </div>

          <div className="flex overflow-x-auto no-scrollbar gap-2 px-1">
            {['all', 'pending', 'reviewed', 'accepted', 'deleted'].map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`px-5 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap capitalize ${
                  statusFilter === f 
                    ? "bg-[#4b2e1a] text-white shadow-lg scale-105" 
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {f} {f !== 'all' ? `(${stats[f]})` : ''}
              </button>
            ))}
            <button
              onClick={resetFilters}
              className="p-3 rounded-2xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
              title="Reset Filters"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* CONTENT AREA */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-300"
          >
            <div className="relative w-16 h-16 mb-4">
              <div className="absolute inset-0 border-4 border-[#4b2e1a]/10 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-t-[#4b2e1a] rounded-full animate-spin"></div>
            </div>
            <p className="text-[#4b2e1a] font-bold tracking-tight">Syncing Database</p>
            <p className="text-gray-400 text-xs uppercase tracking-widest mt-1">Please wait</p>
          </motion.div>
        ) : filteredQueries.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-gray-100 p-20 text-center shadow-sm"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-50 rounded-full mb-6">
              <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-[#4b2e1a]">No Enquiries Found</h3>
            <p className="text-gray-400 mt-2 mb-8">Try adjusting your filters or search keywords.</p>
            <button onClick={resetFilters} className="px-8 py-3 bg-[#4b2e1a] text-white rounded-2xl font-bold text-sm shadow-xl">
              Show All Queries
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredQueries.map((q, index) => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                key={q.id}
                className="group relative bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden"
              >
                {/* STATUS STRIP */}
                <div className={`absolute top-0 left-0 w-1.5 h-full ${
                  q.Status === 'pending' ? 'bg-amber-400' : 
                  q.Status === 'reviewed' ? 'bg-blue-400' :
                  q.Status === 'accepted' ? 'bg-emerald-400' : 'bg-rose-400'
                }`} />

                <div className="p-6 md:p-8">
                  {/* TOP SECTION */}
                  <div className="flex flex-col lg:flex-row justify-between items-start gap-4 mb-8">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="bg-[#4b2e1a] text-white text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter">
                          PID: {q.FabricQueryPublicId ?? q.id}
                        </span>
                        <Badge status={q.Status} />
                      </div>
                      <h2 className="text-2xl font-black text-[#4b2e1a] group-hover:text-[#8b7355] transition-colors">
                        {q.Category?.CategoryName ?? "General Fabric"} <span className="text-gray-300 font-normal">/</span> {q.Size ?? "Custom Size"}
                      </h2>
                      <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        Raised on {new Date(q.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {q.Status === "pending" && (
                        <button
                          disabled={actionLoading === q.id}
                          onClick={() => handleReview(q.id)}
                          className="px-6 py-3 bg-[#4b2e1a] text-white rounded-2xl text-xs font-bold shadow-lg hover:shadow-[#4b2e1a]/20 disabled:opacity-50 transition-all min-w-[120px]"
                        >
                          {actionLoading === q.id ? <ActionLoader /> : "Mark Reviewed"}
                        </button>
                      )}
                      {q.Status === "reviewed" && (
                        <button
                          disabled={actionLoading === q.id}
                          onClick={() => handleAccept(q.id)}
                          className="px-6 py-3 bg-emerald-600 text-white rounded-2xl text-xs font-bold shadow-lg hover:shadow-emerald-200 disabled:opacity-50 transition-all min-w-[120px]"
                        >
                          {actionLoading === q.id ? <ActionLoader /> : "Final Accept"}
                        </button>
                      )}
                      {q.Status !== "deleted" && (
                        <button
                          disabled={actionLoading === q.id}
                          onClick={() => handleDelete(q.id)}
                          className="px-4 py-3 bg-rose-50 text-rose-600 rounded-2xl text-xs font-bold hover:bg-rose-100 disabled:opacity-50 transition-all"
                        >
                          {actionLoading === q.id ? <ActionLoader /> : "Delete"}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* GRID INFO */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* CUSTOMER PROFILE */}
                    <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="p-1.5 bg-white rounded-lg shadow-sm">
                          <svg className="w-4 h-4 text-[#4b2e1a]" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>
                        </div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400">Raised By</h4>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-bold text-gray-800 leading-none">{q.RaisedBy?.user_name ?? "Guest User"}</p>
                          <p className="text-[11px] text-[#8b7355] mt-1 font-medium italic">{q.RaisedBy?.email}</p>
                        </div>
                        <div className="pt-3 border-t border-gray-200 flex flex-wrap gap-x-4 gap-y-2">
                          <InfoItem label="Role" value={q.RaisedBy?.user_role} />
                          <InfoItem label="GST" value={q.RaisedBy?.gstin_number} />
                          <InfoItem label="Company" value={q.RaisedBy?.company_name} />
                          <InfoItem label="Phone" value={q.RaisedBy?.phone_number} />
                        </div>
                      </div>
                    </div>

                    {/* PRODUCT SPECS */}
                    <div className="md:col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-6 content-start">
                      <SpecItem label="Grammage" value={q.Grammage} icon="G" />
                      <SpecItem label="Colour" value={q.Colour} icon="C" />
                      <SpecItem label="Strength" value={q.Strength} icon="S" />
                      <SpecItem label="Mesh" value={q.MeshWidth && q.MeshHeight ? `${q.MeshWidth} × ${q.MeshHeight}` : null} icon="M" />
                      <SpecItem label="Lamination" value={q.Lamination ? (q.LaminationType || "Standard") : "None"} icon="L" />
                    </div>
                  </div>

                  {/* NOTES SECTION */}
                  {q.Notes?.length > 0 && (
                    <div className="mt-8 pt-6 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Timeline & Remarks</span>
                      </div>
                      <div className="space-y-3">
                        {q.Notes.map((note, i) => (
                          <div key={i} className="flex gap-4 p-4 bg-[#faf7f2] rounded-2xl relative overflow-hidden">
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#4b2e1a]/20"></div>
                            <div className="flex-1 space-y-1">
                              <div className="flex justify-between items-start">
                                <p className="text-[11px] font-black text-[#4b2e1a] uppercase tracking-wide">{note.Type}</p>
                                <p className="text-[10px] text-gray-400">{new Date(note.AddedAt).toLocaleDateString()}</p>
                              </div>
                              <p className="text-xs text-gray-600 leading-relaxed">
                                {note.Reason?.join(", ")} {note.AnyOtherReason?.length > 0 ? `• ${note.AnyOtherReason.join(", ")}` : ""}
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

/* HELPER COMPONENTS FOR CLEANER CODE */
const InfoItem = ({ label, value }) => (
  <div>
    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">{label}</p>
    <p className="text-[11px] font-semibold text-gray-700">{value ?? "N/A"}</p>
  </div>
);

const SpecItem = ({ label, value, icon }) => (
  <div className="space-y-1">
    <div className="flex items-center gap-1.5">
      <div className="w-5 h-5 rounded bg-[#f3e9df] flex items-center justify-center text-[9px] font-black text-[#4b2e1a]">{icon}</div>
      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">{label}</p>
    </div>
    <p className="text-sm font-bold text-gray-700 pl-6">{value ?? "—"}</p>
  </div>
);

export default FabricQueries;