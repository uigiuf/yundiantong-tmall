import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingCart,
  Warehouse,
  BarChart3,
  Settings,
  RefreshCw,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronRight,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../store/AppContext';

export const Layout: React.FC = () => {
  const { state, syncOrders, logout } = useApp();
  const [syncing, setSyncing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const pendingShipmentCount = state.orders.filter((o) => o.status === 'pending_shipment').length;
  const afterSaleCount = state.orders.filter((o) => o.status === 'after_sale').length;
  const lowStockCount = state.products.filter((p) => p.stock < p.safetyStock).length;

  const navItems = [
    { to: '/', label: '经营总览', icon: LayoutDashboard, badge: 0, end: true },
    { to: '/stores', label: '店铺与授权', icon: Store, badge: 0 },
    { to: '/orders', label: '订单管理', icon: ShoppingCart, badge: pendingShipmentCount + afterSaleCount },
    { to: '/products', label: '商品与 SKU 库', icon: Package, badge: 0 },
    { to: '/inventory', label: '跨店库存预警', icon: Warehouse, badge: lowStockCount, warn: true },
    { to: '/finance', label: '财务与利润报表', icon: BarChart3, badge: 0 },
    { to: '/settings', label: '系统设置', icon: Settings, badge: 0 },
  ];

  const currentNav = navItems.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
  );

  const handleGlobalSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      await syncOrders();
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
        <BrandLogo size="sm" />
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
          aria-label="关闭导航菜单"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-3 py-4 flex-1 overflow-y-auto space-y-1">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          运营工作台
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `group flex items-center justify-between px-3 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50/90 text-blue-700 shadow-[inset_0_0_0_1px_rgba(37,99,235,0.12)]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded-full tabular-nums ${
                    item.warn
                      ? 'bg-amber-50 text-amber-700 border border-amber-200/80'
                      : 'bg-blue-100/80 text-blue-700'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* 底部店铺接入状态卡片 */}
      <div className="p-3.5 border-t border-slate-100">
        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              天猫开放平台
            </span>
            <span className="text-emerald-600 font-medium">连接正常</span>
          </div>
          <div className="text-[11px] text-slate-500 flex items-center justify-between">
            <span>已授权店铺</span>
            <span className="font-semibold text-slate-700 tabular-nums">{state.stores.length} 家</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1 truncate">
            最近同步：{state.lastGlobalSyncAt.slice(5, 16)}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6FA] text-slate-900">
      {/* 桌面端左侧栏 */}
      <aside className="hidden lg:block w-[240px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* 移动端侧边抽屉 */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[260px] max-w-[82vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* 右侧主区域 */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* 顶部栏 */}
        <header className="h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 lg:px-7 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="打开导航菜单"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400">云店通</span>
              <ChevronRight className="hidden sm:inline w-4 h-4 text-slate-300" />
              <h1 className="text-[16px] font-semibold text-slate-900 truncate">
                {currentNav?.label || '经营总览'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <button
              onClick={handleGlobalSync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white shadow-sm shadow-blue-600/20 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? '正在同步订单...' : '同步订单'}</span>
            </button>

            <button
              onClick={() => navigate('/inventory')}
              className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
              title="低库存与待办提醒"
            >
              <Bell className="w-4.5 h-4.5" />
              {lowStockCount + afterSaleCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              )}
            </button>

            <div className="h-6 w-px bg-slate-200 hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-xs font-semibold flex items-center justify-center shadow-sm">
                {state.session.userName.slice(0, 1)}
              </div>
              <div className="hidden md:block leading-tight">
                <div className="text-xs font-semibold text-slate-800">{state.session.userName}</div>
                <div className="text-[11px] text-slate-400">{state.session.roleName}</div>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                title="退出登录"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* 页面内容区 */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
