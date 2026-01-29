import { useEffect, useState, useMemo } from "react";
import {
  fetchUserWiseFabricStats,
  fetchCategoryWiseFabricStats,
  fetchFabricStatusStats,
  fetchFabricTimeStats,
  fetchFabricResponseTimeStats,
  fetchUsersAdmin,
} from "../features/stats/fabricAnalytics";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

// Modern professional color palette
const COLORS = ["#f59e0b", "#3b82f6", "#10b981", "#ef4444"];

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [userStats, setUserStats] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [statusStats, setStatusStats] = useState({});
  const [timeStats, setTimeStats] = useState({});
  const [slaStats, setSlaStats] = useState({});
  const [allUsers, setAllUsers] = useState([]);

  /* ============================
     LOAD ALL ANALYTICS
  ============================ */
  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [users, categories, status, time, sla, usersAdmin] = await Promise.all([
        fetchUserWiseFabricStats(),
        fetchCategoryWiseFabricStats(),
        fetchFabricStatusStats(),
        fetchFabricTimeStats(),
        fetchFabricResponseTimeStats(),
        fetchUsersAdmin({ perPage: 20 }),
      ]);

      setUserStats(users || []);
      setCategoryStats(categories || []);
      setStatusStats(status || {});
      setTimeStats(time || {});
      setSlaStats(sla || {});
      setAllUsers(usersAdmin?.users || []);
    } catch (err) {
      console.error("Failed to load dashboard analytics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  /* ============================
     PREPARE DATA
  ============================ */
  const statusChartData = useMemo(() => [
    { name: "Pending", value: statusStats.pending || 0 },
    { name: "Reviewed", value: statusStats.reviewed || 0 },
    { name: "Accepted", value: statusStats.accepted || 0 },
    { name: "Deleted", value: statusStats.deleted || 0 },
  ], [statusStats]);

  const totalQueries = useMemo(() => 
    statusChartData.reduce((s, i) => s + i.value, 0), 
  [statusChartData]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-8 bg-gray-50 min-h-screen">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-[#4b2e1a] tracking-tight">
            Analytics Hub
          </h2>
          <p className="text-gray-500 font-medium">
            Fabric query metrics & user administrative insights
          </p>
        </div>
        <button 
          onClick={loadDashboard}
          disabled={loading}
          className="w-fit px-6 py-2.5 bg-[#4b2e1a] text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:bg-[#362112] active:scale-95 disabled:opacity-50 transition-all"
        >
          {loading ? "Syncing Data..." : "Refresh Dashboard"}
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-96 rounded-3xl border-2 border-dashed bg-white border-gray-200">
          <div className="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-400 font-semibold animate-pulse">Analyzing fabric data...</p>
        </div>
      ) : (
        <>
          {/* TOP STATS CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard label="Total Queries" value={totalQueries} color="border-l-amber-600" />
            <StatCard label="Active (7 Days)" value={timeStats.last7Days} color="border-l-blue-600" />
            <StatCard label="Monthly Reach" value={timeStats.last30Days} color="border-l-green-600" />
            <StatCard 
              label="Avg Response" 
              value={`${slaStats.averageResponseTimeHours || 0}h`} 
              subtext="SLA Speed" 
              color="border-l-red-600"
            />
          </div>

          {/* CHARTS SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ChartCard title="Query Status Distribution" className="lg:col-span-1">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    innerRadius={70}
                    outerRadius={90}
                    paddingAngle={8}
                    label
                  >
                    {statusChartData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-4 mt-2">
                {statusChartData.map((d, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-xs font-bold text-gray-600">
                    <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
                    {d.name}
                  </div>
                ))}
              </div>
            </ChartCard>

            <ChartCard title="Category-wise Demand" className="lg:col-span-2">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart
                  data={categoryStats.map(c => ({
                    name: c.CategoryName || "Other",
                    queries: c.totalQueries
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} />
                  <Tooltip cursor={{ fill: '#f9fafb' }} />
                  <Bar dataKey="queries" fill="#a16207" radius={[6, 6, 0, 0]} barSize={35} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* TOP USERS TABLE */}
          <SectionTable title="Top Engaged Users">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-400 uppercase text-[11px] tracking-widest font-bold">
                <tr>
                  <th className="px-6 py-4 text-left">User Details</th>
                  <th className="px-6 py-4 text-center">Role</th>
                  <th className="px-6 py-4 text-center">Organization</th>
                  <th className="px-6 py-4 text-right">Volume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {userStats.slice(0, 5).map((u) => (
                  <tr key={u.user.user_public_id} className="hover:bg-amber-50/40 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-800">{u.user.user_name}</div>
                      <div className="text-xs text-gray-400">{u.user.email}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-[10px] font-bold">
                        {u.user.user_role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-500 font-medium">
                      {u.user.company_name || "—"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-lg font-black text-[#4b2e1a]">{u.totalQueries}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SectionTable>

          {/* ADMINISTRATIVE FULL USER TABLE */}
          <SectionTable title="Full User Directory (Admin Overview)">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-gray-100 text-gray-500 text-[10px] uppercase font-black">
                <tr>
                  <th className="px-4 py-4">User Info</th>
                  <th className="px-4 py-4">Business Details</th>
                  <th className="px-4 py-4">GST / Products</th>
                  <th className="px-4 py-4 text-center">Verification</th>
                  <th className="px-4 py-4 text-center">Status</th>
                  <th className="px-4 py-4 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {allUsers.map((u) => (
                  <tr key={u.user_public_id} className="hover:bg-blue-50/30 transition align-top">
                    <td className="px-4 py-4 min-w-[200px]">
                      <div className="font-bold text-gray-800">{u.user_name}</div>
                      <div className="text-xs text-blue-600">{u.email}</div>
                      <div className="text-[10px] text-gray-400 mt-1">{u.phone_number}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-semibold text-gray-700">{u.company_name || "Personal"}</div>
                      <span className="text-[10px] px-2 py-0.5 bg-gray-100 rounded text-gray-500">
                        {u.user_role}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-xs font-mono text-gray-500">{u.gstin_number || "No GST"}</div>
                      <div className="text-[10px] text-gray-400 mt-1 italic max-w-[150px] truncate">
                        {Array.isArray(u.seller_products) && u.seller_products.length 
                          ? u.seller_products.join(", ") 
                          : "No categories listed"}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="flex flex-col gap-1 items-center">
                       <span className="block">
  Email: {u.is_email_verified ? "Yes" : "No"}
</span>
<span className="block">
  Phone: {u.is_phone_verified ? "Yes" : "No"}
</span>

                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <div className="font-bold mb-1">
                        {u.is_active ? 
                          <span className="text-green-600">Active</span> : 
                          <span className="text-red-400">Inactive</span>
                        }
                      </div>
                      <div className={`text-[10px] ${u.is_subscription_buyed ? 'text-amber-600 font-bold' : 'text-gray-300'}`}>
                        {u.is_subscription_buyed ? "★ SUBSCRIBED" : "FREE TIER"}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right text-gray-400 font-medium">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {allUsers.length === 0 && (
              <div className="p-12 text-center text-gray-400 font-medium italic">
                No registered users found in the directory.
              </div>
            )}
          </SectionTable>
        </>
      )}
    </div>
  );
}

/* ============================
   REUSABLE UI COMPONENTS
============================ */

function Badge({ label, active }) {
  return (
    <div className="flex items-center gap-1">
      <div className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-green-500' : 'bg-gray-300'}`} />
      <span className={`text-[9px] font-bold ${active ? 'text-green-700' : 'text-gray-400'}`}>
        {label}
      </span>
    </div>
  );
}

function StatCard({ label, value, subtext, color = "border-l-gray-200" }) {
  return (
    <div className={`rounded-2xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition-all border-l-4 ${color}`}>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
      <div className="flex items-baseline gap-2">
        <p className="mt-1 text-3xl font-black text-gray-800">{value ?? 0}</p>
        {subtext && <span className="text-[10px] font-bold text-gray-300 uppercase">{subtext}</span>}
      </div>
    </div>
  );
}

function ChartCard({ title, children, className = "" }) {
  return (
    <div className={`rounded-3xl border border-gray-100 bg-white p-6 shadow-sm ${className}`}>
      <h3 className="mb-6 text-sm font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-3">{title}</h3>
      {children}
    </div>
  );
}

function SectionTable({ title, children }) {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white shadow-sm overflow-hidden">
      <div className="px-8 py-5 bg-white border-b border-gray-50">
        <h3 className="font-black text-[#4b2e1a] uppercase text-xs tracking-widest">{title}</h3>
      </div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}