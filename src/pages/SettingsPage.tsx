import React, { useState } from 'react';
import { Building2, Sliders, Save, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../store/AppContext';

export const SettingsPage: React.FC = () => {
  const { state, updateSettings, resetSnapshot } = useApp();
  const [form, setForm] = useState(state.settings);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  const handleReset = () => {
    resetSnapshot();
    setConfirmReset(false);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">系统设置</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          管理企业主体档案、默认发货仓策略、订单自动审核与库存告警规则
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* 企业主体档案 */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">企业主体信息</h3>
              <p className="text-[11px] text-slate-400">用于天猫开放平台应用鉴权与财务对账单抬头</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">企业主体名称</label>
              <input
                type="text"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">统一社会信用代码</label>
              <input
                type="text"
                value={form.creditCode}
                onChange={(e) => setForm({ ...form, creditCode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* 履约与同步策略 */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">履约与自动同步规则</h3>
              <p className="text-[11px] text-slate-400">控制全店订单拉取频率、默认出库仓及低库存告警策略</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">默认发货主仓</label>
              <select
                value={form.defaultWarehouse}
                onChange={(e) => setForm({ ...form, defaultWarehouse: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="华东嘉兴主仓">华东嘉兴主仓</option>
                <option value="华南佛山仓">华南佛山仓</option>
                <option value="华北廊坊仓">华北廊坊仓</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">订单同步策略</label>
              <select
                value={form.autoSyncInterval}
                onChange={(e) => setForm({ ...form, autoSyncInterval: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="每 5 分钟自动拉取">每 5 分钟自动拉取</option>
                <option value="每 15 分钟自动拉取">每 15 分钟自动拉取</option>
                <option value="每 30 分钟自动拉取">每 30 分钟自动拉取</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">全局默认安全库存线</label>
              <input
                type="number"
                min={5}
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockThreshold: Math.max(1, Number(e.target.value) || 20) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-800">正常付款订单自动审单进入待发货</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  无异常留言、无超区地址的天猫已付款订单自动流转至菜鸟打单队列
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.autoAuditOrders}
                onChange={(e) => setForm({ ...form, autoAuditOrders: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-800">低库存与超时售后钉钉/短信预警</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  当热销 SKU 跌破安全库存或售后申请超过 12 小时未处理时自动推送主管
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.smsNotifyOnAlert}
                onChange={(e) => setForm({ ...form, smsNotifyOnAlert: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </label>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              配置更改将实时持久化保存在当前浏览器
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>保存系统设置</span>
            </button>
          </div>
        </div>
      </form>

      {/* 角落低调维护入口：重置业务快照 */}
      <div className="pt-4 flex items-center justify-between border-t border-slate-200/70 text-xs text-slate-400">
        <span>本地工作台缓存管理 · 当前版本 v3.8.2</span>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重置业务快照</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-amber-800">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>确认清空本地缓存并恢复初始业务快照？</span>
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-0.5 rounded-md bg-amber-600 text-white font-semibold hover:bg-amber-700 cursor-pointer"
            >
              确认重置
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2 py-0.5 rounded-md hover:bg-amber-100 text-amber-700 cursor-pointer"
            >
              取消
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
