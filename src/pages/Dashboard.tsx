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
} from "recharts";
import { BsBoxSeam, BsBagCheck } from "react-icons/bs";
import { IoIosList } from "react-icons/io";
import { FiUsers } from "react-icons/fi";
import WelcomeBanner from "../components/welcomebanner";
import { getDashboardStats } from "../utils/localStorageDb";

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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="text-xs font-medium text-gray-500 mb-1">
                  Total Products
                </div>
                <div className="text-2xl font-bold text-gray-800">
                  {stats.totalServices}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <IoIosList size={22} />
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="text-xs font-medium text-gray-500 mb-1">
                  Total Items
                </div>
                <div className="text-2xl font-bold text-gray-800">
                  {stats.totalItems}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <BsBoxSeam size={20} />
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="text-xs font-medium text-gray-500 mb-1">
                  Total Users
                </div>
                <div className="text-2xl font-bold text-gray-800">
                  {stats.totalUsers}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <FiUsers size={20} />
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="text-xs font-medium text-gray-500 mb-1">
                  Total Orders
                </div>
                <div className="text-2xl font-bold text-gray-800">
                  {stats.totalOrders}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <BsBagCheck size={20} />
              </div>
            </div>
          </div>

          {/* 4 Small Graphs Grid (2 per row x 2 rows) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Graph 1: Total Products */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-base font-bold text-gray-800 m-0">
                    Total Products
                  </h2>
                  <p className="text-[11px] text-gray-400 mt-0.5 mb-0">
                    By category
                  </p>
                </div>
                <div className="px-2.5 py-0.5 bg-[#35D18B]/15 text-[#1c9c63] rounded-lg text-xs font-semibold">
                  {stats.totalServices}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={190}>
                <AreaChart
                  data={stats.productsByCategory}
                  margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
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
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} Products`, "Count"]}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#35D18B"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#productsGradient)"
                    dot={{ fill: "#35D18B", r: 3.5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Graph 2: Total Items */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-base font-bold text-gray-800 m-0">
                    Total Items
                  </h2>
                  <p className="text-[11px] text-gray-400 mt-0.5 mb-0">
                    Item pricing overview
                  </p>
                </div>
                <div className="px-2.5 py-0.5 bg-sky-50 text-sky-600 rounded-lg text-xs font-semibold">
                  {stats.totalItems}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={190}>
                <BarChart
                  data={stats.itemsBreakdown}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`₹${value}`, "Price"]}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="price"
                    fill="#0EA5E9"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Graph 3: Total Users */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-base font-bold text-gray-800 m-0">
                    Total Users
                  </h2>
                  <p className="text-[11px] text-gray-400 mt-0.5 mb-0">
                    Registered accounts
                  </p>
                </div>
                <div className="px-2.5 py-0.5 bg-purple-50 text-purple-600 rounded-lg text-xs font-semibold">
                  {stats.totalUsers}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={190}>
                <AreaChart
                  data={stats.usersGrowth}
                  margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="usersGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} Users`, "Total"]}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="users"
                    stroke="#8B5CF6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#usersGradient)"
                    dot={{ fill: "#8B5CF6", r: 3.5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Graph 4: Total Orders */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-base font-bold text-gray-800 m-0">
                    Total Orders
                  </h2>
                  <p className="text-[11px] text-gray-400 mt-0.5 mb-0">
                    Order value by customer
                  </p>
                </div>
                <div className="px-2.5 py-0.5 bg-amber-50 text-amber-600 rounded-lg text-xs font-semibold">
                  {stats.totalOrders}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={190}>
                <BarChart
                  data={stats.ordersBreakdown}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#64748b", fontSize: 10 }}
                    axisLine={{ stroke: "#e2e8f0" }}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`₹${value}`, "Order Amount"]}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="amount"
                    fill="#F59E0B"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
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
