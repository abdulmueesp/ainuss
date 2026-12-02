import {
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  Cell,
} from "recharts";
import { BsCart2, BsCloudFog2 } from "react-icons/bs";
import { IoIosList } from "react-icons/io";
import WelcomeBanner from "../components/welcomebanner";
import { getDashboardStats } from "../utils/localStorageDb";

const BADGE_BAR_COLORS = ["#35D18B", "#0EA5E9", "#8B5CF6", "#F59E0B", "#EC4899"];

const Dashboard = () => {
  const stats = getDashboardStats();

  return (
    <>
      <WelcomeBanner />
      <div className="min-h-full bg-gradient-to-br from-slate-50 to-slate-100 font-local2 p-4 lg:p-6 rounded-2xl">
        <div className="space-y-6">
          {/* Welcome Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-1">Hello 👋</h1>
              <p className="text-gray-500 text-sm m-0">
                Welcome back to Ainus Admin Panel
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#35D18B]/10 text-[#1c9c63] text-sm font-semibold self-start sm:self-auto">
              <span className="w-2.5 h-2.5 rounded-full bg-[#35D18B]" />
              {stats.inStockCount} of {stats.totalServices} Products In Stock
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="text-sm font-medium text-gray-500 mb-1">
                  Total Categories
                </div>
                <div className="text-3xl font-bold text-gray-800">
                  {stats.totalCategories}
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#35D18B]/15 text-[#22a86b] flex items-center justify-center">
                <BsCart2 size={24} />
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="text-sm font-medium text-gray-500 mb-1">
                  Total Badges
                </div>
                <div className="text-3xl font-bold text-gray-800">
                  {stats.totalBadges}
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <BsCloudFog2 size={24} />
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="text-sm font-medium text-gray-500 mb-1">
                  Total Products
                </div>
                <div className="text-3xl font-bold text-gray-800">
                  {stats.totalServices}
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <IoIosList size={26} />
              </div>
            </div>
          </div>

          {/* Charts Grid (Only 2 Graphs: Total Products & Total Badges) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Graph 1: Total Products (Area Chart by Category) */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-800 m-0">
                    Total Products
                  </h2>
                  <p className="text-xs text-gray-400 mt-1 mb-0">
                    Products distribution across categories
                  </p>
                </div>
                <div className="px-3 py-1 bg-[#35D18B]/15 text-[#1c9c63] rounded-lg text-sm font-semibold">
                  {stats.totalServices} Products
                </div>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart
                  data={stats.productsByCategory}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="productsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#35D18B" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#35D18B" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} Products`, "Count"]}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      boxShadow: "0 10px 15px -3px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#35D18B"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#productsGradient)"
                    dot={{ fill: "#35D18B", strokeWidth: 2, stroke: "#fff", r: 5 }}
                    activeDot={{ r: 7, fill: "#1c9c63" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Graph 2: Total Badges (Bar Chart of Highlight Badges) */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-800 m-0">
                    Total Badges
                  </h2>
                  <p className="text-xs text-gray-400 mt-1 mb-0">
                    Products tagged with each highlight badge
                  </p>
                </div>
                <div className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-sm font-semibold">
                  {stats.totalBadges} Badges
                </div>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={stats.badgesBreakdown}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} Products`, "Tagged"]}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      boxShadow: "0 10px 15px -3px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Bar dataKey="count" radius={[10, 10, 0, 0]} maxBarSize={48}>
                    {stats.badgesBreakdown.map((_, index) => (
                      <Cell
                        key={`badge-cell-${index}`}
                        fill={BADGE_BAR_COLORS[index % BADGE_BAR_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
