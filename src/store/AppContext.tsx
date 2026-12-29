import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AppState,
  OrderRecord,
  ProductItem,
  StoreItem,
  SystemSettings,
} from '../types';
import { createInitialState, generateSyncedOrdersBatch } from '../data/seedData';
import { formatDateTime, formatDateYMD } from '../utils/format';

const STORAGE_KEY = 'ydt_tmall_ops_state_v1';

export interface ToastItem {
  id: string;
  type: 'success' | 'info' | 'warning';
  message: string;
}

interface AppContextValue {
  state: AppState;
  toasts: ToastItem[];
  pushToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  login: (email: string) => void;
  logout: () => void;
  addStore: (payload: { name: string; category: string; wangwang: string }) => StoreItem;
  syncOrders: (targetStoreId?: string) => Promise<number>;
  shipOrders: (
    orderIds: string[],
    logisticsMap: Record<string, { company: string; trackingNo: string }>
  ) => void;
  handleAfterSale: (orderId: string, action: 'approve' | 'reject', resolution: string) => void;
  toggleProductStatus: (productId: string) => void;
  updateProduct: (productId: string, updates: Partial<Pick<ProductItem, 'price' | 'stock' | 'safetyStock'>>) => void;
  addProduct: (product: Omit<ProductItem, 'id' | 'sales30d'>) => void;
  restockProduct: (productId: string, addQty: number, storeId?: string) => void;
  updateSettings: (updates: Partial<SystemSettings>) => void;
  resetSnapshot: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const EXTRA_STORE_COLORS = ['#EC4899', '#14B8A6', '#6366F1', '#F97316', '#06B6D4'];

function loadPersistedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.stores) || !Array.isArray(parsed.orders)) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadPersistedState());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // 忽略超出配额等异常
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const login = useCallback((email: string) => {
    setState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        loggedIn: true,
        userEmail: email || 'admin@yundiantong.cn',
        loginAt: formatDateTime(new Date()),
      },
    }));
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        loggedIn: false,
      },
    }));
  }, []);

  const addStore = useCallback(
    (payload: { name: string; category: string; wangwang: string }) => {
      const nowStr = formatDateTime(new Date());
      const expireDate = new Date();
      expireDate.setFullYear(expireDate.getFullYear() + 1);
      const newStore: StoreItem = {
        id: `st-custom-${Date.now()}`,
        name: payload.name.trim(),
        platform: '天猫',
        category: payload.category.trim() || '家居日用',
        wangwang: payload.wangwang.trim() || `${payload.name.trim()}:主账号`,
        status: 'authorized',
        authExpireAt: formatDateYMD(expireDate),
        lastSyncAt: nowStr,
        commissionRate: 0.035,
        adRate: 0.075,
        color: EXTRA_STORE_COLORS[state.stores.length % EXTRA_STORE_COLORS.length],
      };

      const todayStr = formatDateYMD(new Date());
      setState((prev) => ({
        ...prev,
        stores: [newStore, ...prev.stores],
        dailyMetrics: [
          ...prev.dailyMetrics,
          {
            date: todayStr,
            storeId: newStore.id,
            gmv: 0,
            refundAmount: 0,
            orders: 0,
            cost: 0,
          },
        ],
      }));
      pushToast(`店铺「${newStore.name}」授权成功，已接入实时订单通道`);
      return newStore;
    },
    [pushToast, state.stores.length]
  );

  const syncOrders = useCallback(
    async (targetStoreId?: string): Promise<number> => {
      await new Promise((resolve) => setTimeout(resolve, 1100));
      const count = Math.floor(Math.random() * 4) + 5; // 5 ~ 8 笔新订单
      const nowStr = formatDateTime(new Date());
      const todayStr = formatDateYMD(new Date());

      setState((prev) => {
        const candidateProducts = targetStoreId
          ? prev.products.filter((p) => p.storeId === targetStoreId)
          : prev.products;
        const newOrders = generateSyncedOrdersBatch(
          prev.stores,
          candidateProducts.length > 0 ? candidateProducts : prev.products,
          count
        );

        // 实时累加到今日 dailyMetrics，保证所有看板、环形图、折线图、财务报表数值完全一致
        const deltaByStore = new Map<string, { gmv: number; orders: number; cost: number }>();
        for (const ord of newOrders) {
          const cur = deltaByStore.get(ord.storeId) || { gmv: 0, orders: 0, cost: 0 };
          cur.gmv += ord.totalAmount;
          cur.orders += 1;
          cur.cost += ord.totalCost;
          deltaByStore.set(ord.storeId, cur);
        }

        const updatedMetrics = [...prev.dailyMetrics];
        deltaByStore.forEach((delta, sId) => {
          const idx = updatedMetrics.findIndex((m) => m.date === todayStr && m.storeId === sId);
          if (idx >= 0) {
            updatedMetrics[idx] = {
              ...updatedMetrics[idx],
              gmv: updatedMetrics[idx].gmv + delta.gmv,
              orders: updatedMetrics[idx].orders + delta.orders,
              cost: updatedMetrics[idx].cost + delta.cost,
            };
          } else {
            updatedMetrics.push({
              date: todayStr,
              storeId: sId,
              gmv: delta.gmv,
              refundAmount: 0,
              orders: delta.orders,
              cost: delta.cost,
            });
          }
        });

        const updatedStores = prev.stores.map((s) =>
          !targetStoreId || s.id === targetStoreId ? { ...s, lastSyncAt: nowStr } : s
        );

        return {
          ...prev,
          stores: updatedStores,
          orders: [...newOrders, ...prev.orders],
          dailyMetrics: updatedMetrics,
          lastGlobalSyncAt: nowStr,
        };
      });

      pushToast(`同步完成，新增 ${count} 笔天猫订单，经营指标已实时更新`);
      return count;
    },
    [pushToast]
  );

  const shipOrders = useCallback(
    (
      orderIds: string[],
      logisticsMap: Record<string, { company: string; trackingNo: string }>
    ) => {
      const nowStr = formatDateTime(new Date());
      const idSet = new Set(orderIds);
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((ord) => {
          if (!idSet.has(ord.id)) return ord;
          const info = logisticsMap[ord.id];
          return {
            ...ord,
            status: 'shipped',
            shippedAt: nowStr,
            logisticsCompany: info?.company || '顺丰速运',
            trackingNo: info?.trackingNo || ord.trackingNo,
          };
        }),
      }));
      pushToast(
        orderIds.length === 1
          ? '订单已发货，运单信息已回传天猫平台'
          : `已完成 ${orderIds.length} 笔订单批量发货，运单号已同步回传`
      );
    },
    [pushToast]
  );

  const handleAfterSale = useCallback(
    (orderId: string, action: 'approve' | 'reject', resolution: string) => {
      const todayStr = formatDateYMD(new Date());
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target) return prev;

        const updatedOrders: OrderRecord[] = prev.orders.map((o) => {
          if (o.id !== orderId) return o;
          return {
            ...o,
            status: action === 'approve' ? 'refunded' : 'shipped',
            afterSaleResolution:
              resolution.trim() ||
              (action === 'approve' ? '已同意买家退款申请，款项原路退回' : '已驳回售后申请，保持原订单履约'),
            refundedDelta: action === 'approve' ? true : o.refundedDelta,
          };
        });

        let updatedMetrics = prev.dailyMetrics;
        if (action === 'approve') {
          updatedMetrics = prev.dailyMetrics.map((m) =>
            m.date === todayStr && m.storeId === target.storeId
              ? { ...m, refundAmount: m.refundAmount + target.totalAmount }
              : m
          );
        }

        return {
          ...prev,
          orders: updatedOrders,
          dailyMetrics: updatedMetrics,
        };
      });

      pushToast(
        action === 'approve'
          ? '已同意退款申请，财务与退款率指标已同步更新'
          : '已拒绝该售后申请，订单状态已恢复',
        action === 'approve' ? 'success' : 'info'
      );
    },
    [pushToast]
  );

  const toggleProductStatus = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId
            ? { ...p, status: p.status === 'on_sale' ? 'off_sale' : 'on_sale' }
            : p
        ),
      }));
      pushToast('商品上下架状态已更新并同步至店铺');
    },
    [pushToast]
  );

  const updateProduct = useCallback(
    (productId: string, updates: Partial<Pick<ProductItem, 'price' | 'stock' | 'safetyStock'>>) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, ...updates } : p)),
      }));
      pushToast('商品价格与库存配置已保存');
    },
    [pushToast]
  );

  const addProduct = useCallback(
    (product: Omit<ProductItem, 'id' | 'sales30d'>) => {
      const newProduct: ProductItem = {
        ...product,
        id: `prd-${Date.now()}`,
        sales30d: 0,
      };
      setState((prev) => ({
        ...prev,
        products: [newProduct, ...prev.products],
      }));
      pushToast(`商品「${newProduct.name}」已入库并上架`);
    },
    [pushToast]
  );

  const restockProduct = useCallback(
    (productId: string, addQty: number, storeId?: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          if (p.id !== productId) return p;
          const nextStock = p.stock + addQty;
          if (!storeId) {
            return { ...p, stock: nextStock, sharedPool: p.sharedPool + addQty };
          }
          const exists = p.allocations.some((a) => a.storeId === storeId);
          const nextAllocations = exists
            ? p.allocations.map((a) =>
                a.storeId === storeId ? { ...a, allocated: a.allocated + addQty } : a
              )
            : [...p.allocations, { storeId, allocated: addQty }];
          return { ...p, stock: nextStock, allocations: nextAllocations };
        }),
      }));
      pushToast(`已完成补货入库 +${addQty} 件，库存状态已刷新`);
    },
    [pushToast]
  );

  const updateSettings = useCallback(
    (updates: Partial<SystemSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...updates },
      }));
      pushToast('系统配置已保存生效');
    },
    [pushToast]
  );

  const resetSnapshot = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = createInitialState();
    // 保持当前登录状态，避免操作后被踢出登录页
    fresh.session.loggedIn = true;
    fresh.session.loginAt = formatDateTime(new Date());
    setState(fresh);
    pushToast('业务快照已重置为初始状态', 'info');
  }, [pushToast]);

  return (
    <AppContext.Provider
      value={{
        state,
        toasts,
        pushToast,
        dismissToast,
        login,
        logout,
        addStore,
        syncOrders,
        shipOrders,
        handleAfterSale,
        toggleProductStatus,
        updateProduct,
        addProduct,
        restockProduct,
        updateSettings,
        resetSnapshot,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp 必须在 AppProvider 内使用');
  return ctx;
}
