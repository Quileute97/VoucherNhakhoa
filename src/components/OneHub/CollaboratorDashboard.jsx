import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  PlusCircle,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { useOneHub } from '../../context/OneHubContext.jsx';
import {
  getCollaboratorDashboardData,
  registerOrGetCollaborator,
  joinBusinessAsCollaborator,
} from '../../services/onehubService.js';
import ReferralTracker from './shared/ReferralTracker.jsx';
import { formatVnd } from './shared/BusinessCard.jsx';

export default function CollaboratorDashboard({ onNavigate }) {
  const { user, refreshEcosystem, version } = useOneHub();
  const [lookupInput, setLookupInput] = useState(user?.referralCode || 'P102');
  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRegister, setShowRegister] = useState(false);
  const [regForm, setRegForm] = useState({ fullName: '', phone: '', email: '' });
  const [notice, setNotice] = useState('');

  const loadDashboard = useCallback(async (code) => {
    setLoading(true);
    const data = await getCollaboratorDashboardData(code);
    setDashData(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard(user?.referralCode || 'P102');
  }, [loadDashboard, user?.referralCode, version]);

  const handleJoinBusiness = (bizId) => {
    if (!dashData?.collaborator) return;
    joinBusinessAsCollaborator(dashData.collaborator.id, bizId);
    refreshEcosystem();
    loadDashboard(dashData.collaborator.referralCode);
    setNotice('Đã tham gia phân phối dịch vụ cho Thương hiệu (Brand) mới!');
    setTimeout(() => setNotice(''), 3000);
  };

  const handleRegisterCollab = async (e) => {
    e.preventDefault();
    try {
      const created = await registerOrGetCollaborator(regForm);
      setLookupInput(created.referralCode);
      setShowRegister(false);
      refreshEcosystem();
      await loadDashboard(created.referralCode);
      setNotice(`Đăng ký thành công! Mã CTV thống nhất của bạn là #${created.referralCode}`);
      setTimeout(() => setNotice(''), 4000);
    } catch (err) {
      setNotice(err.message);
    }
  };

  const joinedIds = new Set((dashData?.joinedBusinesses || []).map((b) => b.id));

  return (
    <div className="min-h-[82vh] bg-transparent py-8 sm:py-12">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        {/* Header & Collaborator Code Lookup / Registration */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Toàn Mỹ Group Collaborator Ecosystem
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
              Hệ Sinh Thái Cộng Tác Viên Đa Thương Hiệu (Brand)
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Đăng ký một lần – Hợp tác nhiều thương hiệu – Tạo link &amp; QR giới thiệu và theo dõi hoa hồng tập trung.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadDashboard(lookupInput);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value.toUpperCase())}
                placeholder="Nhập mã CTV (VD: P102)"
                className="h-10 w-44 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl px-3.5 text-sm font-mono text-slate-100 outline-none focus:border-[#FF5722]"
              />
              <button
                type="submit"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl px-3.5 py-2 text-sm font-medium text-slate-100 hover:bg-black/40 outline-none"
              >
                <Search className="size-4" aria-hidden="true" />
                <span>Tra cứu</span>
              </button>
            </form>

            <button
              type="button"
              onClick={() => setShowRegister((p) => !p)}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white text-slate-950 px-4 py-2 text-sm font-medium  whitespace-nowrap outline-none hover:bg-slate-200"
            >
              <PlusCircle className="size-4" aria-hidden="true" />
              <span>Đăng ký CTV mới</span>
            </button>
          </div>
        </div>

        {notice && (
          <div className="rounded-xl border border-teal-500/30 bg-teal-950/80 border-teal-500/30 px-4 py-3 text-sm font-medium text-teal-200 flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {showRegister && (
          <form
            onSubmit={handleRegisterCollab}
            className="rounded-2xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl p-6 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Họ và tên</label>
              <input
                type="text"
                required
                value={regForm.fullName}
                onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                placeholder="Trần Minh Anh"
                className="w-full h-10 rounded-xl border border-white/15 px-3.5 text-sm outline-none focus:border-[#FF5722]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Số điện thoại</label>
              <input
                type="tel"
                required
                value={regForm.phone}
                onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                placeholder="0912 345 678"
                className="w-full h-10 rounded-xl border border-white/15 px-3.5 text-sm tabular-nums outline-none focus:border-[#FF5722]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-300">Email nhận thông báo</label>
              <input
                type="email"
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                placeholder="ctv@toanmygroup.vn"
                className="w-full h-10 rounded-xl border border-white/15 px-3.5 text-sm outline-none focus:border-[#FF5722]"
              />
            </div>
            <button
              type="submit"
              className="h-10 rounded-xl bg-white text-slate-950 px-4 text-sm font-semibold  hover:bg-slate-200 outline-none"
            >
              Cấp mã CTV ngay
            </button>
          </form>
        )}

        {!loading && dashData && (
          <>
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Tổng lượt khách giới thiệu</span>
                <span className="mt-1 block text-2xl font-bold text-white tabular-nums">
                  {dashData.summary.totalReferrals}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Lịch hẹn đã hoàn tất</span>
                <span className="mt-1 block text-2xl font-bold text-white tabular-nums">
                  {dashData.summary.completedBookings}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Hoa hồng đã duyệt / chờ chi</span>
                <span className="mt-1 block text-2xl font-bold text-white tabular-nums">
                  {formatVnd(dashData.summary.pendingCommission)}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Thương hiệu (Brand) đang hợp tác</span>
                <span className="mt-1 block text-2xl font-bold text-white tabular-nums">
                  {dashData.joinedBusinesses.length}
                </span>
              </div>
            </div>

            {/* Referral Link + QR Generator + Conversion Tracker */}
            <ReferralTracker
              referralCode={dashData.collaborator.referralCode}
              joinedBusinesses={dashData.joinedBusinesses}
              attributedBookings={dashData.attributedBookings}
              liveDentalLeads={dashData.liveDentalLeads}
              onOpenDentalVoucherStudio={() => onNavigate('generator')}
            />

            {/* Join Additional Multi-Category Businesses */}
            <section className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-6 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Mở rộng danh mục Thương hiệu (Brand) hợp tác
                </h2>
                <p className="text-xs text-slate-400">
                  Bấm tham gia để kích hoạt mã giới thiệu <span className="font-mono">#{dashData.collaborator.referralCode}</span> cho bất kỳ Thương hiệu (Brand) nào trên Toàn Mỹ Group.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dashData.allBusinesses.map((biz) => {
                  const isJoined = joinedIds.has(biz.id);
                  return (
                    <div
                      key={biz.id}
                      className="rounded-xl border border-white/10 p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="size-4 text-slate-300 shrink-0" aria-hidden="true" />
                          <p className="text-sm font-semibold text-white truncate">{biz.name}</p>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          Hoa hồng mặc định:{' '}
                          <strong className="text-slate-100 tabular-nums">
                            {biz.defaultCommissionRate || 10}%
                          </strong>
                        </p>
                      </div>

                      {isJoined ? (
                        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-300 shrink-0">
                          Đang hợp tác
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleJoinBusiness(biz.id)}
                          className="h-8 rounded-lg bg-white text-slate-950 px-3 text-xs font-medium  hover:bg-slate-200 shrink-0"
                        >
                          Tham gia
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Commission Ledger History */}
            <section className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10">
                <h2 className="text-base font-bold text-white">
                  Sổ cái hoa hồng &amp; Thanh toán ({dashData.commissions.length})
                </h2>
              </div>

              {dashData.commissions.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-400">
                  Các khoản hoa hồng sẽ tự động hiển thị tại đây ngay khi Thương hiệu (Brand) đánh dấu hoàn tất lịch hẹn của khách.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-black/40 text-xs font-medium text-slate-400 border-b border-white/10">
                      <tr>
                        <th className="px-5 py-3">Mã hẹn</th>
                        <th className="px-5 py-3">Thương hiệu (Brand)</th>
                        <th className="px-5 py-3 text-right">Doanh thu tính phí</th>
                        <th className="px-5 py-3 text-right">Mức hưởng</th>
                        <th className="px-5 py-3 text-right">Hoa hồng nhận</th>
                        <th className="px-5 py-3">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {dashData.commissions.map((tx) => (
                        <tr key={tx.id}>
                          <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-100">
                            {tx.bookingCode}
                          </td>
                          <td className="px-5 py-3.5 text-slate-200">{tx.businessName}</td>
                          <td className="px-5 py-3.5 text-right tabular-nums text-slate-300">
                            {formatVnd(tx.grossBookingAmount)}
                          </td>
                          <td className="px-5 py-3.5 text-right tabular-nums text-slate-300">
                            {tx.commissionRate ? `${tx.commissionRate}%` : 'Cố định'}
                          </td>
                          <td className="px-5 py-3.5 text-right font-bold text-white tabular-nums">
                            {formatVnd(tx.commissionAmount)}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                              Đã duyệt thanh toán
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
