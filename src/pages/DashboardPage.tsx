import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  CreditCard,
  Receipt,
  RotateCcw,
  Truck,
  RefreshCw,
  AlertTriangle,
  ArrowUpRight,
  Store,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { TimeRangeKey } from '../types';
import { formatCurrency, formatNumber, formatPercent, formatDateYMD, getDaysAgoDate } from '../utils/format';

const TIME_RANGES: { key: TimeRangeKey; label: string; days: number }[] = [
  { key: 'today', label: '今日', days: 1 },
  { key: '7d', label: '近 7 天', days: 7 },
  { key: '30d', label: '近 30 天', days: 30 },
];

export const DashboardPage: React.FC = () => {
  const { state, syncOrders } = useApp();
  const navigate = useNavigate();
  const [range, setRange] = useState<TimeRangeKey>('30d');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('all');
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      await syncOrders(selectedStoreId === 'all' ? undefined : selectedStoreId);
    } finally {
      setSyncing(false);
    }
  };

  const rangeDays = TIME_RANGES.find((r) => r.key === range)?.days || 30;

  const { kpis, trendData, storeShareData } = useMemo(() => {
    const cutoffDate = formatDateYMD(getDaysAgoDate(rangeDays - 1));
    const filteredMetrics = state.dailyMetrics.filter(
      (m) =>
        m.date >= cutoffDate && (selectedStoreId === 'all' || m.storeId === selectedStoreId)
    );

    let gmv = 0;
    let refundAmount = 0;
    let ordersCount = 0;

    const byDate = new Map<string, { date: string; gmv: number; netSales: number; orders: number }>();
    const byStore = new Map<string, number>();

    for (const m of filteredMetrics) {
      gmv += m.gmv;
      refundAmount += m.refundAmount;
      ordersCount += m.orders;

      const curDate = byDate.get(m.date) || {
        date: m.date.slice(5),
        gmv: 0,
        netSales: 0,
        orders: 0,
      };
      curDate.gmv += m.gmv;
      curDate.netSales += Math.max(0, m.gmv - m.refundAmount);
      curDate.orders += m.orders;
      byDate.set(m.date, curDate);

      byStore.set(m.storeId, (byStore.get(m.storeId) || 0) + m.gmv);
    }

    const netSales = Math.max(0, gmv - refundAmount);
    const avgOrderValue = ordersCount > 0 ? Math.round(gmv / ordersCount) : 0;
    const refundRate = gmv > 0 ? refundAmount / gmv : 0;

    const pendingShipments = state.orders.filter(
      (o) =>
        o.status === 'pending_shipment' &&
        (selectedStoreId === 'all' || o.storeId === selectedStoreId)
    ).length;

    // 趋势图：选择“今日”时依然展示近 7 天趋势以便清晰观察走势，选择 7d/30d 展示对应周期
    const chartDays = range === 'today' ? 7 : rangeDays;
    const chartCutoff = formatDateYMD(getDaysAgoDate(chartDays - 1));
    const chartMap = new Map<string, { fullDate: string; date: string; gmv: number; netSales: number }>();
    for (const m of state.dailyMetrics) {
      if (m.date < chartCutoff) continue;
      if (selectedStoreId !== 'all' && m.storeId !== selectedStoreId) continue;
      const cur = chartMap.get(m.date) || {
        fullDate: m.date,
        date: m.date.slice(5),
        gmv: 0,
        netSales: 0,
      };
      cur.gmv += m.gmv;
      cur.netSales += Math.max(0, m.gmv - m.refundAmount);
      chartMap.set(m.date, cur);
    }
    const trendList = Array.from(chartMap.values()).sort((a, b) =>
      a.fullDate.localeCompare(b.fullDate)
    );

    // 各店铺销售占比（不受单店过滤隐藏其它店，或单店时突出展示）
    const allStoreMap = new Map<string, number>();
    for (const m of state.dailyMetrics) {
      if (m.date < cutoffDate) continue;
      allStoreMap.set(m.storeId, (allStoreMap.get(m.storeId) || 0) + m.gmv);
    }
    const totalAllGmv = Array.from(allStoreMap.values()).reduce((a, b) => a + b, 0) || 1;

    const shareList = state.stores
      .map((s) => {
        const val = allStoreMap.get(s.id) || 0;
        return {
          id: s.id,
          name: s.name,
          value: val,
          ratio: val / totalAllGmv,
          color: s.color,
        };
      })
      .sort((a, b) => b.value - a.value);

    return {
      kpis: {
        gmv,
        netSales,
        ordersCount,
        avgOrderValue,
        refundRate,
        pendingShipments,
      },
      trendData: trendList,
      storeShareData: shareList,
    };
  }, [state.dailyMetrics, state.orders, state.stores, range, rangeDays, selectedStoreId]);

  const lowStockProducts = useMemo(
    () => state.products.filter((p) => p.stock < p.safetyStock),
    [state.products]
  );
  const afterSaleOrders = useMemo(
    () => state.orders.filter((o) => o.status === 'after_sale'),
    [state.orders]
  );

  const kpiCards = [
    {
      label: '成交总额 (GMV)',
      value: formatCurrency(kpis.gmv),
      delta: '+12.4%',
      positive: true,
      icon: CreditCard,
      accent: 'text-blue-600 bg-blue-50',
    },
    {
      label: '净销售额',
      value: formatCurrency(kpis.netSales),
      delta: '+11.8%',
      positive: true,
      icon: TrendingUp,
      accent: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: '有效订单量',
      value: `${formatNumber(kpis.ordersCount)} 笔`,
      delta: '+9.6%',
      positive: true,
      icon: ShoppingBag,
      accent: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: '平均客单价',
      value: formatCurrency(kpis.avgOrderValue),
      delta: '+2.5%',
      positive: true,
      icon: Receipt,
      accent: 'text-sky-600 bg-sky-50',
    },
    {
      label: '综合退款率',
      value: formatPercent(kpis.refundRate, 2),
      delta: '-0.3%',
      positive: true,
      icon: RotateCcw,
      accent: 'text-amber-600 bg-amber-50',
    },
    {
      label: '待发货订单',
      value: `${kpis.pendingShipments} 笔`,
      delta: kpis.pendingShipments > 10 ? '需及时打单' : '履约正常',
      positive: kpis.pendingShipments <= 10,
      icon: Truck,
      accent: 'text-rose-600 bg-rose-50',
      onClick: () => navigate('/orders?status=pending_shipment'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* 顶部筛选与快捷操作栏 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">经营总览看板</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            实时汇聚 {state.stores.length} 家天猫授权店铺交易与履约数据 · 最近同步 {state.lastGlobalSyncAt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* 时间维度切换 */}
          <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200/80 shadow-xs">
            {TIME_RANGES.map((item) => (
              <button
                key={item.key}
                onClick={() => setRange(item.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  range === item.key
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* 店铺筛选 */}
          <select
            value={selectedStoreId}
            onChange={(e) => setSelectedStoreId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-xs cursor-pointer"
          >
            <option value="all">全部天猫店铺 ({state.stores.length}家)</option>
            {state.stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-xs transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? '同步中...' : '拉取最新订单'}</span>
          </button>
        </div>
      </div>

      {/* 6 项核心 KPI 卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              onClick={card.onClick}
              className={`bg-white rounded-2xl border border-slate-200/80 p-4.5 shadow-xs transition-all ${
                card.onClick ? 'cursor-pointer hover:border-blue-300 hover:shadow-sm' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-slate-500">{card.label}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-xl font-bold text-slate-900 tabular-nums tracking-tight">
                {card.value}
              </div>
              <div className="mt-2 flex items-center gap-1 text-[11px] font-medium">
                {card.delta.startsWith('+') || card.delta.startsWith('-') ? (
                  <>
                    {card.delta.startsWith('+') ? (
                      <TrendingUp className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-emerald-600" />
                    )}
                    <span className="text-emerald-600 tabular-nums">{card.delta}</span>
                    <span className="text-slate-400 ml-0.5">较上周期</span>
                  </>
                ) : (
                  <span className={card.positive ? 'text-emerald-600' : 'text-rose-600'}>
                    {card.delta}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 图表主区：左 8 列趋势折线图 + 右 4 列店铺占比环形图 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-[15px] font-bold text-slate-900">
                {range === '30d' ? '近 30 天销售趋势' : '近 7 天销售趋势'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                成交总额 (GMV) 与净销售额日度走势对比
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                成交总额 GMV
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                净销售额
              </span>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gmvAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="netAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={(v) => `¥${Math.round(v / 10000)}万`}
                  width={56}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, name: string) => [
                    formatCurrency(value),
                    name === 'gmv' ? '成交总额 GMV' : '净销售额',
                  ]}
                  labelFormatter={(label) => `日期：${label}`}
                />
                <Area
                  type="monotone"
                  dataKey="gmv"
                  stroke="#2563EB"
                  strokeWidth={2.4}
                  fillOpacity={1}
                  fill="url(#gmvAreaGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="netSales"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#netAreaGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col">
          <div className="mb-3">
            <h3 className="text-[15px] font-bold text-slate-900">各店铺销售占比</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              按{TIME_RANGES.find((r) => r.key === range)?.label} GMV 贡献拆分
            </p>
          </div>

          <div className="h-[195px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={storeShareData.filter((s) => s.value > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={2.5}
                  dataKey="value"
                >
                  {storeShareData
                    .filter((s) => s.value > 0)
                    .map((entry) => (
                      <Cell key={entry.id} fill={entry.color} stroke="none" />
                    ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [formatCurrency(value), 'GMV']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 space-y-2.5 flex-1">
            {storeShareData.slice(0, 6).map((item) => (
              <div key={item.id} className="flex items-center justify-between text-xs gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-slate-700 font-medium truncate">{item.name}</span>
                </div>
                <div className="flex items-center gap-2.5 shrink-0 tabular-nums">
                  <span className="font-semibold text-slate-900">{formatCurrency(item.value)}</span>
                  <span className="text-slate-400 w-10 text-right">{formatPercent(item.ratio, 1)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 底部双栏：经营待办预警 + 店铺运营状态速览 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15px] font-bold text-slate-900">运营待办与风险预警</h3>
            <span className="text-xs text-slate-400">实时监测</span>
          </div>

          <div className="space-y-3">
            <div
              onClick={() => navigate('/orders?status=pending_shipment')}
              className="flex items-center justify-between p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 hover:border-blue-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Truck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {kpis.pendingShipments} 笔待发货订单待打单
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    建议在 18:00 截单前完成批量揽收发货
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-blue-600 shrink-0" />
            </div>

            <div
              onClick={() => navigate('/orders?status=after_sale')}
              className="flex items-center justify-between p-3.5 rounded-xl bg-rose-50/70 border border-rose-100 hover:border-rose-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {afterSaleOrders.length} 笔退款/售后申请待处理
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    及时响应可保障天猫店铺 DSR 退款时长评分
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-rose-600 shrink-0" />
            </div>

            <div
              onClick={() => navigate('/inventory')}
              className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50/70 border border-amber-100 hover:border-amber-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {lowStockProducts.length} 个热销 SKU 低于安全库存线
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {lowStockProducts.slice(0, 2).map((p) => p.skuCode).join('、')} 等需尽快调拨补货
                  </div>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-amber-600 shrink-0" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[15px] font-bold text-slate-900">天猫店铺矩阵实时状态</h3>
              <p className="text-xs text-slate-400 mt-0.5">点击店铺可进入授权与经营管理</p>
            </div>
            <button
              onClick={() => navigate('/stores')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
            >
              <span>管理全部店铺</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                  <th className="pb-2.5">店铺名称</th>
                  <th className="pb-2.5">主营类目</th>
                  <th className="pb-2.5 text-right">周期 GMV</th>
                  <th className="pb-2.5 text-right">待发货</th>
                  <th className="pb-2.5 text-right">授权状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {state.stores.map((store) => {
                  const share = storeShareData.find((s) => s.id === store.id);
                  const pending = state.orders.filter(
                    (o) => o.storeId === store.id && o.status === 'pending_shipment'
                  ).length;
                  return (
                    <tr
                      key={store.id}
                      onClick={() => navigate('/stores')}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: store.color }}
                          >
                            <Store className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 truncate">{store.name}</div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1">
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#FF0036]" />
                              {store.platform}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3 text-slate-500 whitespace-nowrap">{store.category}</td>
                      <td className="py-3 pr-3 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(share?.value || 0)}
                      </td>
                      <td className="py-3 pr-3 text-right tabular-nums whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full font-medium ${
                            pending > 0 ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {pending} 笔
                        </span>
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          正常运行
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
