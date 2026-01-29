import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaInbox, FaLayerGroup, FaCalendarAlt, FaChevronRight } from "react-icons/fa";
import { fetchAllQueriesControl } from "../../../features/AllQueriesControlApi/allQueriesControl.service";

/* ============================
   CONSTANTS & ANIMATIONS
============================ */
const FIXED_CATEGORIES = [
  "FABRIC", "PP WOVEN BAGS", "JUMBO BAGS", "CARRY BAGS", 
  "TARPAULIN", "LINER", "THREAD", "COLOUR", "CHEMICAL", "STEREO"
];

const fadeUp = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } }
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 }
};

export default function QueriesControl() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("FABRIC");
  const [allQueries, setAllQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadQueries = async () => {
      try {
        const data = await fetchAllQueriesControl();
        setAllQueries(data || []);
      } catch (err) {
        console.error("Failed to fetch queries control", err);
      } finally {
        setLoading(false);
      }
    };
    loadQueries();
  }, []);

  const filteredQueries = allQueries.filter(
    (q) => q.CategoryName === activeCategory
  );

  const openDetails = (query) => {
    navigate(`/admin/queries-control/${query.queriesControlId}`, {
      state: { QueryPublicId: query.QueryPublicId }
    });
  };

  return (
    <motion.div 
      initial="hidden" 
      animate="visible" 
      variants={fadeUp}
      className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 pt-10"
    >
      {/* HEADER SECTION */}
      <header className="mb-10 space-y-1">
        <div className="flex items-center gap-2 mb-1">
          <div className="h-6 w-1 bg-[#4b2e1a] rounded-full"></div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8b7355]">Inquiry Pipeline</span>
        </div>
        <h1 className="text-4xl font-black text-[#4b2e1a] tracking-tight">Queries Control</h1>
        <p className="text-gray-500 font-medium">Monitor and manage incoming product inquiries by category.</p>
      </header>

      {/* CATEGORY NAV - SCROLLABLE PILLS */}
      <div className="flex items-center gap-4 overflow-x-auto pb-4 mb-8 no-scrollbar">
        <div className="flex bg-white/50 backdrop-blur-sm p-1.5 rounded-[2rem] border-2 border-gray-100 shadow-sm">
          {FIXED_CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`whitespace-nowrap px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all ${
                activeCategory === category 
                  ? "bg-[#4b2e1a] text-white shadow-lg shadow-[#4b2e1a]/20" 
                  : "text-[#8b7355] hover:text-[#4b2e1a] hover:bg-gray-50"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white/30 rounded-[3rem] border-2 border-dashed border-gray-200">
            <div className="h-10 w-10 rounded-full border-4 border-[#4b2e1a]/10 border-t-[#4b2e1a] animate-spin mb-4" />
            <p className="text-xs font-black uppercase tracking-widest text-[#8b7355]">Processing Queries...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeCategory}
              initial="hidden"
              animate="visible"
              className="grid gap-4"
            >
              {filteredQueries.length > 0 ? (
                filteredQueries.map((query, idx) => (
                  <motion.div
                    key={query.queriesControlId}
                    variants={itemVariants}
                    transition={{ delay: idx * 0.03 }}
                    onClick={() => openDetails(query)}
                    className="group relative bg-white rounded-[2rem] border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:shadow-2xl hover:shadow-[#4b2e1a]/5 hover:border-[#4b2e1a]/20 transition-all active:scale-[0.98]"
                  >
                    <div className="flex items-start gap-5">
                      {/* Icon Branding */}
                      <div className="hidden sm:flex h-14 w-14 rounded-2xl bg-[#f3e9df] items-center justify-center text-[#4b2e1a] flex-shrink-0 group-hover:bg-[#4b2e1a] group-hover:text-white transition-colors duration-300">
                        <FaInbox size={20} />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-black text-[#4b2e1a]">ID: {query.QueryPublicId}</h3>
                          <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                            query.Status === 'PENDING' 
                              ? 'bg-amber-50 text-amber-600 border-amber-100' 
                              : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                          }`}>
                            {query.Status}
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-[11px] font-bold text-[#8b7355]">
                          <span className="flex items-center gap-1.5 uppercase tracking-tighter">
                            <FaLayerGroup className="opacity-50" /> {query.QueriesControlPublicId}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <FaCalendarAlt className="opacity-50" /> {new Date(query.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0">
                      <div className="text-right hidden sm:block">
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Active View</p>
                        <p className="text-sm font-bold text-[#4b2e1a]">{query.CategoryName}</p>
                      </div>
                      <div className="h-10 w-10 rounded-full border-2 border-gray-50 flex items-center justify-center text-[#4b2e1a] group-hover:bg-[#4b2e1a] group-hover:text-white transition-all">
                        <FaChevronRight size={12} />
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="bg-white/50 rounded-[3rem] p-20 text-center border-2 border-dashed border-gray-100">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-gray-400">No active queries for {activeCategory}</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
}