import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, ShieldCheck, Layers, TrendingUp, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../store/AppContext';

export const LoginPage: React.FC = () => {
  const { login, pushToast } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@yundiantong.cn');
  const [password, setPassword] = useState('Ydt@202688');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setLoading(true);
    window.setTimeout(() => {
      login(email.trim());
      pushToast('登录成功，欢迎回到云店通运营中台');
      navigate('/', { replace: true });
    }, 450);
  };

  return (
    <div className="min-h-screen flex bg-[#F4F6FA]">
      {/* 左侧企业级品牌展示区 */}
      <div className="hidden lg:flex lg:w-[54%] xl:w-[56%] relative overflow-hidden bg-gradient-to-br from-[#0F2454] via-[#16357A] to-[#1D4ED8] text-white p-12 xl:p-16 flex-col justify-between">
        {/* 柔和几何背景装饰 */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-400/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full bg-indigo-400/15 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <BrandLogo size="lg" light />
        </div>

        <div className="relative z-10 max-w-xl my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-blue-100 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            天猫多品牌旗舰店一体化经营引擎
          </div>
          <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-[1.25] mb-5">
            多店订单、跨仓共享库存与财务毛利，一屏实时掌控
          </h2>
          <p className="text-blue-100/80 text-[15px] leading-relaxed mb-10">
            打通天猫平台多店铺数据链路，自动汇聚各店成交与售后状态，支持批量打单发货、多仓安全库存预警及精细化单店利润核算。
          </p>

          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
              <Layers className="w-5 h-5 text-blue-200 mb-2.5" />
              <div className="text-xl font-bold tabular-nums">5 家天猫店</div>
              <div className="text-xs text-blue-100/75 mt-1">旗舰店与专营店统一管理</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
              <TrendingUp className="w-5 h-5 text-emerald-300 mb-2.5" />
              <div className="text-xl font-bold tabular-nums">秒级同步</div>
              <div className="text-xs text-blue-100/75 mt-1">订单与运单状态自动回传</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
              <ShieldCheck className="w-5 h-5 text-sky-300 mb-2.5" />
              <div className="text-xl font-bold tabular-nums">财务对账</div>
              <div className="text-xs text-blue-100/75 mt-1">扣点推广与毛利精准核算</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-blue-200/70">
          <span>© 2026 云店通 · 天猫多店运营中台</span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ISO 27001 信息安全认证链路
          </span>
        </div>
      </div>

      {/* 右侧登录表单区 */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-[420px]">
          <div className="lg:hidden mb-8 flex justify-center">
            <BrandLogo size="lg" />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-900/[0.04] p-7 sm:p-9">
            <div className="mb-7">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">登录工作台</h1>
              <p className="text-sm text-slate-500 mt-1.5">
                请使用企业管理员账号进入天猫多店运营中台
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  管理员账号
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="请输入企业邮箱账号"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">登录密码</label>
                  <span className="text-xs text-blue-600 font-medium">已启用安全加密</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入登录密码"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>保持 7 天登录状态</span>
                </label>
                <span className="text-slate-400">杭州栖木云商科技</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all cursor-pointer"
              >
                <span>{loading ? '正在验证身份...' : '一键登录中台'}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-slate-400 mt-6">
            云店通企业版 v3.8 · 天猫官方生态服务商直连通道
          </p>
        </div>
      </div>
    </div>
  );
};
