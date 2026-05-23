import React, { useContext, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  DollarSign,
  MousePointerClick,
  TrendingUp,
  Users,
  UserPlus,
  FileText,
  Megaphone,
} from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.5, ease: 'easeOut' } },
};

const ACTIVITY_ICONS = {
  lead: UserPlus,
  document: FileText,
  campaign: Megaphone,
};

const ACTIVITY_COLORS = {
  lead: 'text-emerald-400',
  document: 'text-blue-400',
  campaign: 'text-indigo-400',
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value ?? 0);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-md">
        <p className="text-slate-600 text-sm mb-2 font-medium">{label}</p>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center space-x-2 text-sm mt-1">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-slate-900 font-medium">{entry.name}:</span>
            <span className="text-slate-600">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export function Overview() {
  const { dashboardStats, showToast } = useContext(AppContext);

  const kpis = useMemo(() => {
    if (!dashboardStats) return [];

    return [
      {
        title: 'Total Ad Spend',
        value: formatCurrency(dashboardStats.total_ad_spend),
        change: 'Live from campaigns',
        isPositive: true,
        icon: DollarSign,
        color: 'text-blue-400',
      },
      {
        title: 'Leads Generated',
        value: dashboardStats.total_leads.toLocaleString(),
        change: 'All pipeline stages',
        isPositive: true,
        icon: Users,
        color: 'text-purple-400',
      },
      {
        title: 'Cost Per Lead',
        value: formatCurrency(dashboardStats.cost_per_lead),
        change: dashboardStats.total_leads > 0 ? 'Spend ÷ leads' : 'No leads yet',
        isPositive: dashboardStats.cost_per_lead <= 50,
        icon: MousePointerClick,
        color: 'text-emerald-400',
      },
      {
        title: 'Conversion Rate',
        value: `${dashboardStats.conversion_rate ?? 0}%`,
        change: 'Converted leads',
        isPositive: (dashboardStats.conversion_rate ?? 0) > 0,
        icon: TrendingUp,
        color: 'text-amber-400',
      },
    ];
  }, [dashboardStats]);

  if (!dashboardStats) {
    return <LoadingSpinner />;
  }

  const chartData = dashboardStats.chart_data ?? [];
  const activities = dashboardStats.recent_activities ?? [];

  return (
    <motion.div
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.title}
              variants={itemVariants}
              whileHover={{ scale: 1.01 }}
              className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-4">
                <div
                  className={`p-3 rounded-xl bg-slate-50 border border-slate-100 ${kpi.color}`}
                >
                  <Icon size={20} />
                </div>
                <span
                  className={`text-xs font-medium px-2 py-1 rounded-full bg-slate-50 ${kpi.isPositive ? 'text-emerald-600' : 'text-rose-600'}`}
                >
                  {kpi.change}
                </span>
              </div>
              <div>
                <p className="text-slate-500 text-sm font-medium">{kpi.title}</p>
                <h3 className="text-3xl font-bold text-slate-900 mt-1 tracking-tight">
                  {kpi.value}
                </h3>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-semibold text-slate-900">
              Traffic vs Conversions
            </h3>
            <div className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-600">
              Last 4 Weeks
            </div>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorConversions" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9333ea" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#9333ea" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{
                    stroke: '#cbd5e1',
                    strokeWidth: 1,
                    strokeDasharray: '3 3',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="traffic"
                  name="Ad Spend"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorTraffic)"
                  activeDot={{
                    r: 6,
                    fill: '#4f46e5',
                    stroke: '#fff',
                    strokeWidth: 2,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="conversions"
                  name="Leads"
                  stroke="#9333ea"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorConversions)"
                  activeDot={{
                    r: 6,
                    fill: '#9333ea',
                    stroke: '#fff',
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col shadow-sm hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-slate-900">Recent Activity</h3>
            <button
              onClick={() =>
                showToast('Full activity log will be available in V2.')
              }
              className="text-sm text-indigo-600 hover:text-indigo-800 cursor-pointer font-medium transition-colors"
            >
              View All
            </button>
          </div>

          <div className="flex-1 space-y-2">
            {activities.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No recent activity yet.</p>
            ) : (
              activities.map((activity) => {
                const Icon = ACTIVITY_ICONS[activity.type] || UserPlus;
                const iconColor =
                  ACTIVITY_COLORS[activity.type] || 'text-slate-400';

                return (
                  <div
                    key={activity.id}
                    className="flex items-start space-x-4 p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group"
                  >
                    <div
                      className={`mt-1 p-2 rounded-lg bg-slate-50 border border-slate-100 ${iconColor}`}
                    >
                      <Icon size={16} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-600 leading-snug">
                        <span className="font-semibold text-slate-900">
                          {activity.title}
                        </span>{' '}
                        — {activity.description}
                      </p>
                      <span className="text-xs text-slate-400 mt-1 block">
                        {activity.time_ago}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
