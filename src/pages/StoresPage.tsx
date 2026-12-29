import React, { useMemo, useState } from 'react';
import {
  Plus,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  Store,
  Calendar,
  ExternalLink,
  X,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { formatCurrency, formatDateYMD, getDaysAgoDate } from '../utils/format';

export const StoresPage: React.FC = () => {
  const { state, addStore, syncOrders } = useApp();
  const [syncingStoreId, setSyncingStoreId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // 新增店铺授权弹窗状态
  const [platform] = useState<'天猫'>('天猫');
  const [storeName, setStoreName] = useState('');
  const [category, setCategory] = useState('家居百货 / 生活美学');
  const [wangwang, setWangwang] = useState('');
  const [authStep, setAuthStep] = useState<'form' | 'authorizing' | 'done'>('form');
  const [progressStep, setProgressStep] = useState(0);

  const storeStats = useMemo(() => {
    const cutoff30d = formatDateYMD(getDaysAgoDate(29));
    const todayStr = formatDateYMD(new Date());
    const map = new Map<string, { todayGmv: number; gmv30d: number; orders30d: number }>();

    for (const m of state.dailyMetrics) {
      if (m.date < cutoff30d) continue;
      const cur = map.get(m.storeId) || { todayGmv: 0, gmv30d: 0, orders30d: 0 };
      cur.gmv30d += m.gmv;
      cur.orders30d += m.orders;
      if (m.date === todayStr) {
        cur.todayGmv += m.gmv;
      }
      map.set(m.storeId, cur);
    }
    return map;
  }, [state.dailyMetrics]);

  const handleSyncSingle = async (storeId: string) => {
    if (syncingStoreId) return;
    setSyncingStoreId(storeId);
    try {
      await syncOrders(storeId);
    } finally {
      setSyncingStoreId(null);
    }
  };

  const openAuthModal = () => {
    setStoreName('');
    setCategory('家居百货 / 生活美学');
    setWangwang('');
    setAuthStep('form');
    setProgressStep(0);
    setModalOpen(true);
  };

  const handleStartAuthorize = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim()) return;
    setAuthStep('authorizing');
    setProgressStep(1);

    window.setTimeout(() => setProgressStep(2), 550);
    window.setTimeout(() => setProgressStep(3), 1150);
    window.setTimeout(() => {
      addStore({
        name: storeName.trim(),
        category: category.trim(),
        wangwang: wangwang.trim() || `${storeName.trim()}:主账号`,
      });
      setAuthStep('done');
    }, 1650);
  };

  const authStepsText = [
    '校验天猫开放平台应用签名与企业主体资质...',
    '建立加密 OAuth 2.0 授权令牌并拉取店铺基础档案...',
    '初始化订单消息推送通道、运费模板与在售类目...',
  ];

  return (
    <div className="space-y-6">
      {/* 顶部标题与操作 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">店铺管理与平台授权</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            统一维护已接入的天猫旗舰店、专营店与专卖店授权令牌及实时数据同步通道
          </p>
        </div>

        <button
          onClick={openAuthModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-blue-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>新增店铺 / 平台授权</span>
        </button>
      </div>

      {/* 汇总条 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">已授权运行店铺</div>
            <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {state.stores.length} <span className="text-xs font-normal text-slate-400">家天猫店铺</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Store className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">API 授权通道健康度</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">100%</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4.5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500 font-medium">最近全店同步时间</div>
            <div className="text-lg font-bold text-slate-900 mt-1.5 tabular-nums">
              {state.lastGlobalSyncAt}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <RefreshCw className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 店铺卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {state.stores.map((store) => {
          const stats = storeStats.get(store.id) || { todayGmv: 0, gmv30d: 0, orders30d: 0 };
          const pendingCount = state.orders.filter(
            (o) => o.storeId === store.id && o.status === 'pending_shipment'
          ).length;
          const skuCount = state.products.filter((p) => p.storeId === store.id).length;
          const isSyncing = syncingStoreId === store.id;

          return (
            <div
              key={store.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-slate-300/80 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-base shrink-0 shadow-xs"
                      style={{ backgroundColor: store.color }}
                    >
                      {store.name.slice(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-bold text-slate-900 truncate">{store.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 text-[#FF0036] text-[11px] font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#FF0036]" />
                          {store.platform}
                        </span>
                        <span className="text-xs text-slate-400 truncate">{store.category}</span>
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    已授权 / 正常运行
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50/90 border border-slate-100 mb-4">
                  <div>
                    <div className="text-[11px] text-slate-400">今日 GMV</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                      {formatCurrency(stats.todayGmv)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">近 30 天 GMV</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                      {formatCurrency(stats.gmv30d)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">待发货 / 在售</div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                      <span className="text-blue-600">{pendingCount}</span>
                      <span className="text-slate-300 mx-1">/</span>
                      <span>{skuCount}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center justify-between">
                    <span>主旺旺账号</span>
                    <span className="text-slate-700 font-medium truncate max-w-[65%]">{store.wangwang}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      授权有效期至
                    </span>
                    <span className="text-slate-700 font-medium tabular-nums">{store.authExpireAt}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>最近同步时间</span>
                    <span className="text-slate-700 tabular-nums">{store.lastSyncAt}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">
                  技术扣点 {(store.commissionRate * 100).toFixed(1)}%
                </span>
                <button
                  onClick={() => handleSyncSingle(store.id)}
                  disabled={Boolean(syncingStoreId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-blue-600' : ''}`} />
                  <span>{isSyncing ? '同步中...' : '同步该店订单'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 新增店铺 / 平台授权弹窗 */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-[#FF0036] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">新增店铺 / 平台授权</h3>
                  <p className="text-[11px] text-slate-400">通过天猫开放平台 OAuth 2.0 安全接入</p>
                </div>
              </div>
              {authStep !== 'authorizing' && (
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {authStep === 'form' && (
              <form onSubmit={handleStartAuthorize} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    选择电商平台
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="relative p-3 rounded-xl border-2 border-[#FF0036] bg-rose-50/50 flex flex-col items-center justify-center gap-1">
                      <span className="text-xs font-bold text-[#FF0036]">天猫平台</span>
                      <span className="text-[10px] text-rose-500">已默认选中</span>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center gap-1 opacity-60">
                      <span className="text-xs font-semibold text-slate-600">天猫国际</span>
                      <span className="text-[10px] text-slate-400">跨境渠道</span>
                    </div>
                    <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col items-center justify-center gap-1 opacity-60">
                      <span className="text-xs font-semibold text-slate-600">天猫超市</span>
                      <span className="text-[10px] text-slate-400">供销直连</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    店铺全称 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="例如：栖木户外生活旗舰店"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      主营类目
                    </label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="如：实木家具 / 生活美学"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      掌柜主旺旺号
                    </label>
                    <input
                      type="text"
                      value={wangwang}
                      onChange={(e) => setWangwang(e.target.value)}
                      placeholder="选填，默认自动获取"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-500 leading-relaxed">
                  本次授权将申请 <strong className="text-slate-700">{platform}</strong> 订单读写、物流回传、商品库存同步与退款售后查询权限，授权有效期 1 年，可随时在服务市场续期。
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    <span>前往授权</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}

            {authStep === 'authorizing' && (
              <div className="p-8 text-center space-y-5">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Loader2 className="w-7 h-7 animate-spin" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">正在连接天猫开放平台授权...</h4>
                  <p className="text-xs text-slate-500 mt-1">店铺：{storeName}</p>
                </div>
                <div className="max-w-sm mx-auto space-y-2.5 text-left">
                  {authStepsText.map((txt, idx) => {
                    const stepNo = idx + 1;
                    const done = progressStep > stepNo;
                    const active = progressStep === stepNo;
                    return (
                      <div
                        key={txt}
                        className={`flex items-center gap-2.5 text-xs px-3 py-2 rounded-lg transition-all ${
                          done
                            ? 'bg-emerald-50 text-emerald-700'
                            : active
                              ? 'bg-blue-50 text-blue-700 font-medium'
                              : 'text-slate-400'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : active ? (
                          <Loader2 className="w-4 h-4 text-blue-600 animate-spin shrink-0" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                        )}
                        <span>{txt}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {authStep === 'done' && (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900">店铺授权成功</h4>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    「{storeName}」已接入云店通中台，当前状态为 <strong className="text-emerald-600">已授权 / 正常运行</strong>，订单与库存通道已就绪。
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => setModalOpen(false)}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    完成并返回店铺列表
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
