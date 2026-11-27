"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  Line,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from "recharts";
import {
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Percent,
  Package,
  Filter,
  RotateCcw,
  LayoutDashboard,
  Layers,
  Tag,
  Users,
  MapPin,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Calendar,
} from "lucide-react";

export interface DashboardData {
  kpi: {
    total_transactions: number;
    dated_transactions: number;
    undated_transactions: number;
    total_units_sold: number;
    total_gross_revenue: number;
    total_discount_cost: number;
    total_net_revenue: number;
    effective_discount_pct: number;
    avg_order_value: number;
    avg_units_per_txn: number;
  };
  monthly: Array<{
    sales_year_month: string;
    active_days: number;
    txn_count: number;
    total_units: number;
    gross_revenue: number;
    discount_amount: number;
    net_revenue: number;
    daily_avg_net_revenue: number;
    avg_order_value: number;
  }>;
  categories: Array<{
    category_name: string;
    txn_count: number;
    total_units: number;
    gross_revenue: number;
    discount_amount: number;
    net_revenue: number;
    revenue_share_pct: number;
    avg_order_value: number;
  }>;
  priceTiers: Array<{
    price_tier: string;
    txn_count: number;
    total_units: number;
    net_revenue: number;
    revenue_share_pct: number;
    avg_order_value: number;
  }>;
  discounts: Array<{
    discount_tier: string;
    discount_rate: number;
    txn_count: number;
    txn_share_pct: number;
    avg_qty: number;
    gross_revenue: number;
    discount_amount: number;
    net_revenue: number;
    avg_order_value: number;
  }>;
  employees: Array<{
    employee_id: number;
    employee_name: string;
    base_city: string;
    tenure_years: number;
    txn_count: number;
    net_revenue: number;
    avg_order_value: number;
    effective_discount_pct: number;
  }>;
  topProducts: Array<{
    product_id: number;
    product_name: string;
    category_name: string;
    product_class: string;
    price_tier: string;
    unit_price: number;
    txn_count: number;
    total_units: number;
    net_revenue: number;
    avg_order_value: number;
  }>;
  cities: Array<{
    city_id: number;
    city_name: string;
    active_customers: number;
    txn_count: number;
    net_revenue: number;
    avg_order_value: number;
  }>;
  customerSegments: Array<{
    spend_quartile: number;
    customer_segment: string;
    customer_count: number;
    avg_txns: number;
    avg_spend: number;
    segment_net_revenue: number;
    revenue_share_pct: number;
    avg_order_value: number;
  }>;
  filterOptions: {
    months: string[];
    categories: string[];
    discounts: string[];
    priceTiers: string[];
  };
}

function fmtUsdCompact(val: number): string {
  if (val >= 1_000_000_000) return `$${(val / 1_000_000_000).toFixed(2)}B`;
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(1)}K`;
  return `$${val.toFixed(2)}`;
}

function fmtUsdExact(val: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(val);
}

function fmtInt(val: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(val));
}

function fmtIntCompact(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}K`;
  return fmtInt(val);
}

const MONTH_LABELS: Record<string, string> = {
  "2018-01": "Jan 2018",
  "2018-02": "Feb 2018",
  "2018-03": "Mar 2018",
  "2018-04": "Apr 2018",
  "2018-05": "Mei 2018 (9 hr)",
  Undated: "Tanpa Tanggal",
};

const TIER_COLORS = ["#10b981", "#06b6d4", "#3b82f6", "#64748b"];
const SEGMENT_COLORS = ["#10b981", "#22d3ee", "#f59e0b", "#64748b"];

const NAV_ITEMS = [
  { id: "overview", label: "Ringkasan Eksekutif", icon: LayoutDashboard },
  { id: "trend-category", label: "Tren & Kategori", icon: Layers },
  { id: "discount-price", label: "Diskon & Price Tier", icon: Tag },
  { id: "customer-segment", label: "Segmen Pelanggan", icon: Users },
  { id: "product-team-city", label: "Produk, Tim & Kota", icon: MapPin },
  { id: "insights", label: "Insight & Rekomendasi", icon: Lightbulb },
];

export default function DashboardClient({
  initialData,
}: {
  initialData: DashboardData;
}) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [month, setMonth] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [discount, setDiscount] = useState<string>("all");
  const [priceTier, setPriceTier] = useState<string>("all");
  const [activeNav, setActiveNav] = useState<string>("overview");
  const [loading, setLoading] = useState<boolean>(false);

  const fetchFiltered = useCallback(
    async (m: string, c: string, d: string, p: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          month: m,
          category: c,
          discount: d,
          priceTier: p,
        });
        const res = await fetch(`/api/dashboard?${params.toString()}`);
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (month === "all" && category === "all" && discount === "all" && priceTier === "all") {
      setData(initialData);
      return;
    }
    fetchFiltered(month, category, discount, priceTier);
  }, [month, category, discount, priceTier, initialData, fetchFiltered]);

  const resetFilters = () => {
    setMonth("all");
    setCategory("all");
    setDiscount("all");
    setPriceTier("all");
  };

  const scrollToSection = (id: string) => {
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const monthlyChartData = data.monthly.map((m) => ({
    ...m,
    label: MONTH_LABELS[m.sales_year_month] || m.sales_year_month,
    netRevM: Number((m.net_revenue / 1_000_000).toFixed(2)),
    dailyAvgM: Number((m.daily_avg_net_revenue / 1_000_000).toFixed(2)),
  }));

  const categoryChartData = data.categories.map((c) => ({
    ...c,
    netRevM: Number((c.net_revenue / 1_000_000).toFixed(2)),
  }));

  const priceTierChartData = data.priceTiers.map((p) => ({
    ...p,
    netRevM: Number((p.net_revenue / 1_000_000).toFixed(2)),
  }));

  const discountChartData = data.discounts.map((d) => ({
    ...d,
    netRevM: Number((d.net_revenue / 1_000_000).toFixed(2)),
    discCostM: Number((d.discount_amount / 1_000_000).toFixed(2)),
  }));

  const hasActiveFilter =
    month !== "all" || category !== "all" || discount !== "all" || priceTier !== "all";

  return (
    <div className="min-h-screen flex bg-[#090d16] text-slate-100">
      {/* Sidebar Navigation - stretches full height cleanly */}
      <aside className="w-60 shrink-0 bg-[#0d1320] border-r border-slate-800/80 flex flex-col justify-between p-5">
        <div className="space-y-7">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Retail Analytics
                </p>
                <p className="text-sm font-semibold text-slate-100 leading-tight">
                  Grocery BI Suite
                </p>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
              Pemantauan performa penjualan, struktur harga, efektivitas diskon, dan segmen pelanggan.
            </p>
          </div>

          <nav className="space-y-1">
            <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Navigasi Bagian
            </p>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
                    isActive
                      ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="rounded-xl bg-[#11192b] border border-slate-800 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
              <Calendar className="w-3.5 h-3.5" />
              <span>Konteks Periode</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Cakupan historis: <span className="font-semibold text-white">1 Jan – 9 Mei 2018</span> (129 hari aktif).
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Bulan Mei hanya mencakup 9 hari; evaluasi tren menggunakan <span className="text-cyan-300">Daily Run-Rate</span>.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/80 space-y-1.5 text-[11px] text-slate-400">
          <p className="font-medium text-slate-300">Cakupan Data Aktif</p>
          <p>6.758.125 transaksi ritel</p>
          <p>98.759 pelanggan · 96 kota</p>
          <p>452 SKU · 11 kategori · 23 staf</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-6 lg:p-7 space-y-6">
        {/* Header & Context */}
        <section id="overview" className="space-y-4">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Laporan Performa Komersial
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800/90 text-slate-300 border border-slate-700/70">
                  Periode: 1 Jan – 9 Mei 2018
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800/90 text-slate-300 border border-slate-700/70">
                  Sumber: Data Transaksi Penjualan Ritel
                </span>
              </div>
              <h1 className="text-2xl lg:text-[26px] font-bold tracking-tight text-white">
                Grocery Sales &amp; Revenue Performance Analysis
              </h1>
              <p className="text-xs lg:text-sm text-slate-400 mt-1">
                Evaluasi komprehensif Net Revenue, efektivitas promosi diskon, kontribusi kategori &amp; Price Tier, serta distribusi segmen pelanggan dan wilayah operasional.
              </p>
            </div>

            {loading && (
              <div className="text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 rounded-lg self-start">
                Memperbarui metrik...
              </div>
            )}
          </div>

          {/* Global Filter Bar */}
          <div className="rounded-xl bg-[#101726] border border-slate-800/90 p-3.5 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300 mr-1">
              <Filter className="w-3.5 h-3.5 text-emerald-400" />
              <span>Filter Global:</span>
            </div>

            <select
              aria-label="Filter Bulan"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="bg-[#0b101b] border border-slate-700/80 text-slate-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Semua Periode (Jan–Mei + Undated)</option>
              {data.filterOptions.months.map((m) => (
                <option key={m} value={m}>
                  {MONTH_LABELS[m] || m}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Kategori"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-[#0b101b] border border-slate-700/80 text-slate-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Semua Kategori (11)</option>
              {data.filterOptions.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Diskon"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="bg-[#0b101b] border border-slate-700/80 text-slate-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Semua Tier Diskon</option>
              {data.filterOptions.discounts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter Price Tier"
              value={priceTier}
              onChange={(e) => setPriceTier(e.target.value)}
              className="bg-[#0b101b] border border-slate-700/80 text-slate-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Semua Price Tier</option>
              {data.filterOptions.priceTiers.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            {hasActiveFilter && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          {/* KPI Row (5 Cards) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">Total Net Revenue</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold text-white tracking-tight">
                  {fmtUsdCompact(data.kpi.total_net_revenue)}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Gross: {fmtUsdCompact(data.kpi.total_gross_revenue)}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">Total Transaksi</span>
                <ShoppingCart className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold text-white tracking-tight">
                  {fmtIntCompact(data.kpi.total_transactions)}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  {fmtInt(data.kpi.undated_transactions)} transaksi tanpa tanggal
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">Average Order Value</span>
                <TrendingUp className="w-4 h-4 text-blue-400" />
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold text-white tracking-tight">
                  {fmtUsdExact(data.kpi.avg_order_value)}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Rata-rata {data.kpi.avg_units_per_txn} unit / transaksi
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">Total Unit Terjual</span>
                <Package className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold text-white tracking-tight">
                  {fmtIntCompact(data.kpi.total_units_sold)}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Volume stabil di ~13 unit/order
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#111827] border border-slate-800 p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">Total Biaya Diskon</span>
                <Percent className="w-4 h-4 text-amber-400" />
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold text-amber-300 tracking-tight">
                  {fmtUsdCompact(data.kpi.total_discount_cost)}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Effective rate: {data.kpi.effective_discount_pct}% dari Gross
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Row 1: Monthly Trend + Category Performance */}
        <section id="trend-category" className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-6 rounded-xl bg-[#111827] border border-slate-800 p-5 flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Tren Net Revenue Bulanan &amp; Daily Run-Rate
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Run-rate harian konsisten di ~$33,2M–$33,3M/hari; penurunan total Mei karena periode parsial 9 hari.
                </p>
              </div>
              <span className="shrink-0 text-[11px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                Transaksi bertanggal
              </span>
            </div>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyChartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={{ stroke: "#334155" }} />
                  <YAxis
                    yAxisId="left"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    axisLine={{ stroke: "#334155" }}
                    tickFormatter={(v) => `$${v}M`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 45]}
                    tick={{ fill: "#22d3ee", fontSize: 11 }}
                    axisLine={{ stroke: "#334155" }}
                    tickFormatter={(v) => `$${v}M/hr`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(value: number, name: string) => [
                      `$${value.toLocaleString("en-US")}M`,
                      name === "netRevM" ? "Total Net Revenue" : "Rata-rata Harian (Run-Rate)",
                    ]}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }}
                    formatter={(val) =>
                      val === "netRevM" ? "Total Net Revenue ($M)" : "Daily Run-Rate ($M/hari)"
                    }
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="netRevM"
                    fill="#10b981"
                    radius={[5, 5, 0, 0]}
                    barSize={38}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="dailyAvgM"
                    stroke="#22d3ee"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#22d3ee" }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-6 rounded-xl bg-[#111827] border border-slate-800 p-5 flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Kontribusi Net Revenue per Kategori Produk
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Confections (12,9%) &amp; Meat (11,4%) memimpin volume, sementara Grain unggul AOV ($775).
                </p>
              </div>
              <span className="shrink-0 text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                11 Kategori
              </span>
            </div>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 24, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickFormatter={(v) => `$${v}M`}
                    axisLine={{ stroke: "#334155" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="category_name"
                    width={82}
                    tick={{ fill: "#cbd5e1", fontSize: 11 }}
                    axisLine={{ stroke: "#334155" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(value: number, _name: string, item: { payload?: { revenue_share_pct?: number; avg_order_value?: number } }) => [
                      `$${value}M (${item?.payload?.revenue_share_pct ?? 0}% · AOV $${item?.payload?.avg_order_value ?? 0})`,
                      "Net Revenue",
                    ]}
                  />
                  <Bar dataKey="netRevM" radius={[0, 4, 4, 0]} barSize={16} isAnimationActive={false}>
                    {categoryChartData.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={idx < 2 ? "#10b981" : idx < 5 ? "#06b6d4" : "#3b82f6"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Row 2: Discount Effectiveness & Price Tier */}
        <section id="discount-price" className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-6 rounded-xl bg-[#111827] border border-slate-800 p-5">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Efektivitas Diskon terhadap Volume &amp; AOV
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Diskon 10% &amp; 20% tidak menaikkan rata-rata kuantitas (~13,0 unit), namun menggerus AOV &amp; margin bruto sebesar $133,8M.
                </p>
              </div>
              <span className="shrink-0 text-[11px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                Temuan Kunci #1
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              {discountChartData.map((d) => (
                <div
                  key={d.discount_tier}
                  className="rounded-lg bg-[#0c1220] border border-slate-800/90 p-3 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">{d.discount_tier}</span>
                    <span className="text-[11px] text-slate-400">{d.txn_share_pct}% txn</span>
                  </div>
                  <p className="text-lg font-bold text-white">{fmtUsdCompact(d.net_revenue)}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/70">
                    <span>Avg Qty: <strong className="text-cyan-300">{d.avg_qty}</strong></span>
                    <span>AOV: <strong className="text-emerald-300">${d.avg_order_value}</strong></span>
                  </div>
                  <p className="text-[10px] text-amber-300/90">
                    Biaya diskon: {fmtUsdCompact(d.discount_amount)}
                  </p>
                </div>
              ))}
            </div>

            <div className="h-[175px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={discountChartData} margin={{ top: 5, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="discount_tier" tick={{ fill: "#cbd5e1", fontSize: 11 }} axisLine={{ stroke: "#334155" }} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={(v) => `$${v}`} axisLine={{ stroke: "#334155" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Bar dataKey="avg_order_value" name="Average Order Value ($)" fill="#06b6d4" radius={[4, 4, 0, 0]} barSize={36} isAnimationActive={false} />
                  <Bar dataKey="discCostM" name="Biaya Diskon ($M)" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={36} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-6 rounded-xl bg-[#111827] border border-slate-800 p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Konsentrasi Revenue berdasarkan Price Tier Produk
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  SKU Premium (≥$75) &amp; Mid-High ($50–$74,99) menyumbang 76,7% Net Revenue dengan korelasi harga–kuantitas nol (r = -0,0002).
                </p>
              </div>
              <span className="shrink-0 text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                Temuan Kunci #2
              </span>
            </div>

            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priceTierChartData} margin={{ top: 8, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="price_tier" tick={{ fill: "#cbd5e1", fontSize: 11 }} axisLine={{ stroke: "#334155" }} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} tickFormatter={(v) => `$${v}M`} axisLine={{ stroke: "#334155" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(val: number, _name: string, item: { payload?: { revenue_share_pct?: number; avg_order_value?: number } }) => [
                      `$${val}M (${item?.payload?.revenue_share_pct ?? 0}% · AOV $${item?.payload?.avg_order_value ?? 0})`,
                      "Net Revenue",
                    ]}
                  />
                  <Bar dataKey="netRevM" radius={[5, 5, 0, 0]} barSize={46} isAnimationActive={false}>
                    {priceTierChartData.map((_, idx) => (
                      <Cell key={idx} fill={TIER_COLORS[idx % TIER_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
              {priceTierChartData.map((p, idx) => (
                <div key={p.price_tier} className="rounded-lg bg-[#0c1220] border border-slate-800/80 p-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: TIER_COLORS[idx % TIER_COLORS.length] }} />
                    <span className="text-[11px] font-medium text-slate-300 truncate">{p.price_tier}</span>
                  </div>
                  <p className="text-sm font-bold text-white mt-1">{p.revenue_share_pct}%</p>
                  <p className="text-[10px] text-slate-400">AOV ${p.avg_order_value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Row 3: Customer Segments + Top Products Table */}
        <section id="customer-segment" className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-5 rounded-xl bg-[#111827] border border-slate-800 p-5">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Segmentasi Pelanggan (Kuartil Pengeluaran)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  25% pelanggan teratas (Q1) menyumbang 44,1% revenue karena AOV 6,0x lebih tinggi ($1.089 vs $181), bukan frekuensi beli.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {data.customerSegments.map((seg, idx) => (
                <div key={seg.spend_quartile} className="rounded-lg bg-[#0c1220] border border-slate-800/90 p-3">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-200">{seg.customer_segment}</span>
                    <span className="font-bold text-white">
                      {fmtUsdCompact(seg.segment_net_revenue)} ({seg.revenue_share_pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-2">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(seg.revenue_share_pct * 2, 100)}%`,
                        backgroundColor: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
                    <span>{fmtInt(seg.customer_count)} pelanggan</span>
                    <span>Avg Txn: <strong className="text-slate-200">{seg.avg_txns}</strong></span>
                    <span>AOV: <strong className="text-emerald-300">${seg.avg_order_value}</strong></span>
                    <span>Spend/Cust: <strong className="text-cyan-300">{fmtUsdCompact(seg.avg_spend)}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div id="product-team-city" className="xl:col-span-7 rounded-xl bg-[#111827] border border-slate-800 p-5">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Top 10 Produk Berdasarkan Net Revenue
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Seluruh SKU unggulan berada pada rentang harga $95–$100 dengan volume penjualan merata (~191K–197K unit).
                </p>
              </div>
              <span className="shrink-0 text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                452 Total SKU
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                    <th className="py-2 pr-3 font-medium">Produk</th>
                    <th className="py-2 px-2 font-medium">Kategori</th>
                    <th className="py-2 px-2 font-medium">Kelas</th>
                    <th className="py-2 px-2 font-medium text-right">Harga</th>
                    <th className="py-2 px-2 font-medium text-right">Unit</th>
                    <th className="py-2 pl-2 font-medium text-right">Net Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {data.topProducts.map((p) => (
                    <tr key={p.product_id} className="hover:bg-slate-800/30">
                      <td className="py-2 pr-3 font-medium text-slate-100">{p.product_name}</td>
                      <td className="py-2 px-2 text-slate-300">{p.category_name}</td>
                      <td className="py-2 px-2">
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700/70">
                          {p.product_class}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-right text-slate-300">${p.unit_price.toFixed(2)}</td>
                      <td className="py-2 px-2 text-right text-slate-300">{fmtInt(p.total_units)}</td>
                      <td className="py-2 pl-2 text-right font-semibold text-emerald-300">
                        {fmtUsdCompact(p.net_revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Row 4: Top Employees & Top Cities */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-6 rounded-xl bg-[#111827] border border-slate-800 p-5">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Top 10 Tenaga Penjual (23 Karyawan Aktif)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Distribusi produktivitas sangat seimbang ($186,3M–$190,0M per staf; spread hanya 2,0%).
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                    <th className="py-2 pr-2 font-medium">Nama Staf</th>
                    <th className="py-2 px-2 font-medium">Kota Basis</th>
                    <th className="py-2 px-2 font-medium text-right">Masa Kerja</th>
                    <th className="py-2 px-2 font-medium text-right">Transaksi</th>
                    <th className="py-2 px-2 font-medium text-right">AOV</th>
                    <th className="py-2 pl-2 font-medium text-right">Net Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {data.employees.slice(0, 10).map((e) => (
                    <tr key={e.employee_id} className="hover:bg-slate-800/30">
                      <td className="py-1.5 pr-2 font-medium text-slate-100">{e.employee_name}</td>
                      <td className="py-1.5 px-2 text-slate-300">{e.base_city}</td>
                      <td className="py-1.5 px-2 text-right text-slate-300">{e.tenure_years} thn</td>
                      <td className="py-1.5 px-2 text-right text-slate-300">{fmtInt(e.txn_count)}</td>
                      <td className="py-1.5 px-2 text-right text-cyan-300">${e.avg_order_value}</td>
                      <td className="py-1.5 pl-2 text-right font-semibold text-emerald-300">
                        {fmtUsdCompact(e.net_revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="xl:col-span-6 rounded-xl bg-[#111827] border border-slate-800 p-5">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Top 10 Kota Pelanggan (96 Kota di Amerika Serikat)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Top 10 kota menyumbang 10,98% revenue nasional; tidak ada ketergantungan wilayah ekstrem.
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                    <th className="py-2 pr-2 font-medium">Kota</th>
                    <th className="py-2 px-2 font-medium text-right">Pelanggan Aktif</th>
                    <th className="py-2 px-2 font-medium text-right">Transaksi</th>
                    <th className="py-2 px-2 font-medium text-right">AOV</th>
                    <th className="py-2 pl-2 font-medium text-right">Net Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {data.cities.map((c) => (
                    <tr key={c.city_id} className="hover:bg-slate-800/30">
                      <td className="py-1.5 pr-2 font-medium text-slate-100">{c.city_name}</td>
                      <td className="py-1.5 px-2 text-right text-slate-300">{fmtInt(c.active_customers)}</td>
                      <td className="py-1.5 px-2 text-right text-slate-300">{fmtInt(c.txn_count)}</td>
                      <td className="py-1.5 px-2 text-right text-cyan-300">${c.avg_order_value}</td>
                      <td className="py-1.5 pl-2 text-right font-semibold text-emerald-300">
                        {fmtUsdCompact(c.net_revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Row 5: Insights, Recommendations & Data Quality Notes */}
        <section id="insights" className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-4 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <h2 className="text-sm font-semibold text-white">Ringkasan Temuan Utama</h2>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
              <li>
                <strong className="text-white">1. Paradoks Diskon ($133,8M):</strong> Transaksi diskon 10% dan 20% mencatat rata-rata kuantitas identik (~13,0 unit/transaksi, r = 0,0002), sehingga diskon menurunkan AOV tanpa mendorong volume unit.
              </li>
              <li>
                <strong className="text-white">2. Dominasi Price Tier Tinggi:</strong> Produk ≥$50 menyumbang 76,7% Net Revenue ($3,32B) karena jumlah unit per transaksi tidak sensitif terhadap harga (r = -0,0002).
              </li>
              <li>
                <strong className="text-white">3. Stabilitas Run-Rate Harian:</strong> Setelah normalisasi hari aktif, kinerja harian stabil di $33,19M–$33,31M/hari dari Januari hingga 9 Mei 2018.
              </li>
            </ul>
          </div>

          <div className="xl:col-span-4 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
            <div className="flex items-center gap-2 text-cyan-400">
              <Lightbulb className="w-4 h-4" />
              <h2 className="text-sm font-semibold text-white">Rekomendasi Strategis</h2>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
              <li>
                <strong className="text-white">1. Restrukturisasi Promo Diskon:</strong> Ubah diskon flat 20% ($89,0M) menjadi promo bersyarat (misal minimum pembelian ≥16 unit atau bundling kategori bernilai tinggi) agar mendorong kenaikan basket size.
              </li>
              <li>
                <strong className="text-white">2. Prioritaskan Merchandising Premium &amp; Grain:</strong> Tingkatkan ketersediaan stok &amp; cross-sell SKU kategori Grain ($11,57M/SKU) dan tier Premium yang menjadi penggerak utama revenue.
              </li>
              <li>
                <strong className="text-white">3. Program Retensi &amp; Upselling Q2–Q3:</strong> Fokuskan program loyalitas pada segmen Q1 (44,1% revenue) serta dorong upselling item harga menengah–tinggi ke segmen Q2–Q3 yang sudah berfrekuensi tinggi (~67 transaksi).
              </li>
            </ul>
          </div>

          <div className="xl:col-span-4 rounded-xl bg-[#111827] border border-slate-800 p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-400">
              <AlertTriangle className="w-4 h-4" />
              <h2 className="text-sm font-semibold text-white">Definisi, Asumsi &amp; Kualitas Data</h2>
            </div>
            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <li>
                <strong className="text-white">Rekonstruksi Revenue:</strong> Kolom TotalPrice sumber bernilai 0 pada seluruh 6,76 juta baris; Net Revenue dihitung sebagai <span className="text-cyan-300">Quantity × Price × (1 - Discount)</span>.
              </li>
              <li>
                <strong className="text-white">Kelengkapan Tanggal:</strong> 67.526 transaksi (1,00%) tidak memiliki tanggal penjualan dan dikecualikan dari grafik tren bulanan namun tetap dihitung pada total keseluruhan.
              </li>
              <li>
                <strong className="text-white">Batasan Interpretasi:</strong> Dataset tidak memuat biaya pokok (COGS) sehingga profitabilitas/margin bersih belum dapat diukur; korelasi observasional tidak menyimpulkan hubungan sebab-akibat langsung.
              </li>
            </ul>
          </div>
        </section>

        <footer className="pt-2 pb-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>Grocery Sales &amp; Revenue Performance Analysis · Disiapkan oleh Yohanes Dimas Pratama (Data Analyst)</span>
          <span>Periode Pelaporan: 1 Januari – 9 Mei 2018 · Seluruh angka direkonsiliasi terhadap 6.758.125 transaksi</span>
        </footer>
      </main>
    </div>
  );
}
