import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Warehouse,
  Boxes,
  Share2,
  PlusCircle,
  X,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { ProductItem } from '../types';
import { ProductThumb } from '../components/ProductThumb';
import { formatNumber } from '../utils/format';

export const InventoryPage: React.FC = () => {
  const { state, restockProduct } = useApp();
  const [warehouseFilter, setWarehouseFilter] = useState('all');
  const [onlyAlert, setOnlyAlert] = useState(false);
  const [keyword, setKeyword] = useState('');

  // 补货调拨弹窗
  const [restockTarget, setRestockTarget] = useState<ProductItem | null>(null);
  const [restockQty, setRestockQty] = useState('50');
  const [restockStoreId, setRestockStoreId] = useState<string>('shared');

  const storeMap = useMemo(
    () => new Map(state.stores.map((s) => [s.id, s])),
    [state.stores]
  );

  const summary = useMemo(() => {
    const totalSku = state.products.length;
    const totalStock = state.products.reduce((s, p) => s + p.stock, 0);
    const totalShared = state.products.reduce((s, p) => s + p.sharedPool, 0);
    const alertCount = state.products.filter((p) => p.stock < p.safetyStock).length;
    return {
      totalSku,
      totalStock,
      sharedRatio: totalStock > 0 ? Math.round((totalShared / totalStock) * 100) : 0,
      alertCount,
    };
  }, [state.products]);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return state.products
      .filter((p) => {
        if (warehouseFilter !== 'all' && p.warehouse !== warehouseFilter) return false;
        if (onlyAlert && p.stock >= p.safetyStock) return false;
        if (kw) {
          return p.name.toLowerCase().includes(kw) || p.skuCode.toLowerCase().includes(kw);
        }
        return true;
      })
      .sort((a, b) => {
        const aLow = a.stock < a.safetyStock ? 0 : 1;
        const bLow = b.stock < b.safetyStock ? 0 : 1;
        if (aLow !== bLow) return aLow - bLow;
        return a.stock - b.stock;
      });
  }, [state.products, warehouseFilter, onlyAlert, keyword]);

  const handleConfirmRestock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockTarget) return;
    const qty = Math.max(1, Number(restockQty) || 50);
    restockProduct(
      restockTarget.id,
      qty,
      restockStoreId === 'shared' ? undefined : restockStoreId
    );
    setRestockTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">跨店库存与仓库预警</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            多仓库存集中池化管理，支持天猫多店共享库存与专属分配配额，实时监控低库存断货风险
          </p>
        </div>

        <button
          onClick={() => setOnlyAlert((v) => !v)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            onlyAlert
              ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
              : 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>{onlyAlert ? '正在仅看预警商品' : `仅看低库存预警 (${summary.alertCount})`}</span>
        </button>
      </div>

      {/* 顶部指标卡 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">纳管 SKU 总数</div>
            <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {summary.totalSku}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Boxes className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">全仓可用总库存</div>
            <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {formatNumber(summary.totalStock)}{' '}
              <span className="text-xs font-normal text-slate-400">件</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Warehouse className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">跨店共享库存池占比</div>
            <div className="text-2xl font-bold text-indigo-600 mt-1 tabular-nums">
              {summary.sharedRatio}%
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Share2 className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-rose-50/70 rounded-2xl border border-rose-200/80 p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-rose-700 font-semibold">低库存预警 SKU</div>
            <div className="text-2xl font-bold text-rose-600 mt-1 tabular-nums">
              {summary.alertCount}{' '}
              <span className="text-xs font-normal text-rose-500">个需紧急补货</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 主表格区 */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索 SKU 编码或商品名称..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={warehouseFilter}
            onChange={(e) => setWarehouseFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <option value="all">全部发货仓库 (3仓)</option>
            <option value="华东嘉兴主仓">华东嘉兴主仓</option>
            <option value="华南佛山仓">华南佛山仓</option>
            <option value="华北廊坊仓">华北廊坊仓</option>
          </select>

          <div className="ml-auto text-xs text-slate-400">低库存商品已自动置顶高亮</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/40 text-[11px] font-semibold text-slate-500">
                <th className="py-3 pl-5 pr-3">商品与 SKU</th>
                <th className="py-3 px-3">主发仓库</th>
                <th className="py-3 px-3 text-right">总库存 / 安全线</th>
                <th className="py-3 px-3 text-right">共享库存池</th>
                <th className="py-3 px-3">各天猫店铺分配配额</th>
                <th className="py-3 px-3 text-center">库存健康度</th>
                <th className="py-3 pl-3 pr-5 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((p) => {
                const isLow = p.stock < p.safetyStock;
                const isCritical = p.stock <= Math.round(p.safetyStock * 0.45);

                return (
                  <tr
                    key={p.id}
                    className={`transition-colors ${
                      isLow ? 'bg-rose-50/35 hover:bg-rose-50/60' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-3.5 pl-4 pr-2.5 max-w-[240px]">
                      <div className="flex items-center gap-3">
                        <ProductThumb artType={p.artType} size="sm" />
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate">{p.name}</div>
                          <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                            {p.skuCode}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap font-medium">
                      {p.warehouse}
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                      <span
                        className={`text-sm font-bold ${
                          isLow ? 'text-rose-600' : 'text-slate-900'
                        }`}
                      >
                        {formatNumber(p.stock)}
                      </span>
                      <span className="text-slate-400 mx-1">/</span>
                      <span className="text-slate-500">{p.safetyStock}</span>
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-semibold">
                        {p.sharedPool} 件
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap gap-1.5">
                        {p.allocations.map((alloc) => {
                          const st = storeMap.get(alloc.storeId);
                          return (
                            <span
                              key={alloc.storeId}
                              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-slate-200/80 text-[11px]"
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: st?.color || '#2563EB' }}
                              />
                              <span className="text-slate-600 max-w-[110px] truncate">
                                {st?.name || '天猫店'}
                              </span>
                              <strong className="text-slate-900 tabular-nums">
                                {alloc.allocated}
                              </strong>
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-center whitespace-nowrap">
                      {isCritical ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 font-semibold text-[11px]">
                          <AlertTriangle className="w-3 h-3" />
                          紧缺预警
                        </span>
                      ) : isLow ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold text-[11px]">
                          <AlertTriangle className="w-3 h-3" />
                          低于安全线
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
                          库存充足
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <button
                        onClick={() => {
                          setRestockTarget(p);
                          setRestockQty('60');
                          setRestockStoreId('shared');
                        }}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          isLow
                            ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                            : 'border border-slate-200 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>调拨补货</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 调拨补货弹窗 */}
      {restockTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">仓库补货与跨店调拨</h3>
              <button
                onClick={() => setRestockTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmRestock} className="p-6 space-y-4 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <ProductThumb artType={restockTarget.artType} size="sm" />
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">{restockTarget.name}</div>
                  <div className="text-slate-400 mt-0.5 tabular-nums">
                    当前总库存 {restockTarget.stock} 件 · 安全线 {restockTarget.safetyStock} 件
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">补货入库数量 (件)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">分配目标</label>
                <select
                  value={restockStoreId}
                  onChange={(e) => setRestockStoreId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="shared">进入跨店共享库存池（所有店铺可用）</option>
                  {state.stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      专属分配至：{s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRestockTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>确认入库</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
