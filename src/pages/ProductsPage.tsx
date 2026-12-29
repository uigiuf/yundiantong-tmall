import React, { useMemo, useState } from 'react';
import { Search, Plus, Edit3, X, CheckCircle2, ArrowUpDown } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { ProductArtType, ProductItem } from '../types';
import { ProductThumb } from '../components/ProductThumb';
import { formatCurrency, formatNumber, formatPercent } from '../utils/format';

export const ProductsPage: React.FC = () => {
  const { state, toggleProductStatus, updateProduct, addProduct } = useApp();
  const [keyword, setKeyword] = useState('');
  const [storeFilter, setStoreFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'on_sale' | 'off_sale'>('all');

  // 编辑弹窗
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editSafety, setEditSafety] = useState('');

  // 新增商品弹窗
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newSpec, setNewSpec] = useState('');
  const [newCategory, setNewCategory] = useState('实木家具');
  const [newStoreId, setNewStoreId] = useState(state.stores[0]?.id || '');
  const [newPrice, setNewPrice] = useState('399');
  const [newCost, setNewCost] = useState('168');
  const [newStock, setNewStock] = useState('80');

  const storeMap = useMemo(
    () => new Map(state.stores.map((s) => [s.id, s])),
    [state.stores]
  );

  const categories = useMemo(
    () => Array.from(new Set(state.products.map((p) => p.category))),
    [state.products]
  );

  const filteredProducts = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return state.products.filter((p) => {
      if (storeFilter !== 'all' && p.storeId !== storeFilter) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (kw) {
        return (
          p.name.toLowerCase().includes(kw) ||
          p.skuCode.toLowerCase().includes(kw) ||
          p.category.toLowerCase().includes(kw)
        );
      }
      return true;
    });
  }, [state.products, keyword, storeFilter, categoryFilter, statusFilter]);

  const openEdit = (p: ProductItem) => {
    setEditingProduct(p);
    setEditPrice(String(p.price));
    setEditStock(String(p.stock));
    setEditSafety(String(p.safetyStock));
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    updateProduct(editingProduct.id, {
      price: Math.max(1, Number(editPrice) || editingProduct.price),
      stock: Math.max(0, Number(editStock) || 0),
      safetyStock: Math.max(1, Number(editSafety) || editingProduct.safetyStock),
    });
    setEditingProduct(null);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSku.trim()) return;
    const targetStore = newStoreId || state.stores[0].id;
    const stockNum = Math.max(0, Number(newStock) || 50);
    const artByCat: Record<string, ProductArtType> = {
      实木家具: 'table',
      灯饰照明: 'lamp',
      软装布艺: 'chair',
      餐厨器皿: 'mug',
      '3C配件': 'charger',
      桌面外设: 'keyboard',
      香氛礼盒: 'candle',
      家居美学: 'vase',
    };
    addProduct({
      skuCode: newSku.trim().toUpperCase(),
      name: newName.trim(),
      spec: newSpec.trim() || '标准款',
      category: newCategory,
      storeId: targetStore,
      price: Math.max(1, Number(newPrice) || 299),
      cost: Math.max(1, Number(newCost) || 120),
      stock: stockNum,
      safetyStock: 25,
      status: 'on_sale',
      artType: artByCat[newCategory] || 'mug',
      warehouse: '华东嘉兴主仓',
      sharedPool: Math.round(stockNum * 0.4),
      allocations: [{ storeId: targetStore, allocated: stockNum - Math.round(stockNum * 0.4) }],
    });
    setCreateOpen(false);
    setNewName('');
    setNewSku('');
    setNewSpec('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">商品与 SKU 中心</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            集中维护跨店在售商品档案、商家编码、售价成本与实时上下架状态
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>新增商品 SKU</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* 筛选栏 */}
        <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜商品名称、商家编码、类目..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <option value="all">全部所属店铺</option>
            {state.stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <option value="all">全部商品类目</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <option value="all">全部状态</option>
            <option value="on_sale">销售中</option>
            <option value="off_sale">已下架</option>
          </select>

          <div className="ml-auto text-xs text-slate-400 tabular-nums">
            共 <strong className="text-slate-700">{filteredProducts.length}</strong> 个 SKU
          </div>
        </div>

        {/* 商品列表 */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/40 text-[11px] font-semibold text-slate-500">
                <th className="py-3 pl-5 pr-3">商品信息 / 商家编码</th>
                <th className="py-3 px-3">类目 / 主售店铺</th>
                <th className="py-3 px-3 text-right">售价 / 成本</th>
                <th className="py-3 px-3 text-right">商品毛利率</th>
                <th className="py-3 px-3 text-right">可售库存</th>
                <th className="py-3 px-3 text-right">
                  <span className="inline-flex items-center gap-1">
                    近 30 天销量
                    <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="py-3 px-3 text-center">上下架状态</th>
                <th className="py-3 pl-3 pr-5 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredProducts.map((p) => {
                const store = storeMap.get(p.storeId);
                const margin = p.price > 0 ? (p.price - p.cost) / p.price : 0;
                const isLowStock = p.stock < p.safetyStock;

                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 pl-4 pr-2.5 max-w-[260px]">
                      <div className="flex items-center gap-3">
                        <ProductThumb artType={p.artType} size="md" />
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate">{p.name}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                            <span className="font-mono text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                              {p.skuCode}
                            </span>
                            <span className="truncate">{p.spec}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="font-medium text-slate-700">{p.category}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{store?.name}</div>
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                      <div className="font-bold text-slate-900">{formatCurrency(p.price)}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        成本 {formatCurrency(p.cost)}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-emerald-600">
                        {formatPercent(margin, 1)}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums whitespace-nowrap">
                      <span
                        className={`font-bold ${
                          isLowStock ? 'text-rose-600' : 'text-slate-900'
                        }`}
                      >
                        {formatNumber(p.stock)} 件
                      </span>
                      {isLowStock && (
                        <div className="text-[10px] text-rose-500 font-medium mt-0.5">
                          低于预警线 ({p.safetyStock})
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                      {formatNumber(p.sales30d)} 件
                    </td>
                    <td className="py-3.5 px-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => toggleProductStatus(p.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                          p.status === 'on_sale'
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            p.status === 'on_sale' ? 'bg-emerald-500' : 'bg-slate-400'
                          }`}
                        />
                        {p.status === 'on_sale' ? '销售中' : '已下架'}
                      </button>
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <button
                        onClick={() => openEdit(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 font-medium transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>改价/库存</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 编辑价格与库存弹窗 */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">编辑商品售价与库存</h3>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <ProductThumb artType={editingProduct.artType} size="sm" />
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 truncate">{editingProduct.name}</div>
                  <div className="text-slate-400 font-mono mt-0.5">{editingProduct.skuCode}</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">售价 (¥)</label>
                  <input
                    type="number"
                    min={1}
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">总库存 (件)</label>
                  <input
                    type="number"
                    min={0}
                    value={editStock}
                    onChange={(e) => setEditStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">预警阈值</label>
                  <input
                    type="number"
                    min={1}
                    value={editSafety}
                    onChange={(e) => setEditSafety(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>保存修改</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 新增商品弹窗 */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">新增商品 SKU</h3>
              <button
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">商品标题 *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="例如：北美黑胡桃实木边几 客厅沙发角几"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">商家编码 *</label>
                  <input
                    type="text"
                    required
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    placeholder="如：QM-ST-09W"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">规格型号</label>
                  <input
                    type="text"
                    value={newSpec}
                    onChange={(e) => setNewSpec(e.target.value)}
                    placeholder="如：原木色 / 50×50cm"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">所属天猫店铺</label>
                  <select
                    value={newStoreId}
                    onChange={(e) => setNewStoreId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {state.stores.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">商品类目</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">售价 (¥)</label>
                  <input
                    type="number"
                    min={1}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">成本 (¥)</label>
                  <input
                    type="number"
                    min={1}
                    value={newCost}
                    onChange={(e) => setNewCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">期初库存</label>
                  <input
                    type="number"
                    min={0}
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
                >
                  确认入库并上架
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
