import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  Truck,
  CheckCircle2,
  X,
  FileText,
  MapPin,
  Package,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { OrderRecord, OrderStatus } from '../types';
import { ProductThumb } from '../components/ProductThumb';
import {
  formatCurrency,
  formatDateYMD,
  generateTrackingNo,
  getDaysAgoDate,
  LOGISTICS_COMPANIES,
} from '../utils/format';

const STATUS_TABS: { key: 'all' | OrderStatus; label: string }[] = [
  { key: 'all', label: '全部订单' },
  { key: 'pending_payment', label: '待付款' },
  { key: 'pending_shipment', label: '待发货' },
  { key: 'shipped', label: '已发货' },
  { key: 'completed', label: '已完成' },
  { key: 'after_sale', label: '退款/售后中' },
  { key: 'refunded', label: '已退款' },
];

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  pending_payment: { label: '待付款', cls: 'bg-slate-100 text-slate-600' },
  pending_shipment: { label: '待发货', cls: 'bg-blue-50 text-blue-700 border border-blue-200/70' },
  shipped: { label: '已发货', cls: 'bg-sky-50 text-sky-700 border border-sky-200/70' },
  completed: { label: '已完成', cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70' },
  after_sale: { label: '退款/售后中', cls: 'bg-rose-50 text-rose-700 border border-rose-200/70' },
  refunded: { label: '已退款', cls: 'bg-amber-50 text-amber-700 border border-amber-200/70' },
};

export const OrdersPage: React.FC = () => {
  const { state, syncOrders, shipOrders, handleAfterSale } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = (searchParams.get('status') as 'all' | OrderStatus) || 'all';
  const [activeTab, setActiveTab] = useState<'all' | OrderStatus>(initialTab);
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | '7d' | '30d'>('all');
  const [keyword, setKeyword] = useState('');
  const [syncing, setSyncing] = useState(false);

  // 勾选待发货订单用于批量发货
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // 发货弹窗
  const [shipModalOrderIds, setShipModalOrderIds] = useState<string[] | null>(null);
  const [shipFormMap, setShipFormMap] = useState<
    Record<string, { company: string; trackingNo: string }>
  >({});

  // 售后处理弹窗
  const [afterSaleOrder, setAfterSaleOrder] = useState<OrderRecord | null>(null);
  const [afterSaleNote, setAfterSaleNote] = useState('');

  // 订单详情抽屉
  const [detailOrder, setDetailOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    const paramStatus = searchParams.get('status') as 'all' | OrderStatus | null;
    if (paramStatus && STATUS_TABS.some((t) => t.key === paramStatus)) {
      setActiveTab(paramStatus);
    }
  }, [searchParams]);

  const storeMap = useMemo(
    () => new Map(state.stores.map((s) => [s.id, s])),
    [state.stores]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: state.orders.length };
    for (const o of state.orders) {
      counts[o.status] = (counts[o.status] || 0) + 1;
    }
    return counts;
  }, [state.orders]);

  const filteredOrders = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const todayCutoff = formatDateYMD(new Date());
    const d7Cutoff = formatDateYMD(getDaysAgoDate(6));
    const d30Cutoff = formatDateYMD(getDaysAgoDate(29));

    return state.orders.filter((ord) => {
      if (activeTab !== 'all' && ord.status !== activeTab) return false;
      if (storeFilter !== 'all' && ord.storeId !== storeFilter) return false;
      if (dateFilter === 'today' && ord.createdAt.slice(0, 10) < todayCutoff) return false;
      if (dateFilter === '7d' && ord.createdAt.slice(0, 10) < d7Cutoff) return false;
      if (dateFilter === '30d' && ord.createdAt.slice(0, 10) < d30Cutoff) return false;

      if (kw) {
        const hitOrderNo = ord.orderNo.toLowerCase().includes(kw);
        const hitBuyer =
          ord.buyerNick.toLowerCase().includes(kw) || ord.receiverName.toLowerCase().includes(kw);
        const hitTracking = (ord.trackingNo || '').toLowerCase().includes(kw);
        const hitItem = ord.items.some(
          (i) => i.name.toLowerCase().includes(kw) || i.skuCode.toLowerCase().includes(kw)
        );
        if (!hitOrderNo && !hitBuyer && !hitTracking && !hitItem) return false;
      }
      return true;
    });
  }, [state.orders, activeTab, storeFilter, dateFilter, keyword]);

  const shippableVisibleIds = useMemo(
    () => filteredOrders.filter((o) => o.status === 'pending_shipment').map((o) => o.id),
    [filteredOrders]
  );

  const handleTabChange = (tab: 'all' | OrderStatus) => {
    setActiveTab(tab);
    setSelectedIds([]);
    if (tab === 'all') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', tab);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllShippable = () => {
    if (selectedIds.length === shippableVisibleIds.length && shippableVisibleIds.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(shippableVisibleIds);
    }
  };

  const openShipModal = (ids: string[]) => {
    const initialMap: Record<string, { company: string; trackingNo: string }> = {};
    ids.forEach((id, idx) => {
      const comp = LOGISTICS_COMPANIES[idx % 3].name;
      initialMap[id] = {
        company: comp,
        trackingNo: generateTrackingNo(comp),
      };
    });
    setShipFormMap(initialMap);
    setShipModalOrderIds(ids);
  };

  const handleConfirmShip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipModalOrderIds || shipModalOrderIds.length === 0) return;
    shipOrders(shipModalOrderIds, shipFormMap);
    setShipModalOrderIds(null);
    setSelectedIds([]);
  };

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      await syncOrders(storeFilter === 'all' ? undefined : storeFilter);
    } finally {
      setSyncing(false);
    }
  };

  const submitAfterSale = (action: 'approve' | 'reject') => {
    if (!afterSaleOrder) return;
    handleAfterSale(afterSaleOrder.id, action, afterSaleNote);
    setAfterSaleOrder(null);
    setAfterSaleNote('');
  };

  return (
    <div className="space-y-5">
      {/* 头部标题与主操作 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">订单管理与履约中心</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            多店订单集中审单、电子面单批量发货及退款售后工单闭环处理
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {selectedIds.length > 0 && (
            <button
              onClick={() => openShipModal(selectedIds)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>批量发货 ({selectedIds.length})</span>
            </button>
          )}
          <button
            onClick={handleSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? '正在拉取新订单...' : '同步订单'}</span>
          </button>
        </div>
      </div>

      {/* 状态页签与筛选区 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-4 pt-3 border-b border-slate-100 flex items-center gap-1 overflow-x-auto">
          {STATUS_TABS.map((tab) => {
            const count = statusCounts[tab.key] || 0;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                    active ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* 筛选工具栏 */}
        <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜订单号、买家、商品名称、SKU或快递单号..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          <select
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="all">全部天猫店铺</option>
            {state.stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as typeof dateFilter)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="all">全部下单时间</option>
            <option value="today">今日订单</option>
            <option value="7d">近 7 天</option>
            <option value="30d">近 30 天</option>
          </select>

          <div className="ml-auto text-xs text-slate-400 tabular-nums">
            共筛选出 <strong className="text-slate-700">{filteredOrders.length}</strong> 笔订单
          </div>
        </div>

        {/* 订单表格 */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[840px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/40 text-[11px] font-semibold text-slate-500">
                <th className="py-3 pl-4 pr-2 w-10">
                  <input
                    type="checkbox"
                    disabled={shippableVisibleIds.length === 0}
                    checked={
                      shippableVisibleIds.length > 0 &&
                      selectedIds.length === shippableVisibleIds.length
                    }
                    onChange={toggleSelectAllShippable}
                    title="全选当前待发货订单"
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </th>
                <th className="py-3 px-3">订单编号 / 店铺</th>
                <th className="py-3 px-3">商品明细</th>
                <th className="py-3 px-3">买家与收货信息</th>
                <th className="py-3 px-3 text-right">实付金额</th>
                <th className="py-3 px-3">状态与物流</th>
                <th className="py-3 pl-3 pr-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredOrders.map((ord) => {
                const store = storeMap.get(ord.storeId);
                const badge = STATUS_BADGE[ord.status];
                const canShip = ord.status === 'pending_shipment';
                const checked = selectedIds.includes(ord.id);

                return (
                  <tr
                    key={ord.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      checked ? 'bg-blue-50/40' : ''
                    }`}
                  >
                    <td className="py-3.5 pl-4 pr-2 align-top">
                      <input
                        type="checkbox"
                        disabled={!canShip}
                        checked={checked}
                        onChange={() => toggleSelect(ord.id)}
                        className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500 disabled:opacity-30 cursor-pointer"
                      />
                    </td>
                    <td className="py-3.5 px-3 align-top">
                      <button
                        onClick={() => setDetailOrder(ord)}
                        className="font-semibold text-slate-900 hover:text-blue-600 tabular-nums text-left cursor-pointer"
                      >
                        {ord.orderNo}
                      </button>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: store?.color || '#2563EB' }}
                        />
                        <span className="text-[11px] text-slate-600 font-medium">
                          {store?.name || '天猫旗舰店'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
                        {ord.createdAt}
                      </div>
                    </td>
                    <td className="py-3.5 px-2.5 align-top max-w-[240px]">
                      <div className="space-y-2">
                        {ord.items.map((item, idx) => (
                          <div key={`${ord.id}-${idx}`} className="flex items-start gap-2.5">
                            <ProductThumb artType={item.artType} size="sm" />
                            <div className="min-w-0">
                              <div className="text-slate-800 font-medium line-clamp-1">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                                {item.skuCode} · {formatCurrency(item.price)} × {item.quantity}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      {ord.buyerNote && (
                        <div className="mt-2 px-2 py-1 rounded-md bg-amber-50/80 border border-amber-200/60 text-[11px] text-amber-800">
                          买家留言：{ord.buyerNote}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-2.5 align-top max-w-[180px]">
                      <div className="font-medium text-slate-800">
                        {ord.receiverName}{' '}
                        <span className="text-slate-400 font-normal tabular-nums ml-1">
                          {ord.receiverPhone}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                        {ord.receiverAddress}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 align-top text-right whitespace-nowrap">
                      <div className="font-bold text-slate-900 tabular-nums text-[13px]">
                        {formatCurrency(ord.totalAmount)}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">在线实付</div>
                    </td>
                    <td className="py-3.5 px-3 align-top whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      {ord.trackingNo && (
                        <div className="mt-1.5 text-[11px] text-slate-500">
                          <div>{ord.logisticsCompany}</div>
                          <div className="font-mono text-slate-400">{ord.trackingNo}</div>
                        </div>
                      )}
                      {ord.status === 'after_sale' && ord.afterSaleReason && (
                        <div className="mt-1.5 text-[11px] text-rose-600 max-w-[160px] truncate">
                          原因：{ord.afterSaleReason}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 pl-3 pr-4 align-top text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {ord.status === 'pending_shipment' && (
                          <button
                            onClick={() => openShipModal([ord.id])}
                            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            立即发货
                          </button>
                        )}
                        {ord.status === 'after_sale' && (
                          <button
                            onClick={() => {
                              setAfterSaleOrder(ord);
                              setAfterSaleNote('');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            处理售后
                          </button>
                        )}
                        <button
                          onClick={() => setDetailOrder(ord)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-medium transition-colors cursor-pointer"
                        >
                          详情
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-slate-400 text-sm">
                    当前筛选条件下暂无匹配订单，请调整筛选条件或点击上方「同步订单」拉取最新交易
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 单笔 / 批量发货弹窗 */}
      {shipModalOrderIds && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[86vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {shipModalOrderIds.length > 1
                      ? `批量打单发货 (${shipModalOrderIds.length} 笔)`
                      : '订单发货出库'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    已自动匹配菜鸟电子面单号，确认后将实时回传天猫物流状态
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShipModalOrderIds(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmShip} className="flex-1 overflow-y-auto p-6 space-y-3.5">
              {shipModalOrderIds.map((id) => {
                const ord = state.orders.find((o) => o.id === id);
                const form = shipFormMap[id];
                if (!ord || !form) return null;
                return (
                  <div
                    key={id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900 tabular-nums">
                        订单号：{ord.orderNo}
                      </span>
                      <span className="text-slate-500">
                        收件人：{ord.receiverName} ({ord.receiverPhone})
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          物流公司
                        </label>
                        <select
                          value={form.company}
                          onChange={(e) => {
                            const nextComp = e.target.value;
                            setShipFormMap((prev) => ({
                              ...prev,
                              [id]: {
                                company: nextComp,
                                trackingNo: generateTrackingNo(nextComp),
                              },
                            }));
                          }}
                          className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500"
                        >
                          {LOGISTICS_COMPANIES.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          快递单号
                        </label>
                        <input
                          type="text"
                          required
                          value={form.trackingNo}
                          onChange={(e) =>
                            setShipFormMap((prev) => ({
                              ...prev,
                              [id]: { ...prev[id], trackingNo: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShipModalOrderIds(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>确认发货并回传运单</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 售后退款处理弹窗 */}
      {afterSaleOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">退款 / 售后申请审核</h3>
                  <p className="text-[11px] text-slate-400 tabular-nums">
                    订单号：{afterSaleOrder.orderNo}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAfterSaleOrder(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200/70 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-rose-800 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    买家售后诉求
                  </span>
                  <span className="font-bold text-rose-700 text-sm tabular-nums">
                    申请退款 {formatCurrency(afterSaleOrder.totalAmount)}
                  </span>
                </div>
                <p className="text-rose-900/90 leading-relaxed">
                  {afterSaleOrder.afterSaleReason || '买家申请退货退款'}
                </p>
              </div>

              <div className="space-y-2">
                {afterSaleOrder.items.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProductThumb artType={item.artType} size="sm" />
                      <div className="min-w-0">
                        <div className="font-medium text-slate-800 truncate">{item.name}</div>
                        <div className="text-slate-400">{item.spec}</div>
                      </div>
                    </div>
                    <span className="font-semibold text-slate-700 tabular-nums shrink-0 ml-2">
                      × {item.quantity}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  客服审核说明（将同步反馈给买家）
                </label>
                <textarea
                  rows={3}
                  value={afterSaleNote}
                  onChange={(e) => setAfterSaleNote(e.target.value)}
                  placeholder="选填：如已核实商品完好同意原路退款，或说明拒绝理由与举证依据..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  onClick={() => submitAfterSale('reject')}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                >
                  拒绝退款
                </button>
                <button
                  onClick={() => submitAfterSale('approve')}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-sm cursor-pointer"
                >
                  同意退款
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 订单详情右侧抽屉 */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
          <div
            className="flex-1"
            onClick={() => setDetailOrder(null)}
          />
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">订单详情</h3>
              </div>
              <button
                onClick={() => setDetailOrder(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-slate-400">天猫订单编号</div>
                  <div className="text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                    {detailOrder.orderNo}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full font-semibold ${
                    STATUS_BADGE[detailOrder.status].cls
                  }`}
                >
                  {STATUS_BADGE[detailOrder.status].label}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  收货信息
                </div>
                <div className="text-slate-700">
                  {detailOrder.receiverName} · {detailOrder.receiverPhone}（买家昵称：{detailOrder.buyerNick}）
                </div>
                <div className="text-slate-500 leading-relaxed">{detailOrder.receiverAddress}</div>
              </div>

              <div className="space-y-2.5">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-blue-600" />
                  商品清单
                </div>
                {detailOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProductThumb artType={item.artType} size="sm" />
                      <div className="min-w-0">
                        <div className="font-medium text-slate-800 truncate">{item.name}</div>
                        <div className="text-slate-400 mt-0.5">
                          {item.skuCode} · {item.spec}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2 tabular-nums">
                      <div className="font-semibold text-slate-900">{formatCurrency(item.price)}</div>
                      <div className="text-slate-400">× {item.quantity}</div>
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 font-semibold text-sm">
                  <span className="text-slate-600">订单实付总额</span>
                  <span className="text-blue-600 tabular-nums">
                    {formatCurrency(detailOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="font-semibold text-slate-800">履约时间线</div>
                <div className="flex justify-between text-slate-500">
                  <span>下单时间</span>
                  <span className="tabular-nums text-slate-700">{detailOrder.createdAt}</span>
                </div>
                {detailOrder.paidAt && (
                  <div className="flex justify-between text-slate-500">
                    <span>付款时间</span>
                    <span className="tabular-nums text-slate-700">{detailOrder.paidAt}</span>
                  </div>
                )}
                {detailOrder.shippedAt && (
                  <div className="flex justify-between text-slate-500">
                    <span>发货时间</span>
                    <span className="tabular-nums text-slate-700">{detailOrder.shippedAt}</span>
                  </div>
                )}
                {detailOrder.trackingNo && (
                  <div className="flex justify-between text-slate-500">
                    <span>快递单号</span>
                    <span className="font-mono text-slate-800">
                      {detailOrder.logisticsCompany} {detailOrder.trackingNo}
                    </span>
                  </div>
                )}
                {detailOrder.afterSaleResolution && (
                  <div className="pt-2 border-t border-slate-200/70 text-slate-600">
                    售后处理记录：{detailOrder.afterSaleResolution}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
