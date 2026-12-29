import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Download, TrendingUp, Wallet, Percent, ReceiptText } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { TimeRangeKey } from '../types';
import {
  exportToCsv,
  formatCurrency,
  formatDateYMD,
  formatPercent,
  getDaysAgoDate,
} from '../utils/format';

const RANGES: { key: TimeRangeKey; label: string; days: number }[] = [
  { key: 'today', label: '今日', days: 1 },
  { key: '7d', label: '近 7 天', days: 7 },
  { key: '30d', label: '近 30 天', days: 30 },
];

export const FinancePage: React.FC = () => {
  const { state, pushToast } = useApp();
  const [range, setRange] = useState<TimeRangeKey>('30d');

  const rangeDays = RANGES.find((r) => r.key === range)?.days || 30;

  const { rows, totals } = useMemo(() => {
    const cutoff = formatDateYMD(getDaysAgoDate(rangeDays - 1));
    const agg = new Map<string, { gmv: number; refund: number; cost: number; orders: number }>();

    for (const m of state.dailyMetrics) {
      if (m.date < cutoff) continue;
      const cur = agg.get(m.storeId) || { gmv: 0, refund: 0, cost: 0, orders: 0 };
      cur.gmv += m.gmv;
      cur.refund += m.refundAmount;
      cur.cost += m.cost;
      cur.orders += m.orders;
      agg.set(m.storeId, cur);
    }

    const list = state.stores.map((store) => {
      const a = agg.get(store.id) || { gmv: 0, refund: 0, cost: 0, orders: 0 };
      const netSales = Math.max(0, a.gmv - a.refund);
      const platformFee = Math.round(netSales * store.commissionRate);
      const adSpend = Math.round(a.gmv * store.adRate);
      const grossProfit = netSales - a.cost - platformFee - adSpend;
      const grossMargin = netSales > 0 ? grossProfit / netSales : 0;

      return {
        storeId: store.id,
        storeName: store.name,
        shortName: store.name.replace(/官方旗舰店|天猫旗舰店|旗舰店|专营店|专卖店/g, ''),
        color: store.color,
        gmv: a.gmv,
        refund: a.refund,
        netSales,
        cost: a.cost,
        platformFee,
        adSpend,
        grossProfit,
        grossMargin,
      };
    });

    const sum = list.reduce(
      (acc, r) => ({
        gmv: acc.gmv + r.gmv,
        refund: acc.refund + r.refund,
        netSales: acc.netSales + r.netSales,
        cost: acc.cost + r.cost,
        platformFee: acc.platformFee + r.platformFee,
        adSpend: acc.adSpend + r.adSpend,
        grossProfit: acc.grossProfit + r.grossProfit,
      }),
      { gmv: 0, refund: 0, netSales: 0, cost: 0, platformFee: 0, adSpend: 0, grossProfit: 0 }
    );

    return {
      rows: list.sort((a, b) => b.gmv - a.gmv),
      totals: {
        ...sum,
        grossMargin: sum.netSales > 0 ? sum.grossProfit / sum.netSales : 0,
      },
    };
  }, [state.dailyMetrics, state.stores, rangeDays]);

  const handleExport = () => {
    const label = RANGES.find((r) => r.key === range)?.label || '近30天';
    exportToCsv(
      `云店通-财务利润报表-${label}-${formatDateYMD(new Date())}.csv`,
      ['店铺名称', '销售额(GMV)', '退货退款金额', '净销售额', '商品成本', '平台扣点', '推广费用', '经营毛利', '毛利率'],
      [
        ...rows.map((r) => [
          r.storeName,
          r.gmv,
          r.refund,
          r.netSales,
          r.cost,
          r.platformFee,
          r.adSpend,
          r.grossProfit,
          formatPercent(r.grossMargin, 1),
        ]),
        [
          '合计',
          totals.gmv,
          totals.refund,
          totals.netSales,
          totals.cost,
          totals.platformFee,
          totals.adSpend,
          totals.grossProfit,
          formatPercent(totals.grossMargin, 1),
        ],
      ]
    );
    pushToast('财务利润对账单已导出为 CSV 文件');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">财务与利润报表</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            按店铺维度自动归集天猫技术服务费、直通车/引力魔方推广费、退货扣减与真实经营毛利
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200/80 shadow-xs">
            {RANGES.map((item) => (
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

          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>导出对账单 (CSV)</span>
          </button>
        </div>
      </div>

      {/* 汇总财务指标卡 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>净销售额（扣退后）</span>
            <Wallet className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(totals.netSales)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5 tabular-nums">
            GMV {formatCurrency(totals.gmv)} · 退款 {formatCurrency(totals.refund)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>平台扣点 + 推广费用</span>
            <ReceiptText className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(totals.platformFee + totals.adSpend)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5 tabular-nums">
            扣点 {formatCurrency(totals.platformFee)} · 推广 {formatCurrency(totals.adSpend)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>综合经营毛利</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 tabular-nums">
            {formatCurrency(totals.grossProfit)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1.5 tabular-nums">
            已扣除商品采购成本 {formatCurrency(totals.cost)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>综合经营毛利率</span>
            <Percent className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold text-indigo-600 tabular-nums">
            {formatPercent(totals.grossMargin, 1)}
          </div>
          <div className="text-[11px] text-emerald-600 mt-1.5 font-medium">
            高于行业均值 +4.2%
          </div>
        </div>
      </div>

      {/* 各店铺营收与毛利对比柱状图 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="mb-4">
          <h3 className="text-[15px] font-bold text-slate-900">各店铺营收与毛利对比</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            对比各天猫店铺净销售额、推广及扣点费用与实际经营毛利
          </p>
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 10, right: 16, left: 0, bottom: 0 }} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="shortName"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#475569', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#64748B', fontSize: 11 }}
                tickFormatter={(v) => `¥${Math.round(v / 10000)}万`}
                width={58}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                }}
                formatter={(val: number, name: string) => [formatCurrency(val), name]}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar dataKey="netSales" name="净销售额" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Bar dataKey="grossProfit" name="经营毛利" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Bar dataKey="adSpend" name="推广费用" fill="#F59E0B" radius={[6, 6, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 按店铺拆分的详细利润对账表 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-[15px] font-bold text-slate-900">分店铺利润明细对账表</h3>
            <p className="text-xs text-slate-400 mt-0.5">单位：人民币（元）</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-semibold text-slate-500">
                <th className="py-3 pl-5 pr-3">天猫店铺</th>
                <th className="py-3 px-3 text-right">销售额 (GMV)</th>
                <th className="py-3 px-3 text-right">退货退款</th>
                <th className="py-3 px-3 text-right">净销售额</th>
                <th className="py-3 px-3 text-right">商品成本</th>
                <th className="py-3 px-3 text-right">平台扣点</th>
                <th className="py-3 px-3 text-right">推广费</th>
                <th className="py-3 px-3 text-right">经营毛利</th>
                <th className="py-3 pl-3 pr-5 text-right">毛利率</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs tabular-nums">
              {rows.map((r) => (
                <tr key={r.storeId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 pl-5 pr-3 font-semibold text-slate-900 whitespace-nowrap">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: r.color }}
                      />
                      {r.storeName}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right text-slate-800 font-medium">
                    {formatCurrency(r.gmv)}
                  </td>
                  <td className="py-3.5 px-3 text-right text-rose-600">
                    -{formatCurrency(r.refund)}
                  </td>
                  <td className="py-3.5 px-3 text-right text-slate-900 font-semibold">
                    {formatCurrency(r.netSales)}
                  </td>
                  <td className="py-3.5 px-3 text-right text-slate-600">
                    {formatCurrency(r.cost)}
                  </td>
                  <td className="py-3.5 px-3 text-right text-slate-600">
                    {formatCurrency(r.platformFee)}
                  </td>
                  <td className="py-3.5 px-3 text-right text-amber-700">
                    {formatCurrency(r.adSpend)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-bold text-emerald-600">
                    {formatCurrency(r.grossProfit)}
                  </td>
                  <td className="py-3.5 pl-3 pr-5 text-right">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                      {formatPercent(r.grossMargin, 1)}
                    </span>
                  </td>
                </tr>
              ))}
              {/* 合计行 */}
              <tr className="bg-slate-50/90 font-bold text-slate-900 border-t-2 border-slate-200/80">
                <td className="py-3.5 pl-5 pr-3">全店合计</td>
                <td className="py-3.5 px-3 text-right">{formatCurrency(totals.gmv)}</td>
                <td className="py-3.5 px-3 text-right text-rose-600">
                  -{formatCurrency(totals.refund)}
                </td>
                <td className="py-3.5 px-3 text-right">{formatCurrency(totals.netSales)}</td>
                <td className="py-3.5 px-3 text-right">{formatCurrency(totals.cost)}</td>
                <td className="py-3.5 px-3 text-right">{formatCurrency(totals.platformFee)}</td>
                <td className="py-3.5 px-3 text-right text-amber-700">
                  {formatCurrency(totals.adSpend)}
                </td>
                <td className="py-3.5 px-3 text-right text-emerald-700">
                  {formatCurrency(totals.grossProfit)}
                </td>
                <td className="py-3.5 pl-3 pr-5 text-right text-indigo-700">
                  {formatPercent(totals.grossMargin, 1)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
