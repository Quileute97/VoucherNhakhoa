import React, { useState } from 'react';
import { User, CheckCircle2, Calendar } from 'lucide-react';
import { useOneHub, DEMO_WORKSPACE_ACCOUNTS } from '../../context/OneHubContext.jsx';
import { getCustomerBookings } from '../../services/onehubService.js';
import { ROLE_LABELS } from '../../data/onehubSeed.js';
import { formatVnd } from './shared/BusinessCard.jsx';

export default function AccountPage({ onNavigate }) {
  const {
    user,
    loginWithCredentials,
    registerUnifiedAccount,
    switchDemoAccount,
    logout,
    version,
  } = useOneHub();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    role: 'customer',
  });
  const [feedback, setFeedback] = useState('');

  const myBookings = user ? getCustomerBookings(user) : [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback('');
    if (mode === 'login') {
      const res = await loginWithCredentials({ email: form.email, password: form.password });
      if (!res.success) setFeedback(res.error);
    } else {
      const res = await registerUnifiedAccount(form);
      if (!res.success) setFeedback(res.error);
    }
  };

  return (
    <div className="min-h-[82vh] bg-transparent py-10 sm:py-14" data-version={version}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            ONE HUB Unified Identity
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
            Một tài khoản xuyên suốt toàn hệ sinh thái
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Đặt lịch từ nhiều doanh nghiệp khác nhau, quản lý mã giới thiệu CTV hoặc vận hành cơ sở trên cùng một định danh.
          </p>
        </div>

        {/* Quick Demo Role Switcher for Testing All 7 RBAC Roles */}
        <section className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Chuyển nhanh vai trò kiểm thử (RBAC &amp; Tenant Isolation)
          </p>
          <div className="flex flex-wrap gap-2">
            {DEMO_WORKSPACE_ACCOUNTS.map((acc) => {
              const active = user?.id === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => switchDemoAccount(acc)}
                  className={`inline-flex h-9 items-center rounded-xl px-3.5 text-xs font-medium border outline-none transition-colors ${
                    active
                      ? 'border-[#FF5722] bg-white text-slate-950 font-semibold'
                      : 'border-white/15 bg-black/40 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  {acc.fullName}
                </button>
              );
            })}
          </div>
        </section>

        {user ? (
          <div className="space-y-6">
            <section className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="size-12 rounded-2xl bg-white text-slate-950 font-semibold font-bold text-lg flex items-center justify-center shrink-0">
                  {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-white">{user.fullName}</h2>
                    <CheckCircle2 className="size-4 text-emerald-600" aria-hidden="true" />
                  </div>
                  <p className="text-xs text-slate-400">
                    {user.email} · Vai trò: <strong>{ROLE_LABELS[user.role] || user.role}</strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {user.role === 'business_owner' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('partner-portal')}
                    className="h-9 rounded-xl bg-white text-slate-950 px-4 text-xs font-medium  hover:bg-slate-200"
                  >
                    Mở Cổng Doanh nghiệp
                  </button>
                )}
                {user.role === 'collaborator' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('collaborator')}
                    className="h-9 rounded-xl bg-white text-slate-950 px-4 text-xs font-medium  hover:bg-slate-200"
                  >
                    Mở Bảng CTV
                  </button>
                )}
                {['super_admin', 'platform_admin'].includes(user.role) && (
                  <button
                    type="button"
                    onClick={() => onNavigate('admin')}
                    className="h-9 rounded-xl bg-white text-slate-950 px-4 text-xs font-medium  hover:bg-slate-200"
                  >
                    Mở Quản trị ONE HUB
                  </button>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="h-9 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl px-4 text-xs font-medium text-slate-300 hover:bg-black/40"
                >
                  Đăng xuất
                </button>
              </div>
            </section>

            {/* Unified Bookings Across Multiple Businesses */}
            <section className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Calendar className="size-4" aria-hidden="true" />
                  <span>Lịch hẹn của tôi trên toàn hệ thống ({myBookings.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="text-xs font-semibold text-slate-100 hover:underline"
                >
                  + Đặt lịch dịch vụ mới
                </button>
              </div>

              {myBookings.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400">
                  Bạn chưa có lịch hẹn nào gắn với tài khoản này. Khám phá các dịch vụ trên ONE HUB để trải nghiệm ngay.
                </div>
              ) : (
                <div className="divide-y divide-white/10">
                  {myBookings.map((bk) => (
                    <div
                      key={bk.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {bk.businessName} · {bk.serviceName}
                        </p>
                        <p className="text-xs text-slate-400 tabular-nums">
                          Mã {bk.bookingCode} · {bk.appointmentTime} ngày {bk.appointmentDate}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-slate-100 tabular-nums">
                          {formatVnd(bk.totalAmount)}
                        </span>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                          {bk.status === 'completed' ? 'Hoàn thành' : 'Đã ghi nhận'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* Login / Register Unified Form */
          <section className="max-w-md mx-auto rounded-3xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-2 rounded-xl bg-white/10 p-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`h-9 rounded-lg text-sm font-medium outline-none transition-colors ${
                  mode === 'login' ? 'bg-[#0F172A]/75 backdrop-blur-xl text-white shadow-sm' : 'text-slate-300'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`h-9 rounded-lg text-sm font-medium outline-none transition-colors ${
                  mode === 'register' ? 'bg-[#0F172A]/75 backdrop-blur-xl text-white shadow-sm' : 'text-slate-300'
                }`}
              >
                Đăng ký mới
              </button>
            </div>

            {feedback && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 p-3 text-xs text-rose-200">
                {feedback}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <>
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-100">Họ và tên</label>
                    <input
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Nguyễn Văn An"
                      className="w-full h-10 rounded-xl border border-white/15 px-3.5 text-sm outline-none focus:border-[#FF5722]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-100">Số điện thoại</label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="0912 345 678"
                      className="w-full h-10 rounded-xl border border-white/15 px-3.5 text-sm tabular-nums outline-none focus:border-[#FF5722]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-100">Loại tài khoản</label>
                    <div className="grid grid-cols-3 gap-1.5 text-xs">
                      {[
                        { id: 'customer', label: 'Khách hàng' },
                        { id: 'collaborator', label: 'Cộng tác viên' },
                        { id: 'business_owner', label: 'Doanh nghiệp' },
                      ].map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setForm({ ...form, role: r.id })}
                          className={`h-9 rounded-xl border font-medium ${
                            form.role === r.id
                              ? 'border-[#FF5722] bg-white text-slate-950 font-semibold'
                              : 'border-white/15 bg-[#0F172A]/75 backdrop-blur-xl text-slate-300'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-100">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="ban@onehub.vn"
                  className="w-full h-10 rounded-xl border border-white/15 px-3.5 text-sm outline-none focus:border-[#FF5722]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-100">Mật khẩu</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full h-10 rounded-xl border border-white/15 px-3.5 text-sm outline-none focus:border-[#FF5722]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-slate-950 px-5 py-2.5 text-sm font-semibold  hover:bg-slate-200 outline-none"
              >
                <User className="size-4" aria-hidden="true" />
                <span>{mode === 'login' ? 'Đăng nhập ONE HUB' : 'Tạo tài khoản thống nhất'}</span>
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
