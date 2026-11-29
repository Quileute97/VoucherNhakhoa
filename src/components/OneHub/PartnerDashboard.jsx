import React, { useState } from 'react';
import {
  Building2,
  Plus,
  CheckCircle2,
  ShieldAlert,
  Calendar,
  Users,
  MapPin,
  Percent,
  ExternalLink,
} from 'lucide-react';
import { useOneHub, DEMO_WORKSPACE_ACCOUNTS } from '../../context/OneHubContext.jsx';
import {
  canUserAccessBusiness,
  getTenantWorkspaceData,
  registerBusiness,
  addBusinessService,
  addBusinessLocation,
  addBusinessMember,
  upsertCommissionRule,
  updateBookingLifecycleStatus,
} from '../../services/onehubService.js';
import { formatVnd } from './shared/BusinessCard.jsx';

export default function PartnerDashboard({ onNavigate }) {
  const { user, categories, businesses, switchDemoAccount, refreshEcosystem, version } = useOneHub();

  // Businesses accessible to current user (strict tenant isolation!)
  const accessibleBusinesses = user
    ? businesses.filter((b) => canUserAccessBusiness(user, b.id))
    : [];

  const [selectedBizId, setSelectedBizId] = useState(
    user?.defaultBusinessId || accessibleBusinesses[0]?.id || ''
  );
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'bookings' | 'catalog' | 'team' | 'register'
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Onboarding form state
  const [regForm, setRegForm] = useState({
    name: '',
    tagline: '',
    phone: '',
    address: '',
    categoryIds: ['cat-dental-care'],
    initialServiceName: '',
    initialServicePrice: '500000',
    defaultCommissionRate: '15',
  });

  // Add service / location / member / rule states
  const [srvForm, setSrvForm] = useState({ name: '', defaultPrice: '500000', priceUnit: 'lần', description: '' });
  const [locForm, setLocForm] = useState({ name: '', address: '', openingHours: '08:30 – 20:00' });
  const [memForm, setMemForm] = useState({ fullName: '', email: '', role: 'employee' });
  const [ruleForm, setRuleForm] = useState({ name: 'Hoa hồng CTV chuẩn', commissionType: 'percentage', commissionValue: '15' });
  const [completionAmounts, setCompletionAmounts] = useState({});

  const effectiveBizId =
    accessibleBusinesses.some((b) => b.id === selectedBizId)
      ? selectedBizId
      : accessibleBusinesses[0]?.id || '';

  let workspace = null;
  if (effectiveBizId && user) {
    try {
      workspace = getTenantWorkspaceData(user, effectiveBizId);
    } catch {
      workspace = null;
    }
  }

  const flash = (msg, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(''), 4000);
    } else {
      setNotice(msg);
      setTimeout(() => setNotice(''), 3500);
    }
  };

  const toggleRegCategory = (catId) => {
    setRegForm((prev) => {
      const exists = prev.categoryIds.includes(catId);
      const next = exists
        ? prev.categoryIds.filter((id) => id !== catId)
        : [...prev.categoryIds, catId];
      return { ...prev, categoryIds: next };
    });
  };

  const handleRegisterBusiness = async (e) => {
    e.preventDefault();
    try {
      const actingOwner = user || {
        id: `usr-owner-${Date.now().toString(36)}`,
        fullName: `Chủ cơ sở ${regForm.name}`,
        email: 'owner@onehub.vn',
        role: 'business_owner',
      };
      if (!user) switchDemoAccount(actingOwner);

      const created = await registerBusiness(actingOwner, {
        ...regForm,
        initialServicePrice: Number(regForm.initialServicePrice || 0),
        defaultCommissionRate: Number(regForm.defaultCommissionRate || 10),
      });
      refreshEcosystem();
      setSelectedBizId(created.id);
      setActiveTab('overview');
      setRegForm({
        name: '',
        tagline: '',
        phone: '',
        address: '',
        categoryIds: ['cat-dental-care'],
        initialServiceName: '',
        initialServicePrice: '500000',
        defaultCommissionRate: '15',
      });
      flash(`Đã khởi tạo doanh nghiệp "${created.name}" trên ONE HUB!`);
    } catch (err) {
      flash(err.message, true);
    }
  };

  return (
    <div className="min-h-[82vh] bg-zinc-50/70 py-8 sm:py-12" data-version={version}>
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              ONE HUB Business Portal · Multi-Tenant Workspace
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-zinc-950">
              Cổng Quản Trị Doanh Nghiệp &amp; Đối Tác Dịch Vụ
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Phân tách dữ liệu độc lập theo từng doanh nghiệp (Tenant Isolation) · Không chia sẻ dữ liệu khách hàng hay doanh thu giữa các đơn vị.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {accessibleBusinesses.length > 0 && (
              <div className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white p-1">
                {accessibleBusinesses.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSelectedBizId(b.id);
                      if (activeTab === 'register') setActiveTab('overview');
                    }}
                    className={`h-8 rounded-lg px-3 text-xs font-medium whitespace-nowrap outline-none transition-colors ${
                      effectiveBizId === b.id && activeTab !== 'register'
                        ? 'bg-zinc-950 text-white'
                        : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('register')}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2 text-sm font-medium text-white whitespace-nowrap outline-none hover:bg-zinc-800 transition-colors"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Đăng ký Doanh nghiệp mới</span>
            </button>
          </div>
        </div>

        {/* Demo Quick Tenant Switcher Banner for Easy Inspection */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-zinc-600">
            <ShieldAlert className="size-4 text-zinc-900 shrink-0" aria-hidden="true" />
            <span>
              Đang đăng nhập:{' '}
              <strong className="font-semibold text-zinc-950">
                {user ? `${user.fullName} (${user.role})` : 'Khách vãng lai (Chưa chọn doanh nghiệp)'}
              </strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-zinc-400">Chuyển nhanh tài khoản chủ cơ sở:</span>
            {DEMO_WORKSPACE_ACCOUNTS.filter((a) => a.role === 'business_owner').map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  switchDemoAccount(acc);
                  setSelectedBizId(acc.defaultBusinessId || '');
                  setActiveTab('overview');
                }}
                className={`rounded-lg px-2.5 py-1 font-medium border outline-none transition-colors ${
                  user?.id === acc.id
                    ? 'border-zinc-950 bg-zinc-950 text-white'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {acc.fullName}
              </button>
            ))}
          </div>
        </div>

        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {errorMsg}
          </div>
        )}

        {/* VIEW 1: REGISTER NEW MULTI-CATEGORY BUSINESS */}
        {(activeTab === 'register' || !workspace) ? (
          <section className="max-w-3xl rounded-3xl border border-zinc-200/80 bg-white p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-zinc-950">
                Đăng ký Doanh nghiệp lên hệ sinh thái ONE HUB
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                Một doanh nghiệp có thể hoạt động đồng thời ở một hoặc nhiều danh mục dịch vụ (ví dụ: Studio kết hợp Live Music).
              </p>
            </div>

            <form onSubmit={handleRegisterBusiness} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-900">Tên thương hiệu / cơ sở</label>
                  <input
                    type="text"
                    required
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    placeholder="Ví dụ: Aura Wellness & Studio"
                    className="w-full h-10 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-900">Số điện thoại hotline</label>
                  <input
                    type="tel"
                    required
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    placeholder="0909 123 456"
                    className="w-full h-10 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 tabular-nums outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-zinc-900">Thông điệp ngắn (Tagline)</label>
                <input
                  type="text"
                  value={regForm.tagline}
                  onChange={(e) => setRegForm({ ...regForm, tagline: e.target.value })}
                  placeholder="Mô tả ngắn gọn thế mạnh của cơ sở"
                  className="w-full h-10 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-zinc-900">Địa chỉ hoạt động</label>
                <input
                  type="text"
                  required
                  value={regForm.address}
                  onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                  placeholder="Số nhà, đường, quận/huyện, tỉnh/thành phố"
                  className="w-full h-10 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                />
              </div>

              {/* Multi-Category Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-zinc-900">
                  Chọn danh mục hoạt động (Có thể chọn nhiều danh mục)
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const checked = regForm.categoryIds.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleRegCategory(cat.id)}
                        className={`inline-flex h-9 items-center rounded-full px-3.5 text-xs font-medium border outline-none transition-colors ${
                          checked
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="sm:col-span-1 space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-900">Dịch vụ mở đầu</label>
                  <input
                    type="text"
                    value={regForm.initialServiceName}
                    onChange={(e) => setRegForm({ ...regForm, initialServiceName: e.target.value })}
                    placeholder="Gói tư vấn tiêu chuẩn"
                    className="w-full h-10 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 outline-none focus:border-zinc-900"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-900">Giá niêm yết (VNĐ)</label>
                  <input
                    type="number"
                    min="0"
                    value={regForm.initialServicePrice}
                    onChange={(e) => setRegForm({ ...regForm, initialServicePrice: e.target.value })}
                    className="w-full h-10 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 tabular-nums outline-none focus:border-zinc-900"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-zinc-900">Hoa hồng CTV (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="80"
                    value={regForm.defaultCommissionRate}
                    onChange={(e) => setRegForm({ ...regForm, defaultCommissionRate: e.target.value })}
                    className="w-full h-10 rounded-xl border border-zinc-200 bg-white px-3.5 text-sm text-zinc-900 tabular-nums outline-none focus:border-zinc-900"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center rounded-xl bg-zinc-950 px-6 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 outline-none"
                >
                  Khởi tạo Doanh nghiệp trên ONE HUB
                </button>
                {workspace && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className="inline-flex min-h-11 items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 outline-none"
                  >
                    Huỷ
                  </button>
                )}
              </div>
            </form>
          </section>
        ) : (
          /* VIEW 2: TENANT-ISOLATED BUSINESS MANAGEMENT WORKSPACE */
          <div className="space-y-6">
            {/* Workspace Navigation Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-clean border-b border-zinc-200 pb-3">
              {[
                { id: 'overview', label: 'Tổng quan & Phân tích' },
                { id: 'bookings', label: `Lịch hẹn (${workspace.bookings.length})` },
                { id: 'catalog', label: `Dịch vụ & Chi nhánh (${workspace.services.length})` },
                { id: 'team', label: 'Nhân sự, Khách hàng & Hoa hồng' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex h-9 shrink-0 items-center rounded-xl px-4 text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                    activeTab === t.id
                      ? 'bg-zinc-950 text-white'
                      : 'bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}

              {workspace.business.slug === 'hh-dental' && (
                <button
                  type="button"
                  onClick={() => onNavigate('reception')}
                  className="ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-teal-700/30 bg-teal-50 px-3.5 text-xs font-semibold text-teal-900 whitespace-nowrap outline-none hover:bg-teal-100"
                >
                  <span>Mở Quầy Lễ Tân CRM Nha khoa</span>
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="rounded-2xl border border-zinc-200/80 bg-white p-5">
                    <span className="text-xs text-zinc-500">Tổng lịch hẹn ONE HUB</span>
                    <span className="mt-1 block text-2xl font-bold text-zinc-950 tabular-nums">
                      {workspace.analytics.totalBookings}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-zinc-200/80 bg-white p-5">
                    <span className="text-xs text-zinc-500">Doanh thu hoàn tất</span>
                    <span className="mt-1 block text-2xl font-bold text-zinc-950 tabular-nums">
                      {formatVnd(workspace.analytics.completedRevenue)}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-zinc-200/80 bg-white p-5">
                    <span className="text-xs text-zinc-500">Khách qua CTV giới thiệu</span>
                    <span className="mt-1 block text-2xl font-bold text-zinc-950 tabular-nums">
                      {workspace.analytics.referredBookings}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-zinc-200/80 bg-white p-5">
                    <span className="text-xs text-zinc-500">Hoa hồng CTV phát sinh</span>
                    <span className="mt-1 block text-2xl font-bold text-zinc-950 tabular-nums">
                      {formatVnd(workspace.analytics.totalCommissionAccrued)}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Building2 className="size-5 text-zinc-900" aria-hidden="true" />
                      <h2 className="text-lg font-bold text-zinc-950">{workspace.business.name}</h2>
                    </div>
                    <p className="text-sm text-zinc-600">{workspace.business.tagline}</p>
                    <p className="text-xs text-zinc-500">
                      Danh mục:{' '}
                      {(workspace.business.categories || []).map((c) => c.name).join(', ')} · Địa chỉ:{' '}
                      {workspace.business.address}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('business-profile', { slug: workspace.business.slug })}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50 whitespace-nowrap outline-none shrink-0"
                  >
                    <span>Xem trang công khai</span>
                    <ExternalLink className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'bookings' && (
              <div className="rounded-2xl border border-zinc-200/80 bg-white overflow-hidden">
                <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                  <h2 className="text-base font-bold text-zinc-950">
                    Danh sách lịch hẹn của {workspace.business.name}
                  </h2>
                  <span className="text-xs text-zinc-500">
                    Bấm Hoàn thành dịch vụ để tự động tính hoa hồng CTV
                  </span>
                </div>

                {workspace.bookings.length === 0 ? (
                  <div className="p-10 text-center text-sm text-zinc-500">
                    Chưa có lịch hẹn nào cho cơ sở này trên ONE HUB.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-zinc-50 text-xs font-medium text-zinc-500 border-b border-zinc-100">
                        <tr>
                          <th className="px-5 py-3">Mã hẹn</th>
                          <th className="px-5 py-3">Khách hàng</th>
                          <th className="px-5 py-3">Dịch vụ &amp; Giờ hẹn</th>
                          <th className="px-5 py-3">Mã CTV</th>
                          <th className="px-5 py-3">Doanh thu thực tế</th>
                          <th className="px-5 py-3">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {workspace.bookings.map((bk) => (
                          <tr key={bk.id}>
                            <td className="px-5 py-3.5 font-mono text-xs font-semibold text-zinc-900 tabular-nums whitespace-nowrap">
                              {bk.bookingCode}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <p className="font-medium text-zinc-950">{bk.customerName}</p>
                              <p className="text-xs text-zinc-500 tabular-nums">{bk.customerPhone}</p>
                            </td>
                            <td className="px-5 py-3.5">
                              <p className="font-medium text-zinc-900">{bk.serviceName}</p>
                              <p className="text-xs text-zinc-500 tabular-nums">
                                {bk.appointmentTime} · {bk.appointmentDate}
                              </p>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs text-zinc-700 whitespace-nowrap">
                              {bk.referralCode ? `#${bk.referralCode}` : '—'}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              {bk.status === 'completed' ? (
                                <span className="font-semibold text-zinc-950 tabular-nums">
                                  {formatVnd(bk.totalAmount)}
                                </span>
                              ) : (
                                <input
                                  type="number"
                                  min="0"
                                  value={
                                    completionAmounts[bk.id] !== undefined
                                      ? completionAmounts[bk.id]
                                      : bk.totalAmount
                                  }
                                  onChange={(e) =>
                                    setCompletionAmounts({
                                      ...completionAmounts,
                                      [bk.id]: e.target.value,
                                    })
                                  }
                                  className="w-32 h-9 rounded-lg border border-zinc-200 px-2.5 text-xs font-mono tabular-nums text-zinc-900 outline-none focus:border-zinc-900"
                                />
                              )}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              {bk.status === 'completed' ? (
                                <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                  Đã hoàn tất &amp; Tính hoa hồng
                                </span>
                              ) : (
                                <div className="flex items-center gap-2">
                                  {bk.status === 'pending' && (
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await updateBookingLifecycleStatus(user, bk.id, 'confirmed');
                                        refreshEcosystem();
                                        flash(`Đã xác nhận lịch hẹn ${bk.bookingCode}`);
                                      }}
                                      className="h-8 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
                                    >
                                      Xác nhận
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const overrideVal =
                                        completionAmounts[bk.id] !== undefined
                                          ? Number(completionAmounts[bk.id])
                                          : bk.totalAmount;
                                      const res = await updateBookingLifecycleStatus(
                                        user,
                                        bk.id,
                                        'completed',
                                        overrideVal
                                      );
                                      refreshEcosystem();
                                      flash(
                                        res.commission
                                          ? `Đã hoàn tất & Ghi nhận hoa hồng ${formatVnd(res.commission.commissionAmount)} cho #${res.commission.referralCode}`
                                          : `Đã hoàn tất lịch hẹn ${bk.bookingCode}`
                                      );
                                    }}
                                    className="h-8 rounded-lg bg-zinc-950 px-3 text-xs font-medium text-white hover:bg-zinc-800"
                                  >
                                    Hoàn thành dịch vụ
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'catalog' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Services Management */}
                <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 space-y-4">
                  <h3 className="text-base font-bold text-zinc-950">Quản lý Dịch vụ &amp; Bảng giá</h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await addBusinessService(user, workspace.business.id, srvForm);
                        setSrvForm({ name: '', defaultPrice: '500000', priceUnit: 'lần', description: '' });
                        refreshEcosystem();
                        flash('Đã thêm dịch vụ mới.');
                      } catch (err) {
                        flash(err.message, true);
                      }
                    }}
                    className="space-y-3 pb-4 border-b border-zinc-100"
                  >
                    <input
                      type="text"
                      required
                      value={srvForm.name}
                      onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })}
                      placeholder="Tên dịch vụ mới"
                      className="w-full h-10 rounded-xl border border-zinc-200 px-3.5 text-sm outline-none focus:border-zinc-900"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        min="0"
                        value={srvForm.defaultPrice}
                        onChange={(e) => setSrvForm({ ...srvForm, defaultPrice: e.target.value })}
                        placeholder="Đơn giá (VNĐ)"
                        className="h-10 rounded-xl border border-zinc-200 px-3.5 text-sm tabular-nums outline-none focus:border-zinc-900"
                      />
                      <input
                        type="text"
                        value={srvForm.priceUnit}
                        onChange={(e) => setSrvForm({ ...srvForm, priceUnit: e.target.value })}
                        placeholder="Đơn vị (lần, răng, gói...)"
                        className="h-10 rounded-xl border border-zinc-200 px-3.5 text-sm outline-none focus:border-zinc-900"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      <span>Thêm dịch vụ</span>
                    </button>
                  </form>

                  <ul className="space-y-2 max-h-72 overflow-y-auto">
                    {workspace.services.map((s) => (
                      <li
                        key={s.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-zinc-100 bg-zinc-50 px-3.5 py-2.5 text-sm"
                      >
                        <span className="font-medium text-zinc-900 truncate">{s.name}</span>
                        <span className="font-semibold text-zinc-950 tabular-nums shrink-0">
                          {formatVnd(s.defaultPrice)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Locations Management */}
                <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 space-y-4">
                  <h3 className="text-base font-bold text-zinc-950 flex items-center gap-2">
                    <MapPin className="size-4" aria-hidden="true" />
                    <span>Chi nhánh hoạt động</span>
                  </h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await addBusinessLocation(user, workspace.business.id, locForm);
                        setLocForm({ name: '', address: '', openingHours: '08:30 – 20:00' });
                        refreshEcosystem();
                        flash('Đã thêm chi nhánh mới.');
                      } catch (err) {
                        flash(err.message, true);
                      }
                    }}
                    className="space-y-3 pb-4 border-b border-zinc-100"
                  >
                    <input
                      type="text"
                      required
                      value={locForm.name}
                      onChange={(e) => setLocForm({ ...locForm, name: e.target.value })}
                      placeholder="Tên chi nhánh (VD: Cơ sở Quận 3)"
                      className="w-full h-10 rounded-xl border border-zinc-200 px-3.5 text-sm outline-none focus:border-zinc-900"
                    />
                    <input
                      type="text"
                      required
                      value={locForm.address}
                      onChange={(e) => setLocForm({ ...locForm, address: e.target.value })}
                      placeholder="Địa chỉ chi tiết"
                      className="w-full h-10 rounded-xl border border-zinc-200 px-3.5 text-sm outline-none focus:border-zinc-900"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      <span>Thêm chi nhánh</span>
                    </button>
                  </form>

                  <ul className="space-y-2">
                    {workspace.locations.map((l) => (
                      <li
                        key={l.id}
                        className="rounded-xl border border-zinc-100 bg-zinc-50 px-3.5 py-2.5 text-sm"
                      >
                        <p className="font-medium text-zinc-900">{l.name}</p>
                        <p className="text-xs text-zinc-500">{l.address}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'team' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Commission Rules */}
                <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 space-y-4">
                  <h3 className="text-base font-bold text-zinc-950 flex items-center gap-2">
                    <Percent className="size-4" aria-hidden="true" />
                    <span>Cấu hình Hoa hồng CTV</span>
                  </h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await upsertCommissionRule(user, workspace.business.id, ruleForm);
                        refreshEcosystem();
                        flash('Đã cập nhật quy tắc hoa hồng.');
                      } catch (err) {
                        flash(err.message, true);
                      }
                    }}
                    className="space-y-3"
                  >
                    <input
                      type="text"
                      required
                      value={ruleForm.name}
                      onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })}
                      className="w-full h-10 rounded-xl border border-zinc-200 px-3.5 text-sm outline-none focus:border-zinc-900"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRuleForm({ ...ruleForm, commissionType: 'percentage' })}
                        className={`h-9 rounded-xl border text-xs font-medium ${
                          ruleForm.commissionType === 'percentage'
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 bg-white text-zinc-700'
                        }`}
                      >
                        Theo % doanh thu
                      </button>
                      <button
                        type="button"
                        onClick={() => setRuleForm({ ...ruleForm, commissionType: 'fixed' })}
                        className={`h-9 rounded-xl border text-xs font-medium ${
                          ruleForm.commissionType === 'fixed'
                            ? 'border-zinc-950 bg-zinc-950 text-white'
                            : 'border-zinc-200 bg-white text-zinc-700'
                        }`}
                      >
                        Mức cố định (VNĐ)
                      </button>
                    </div>
                    <input
                      type="number"
                      min="0"
                      required
                      value={ruleForm.commissionValue}
                      onChange={(e) => setRuleForm({ ...ruleForm, commissionValue: e.target.value })}
                      className="w-full h-10 rounded-xl border border-zinc-200 px-3.5 text-sm tabular-nums outline-none focus:border-zinc-900"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-9 w-full items-center justify-center rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                    >
                      Lưu cấu hình hoa hồng
                    </button>
                  </form>

                  <div className="pt-3 border-t border-zinc-100 space-y-2 text-xs">
                    {workspace.commissionRules
                      .filter((r) => r.isActive)
                      .map((r) => (
                        <div key={r.id} className="flex items-center justify-between text-zinc-700">
                          <span>{r.name}</span>
                          <span className="font-bold text-zinc-950 tabular-nums">
                            {r.commissionType === 'percentage'
                              ? `${r.commissionValue}%`
                              : formatVnd(r.commissionValue)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Employees */}
                <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 space-y-4">
                  <h3 className="text-base font-bold text-zinc-950 flex items-center gap-2">
                    <Users className="size-4" aria-hidden="true" />
                    <span>Nhân sự nội bộ ({workspace.members.length})</span>
                  </h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await addBusinessMember(user, workspace.business.id, memForm);
                        setMemForm({ fullName: '', email: '', role: 'employee' });
                        refreshEcosystem();
                        flash('Đã thêm nhân sự.');
                      } catch (err) {
                        flash(err.message, true);
                      }
                    }}
                    className="space-y-2.5 pb-3 border-b border-zinc-100"
                  >
                    <input
                      type="text"
                      required
                      value={memForm.fullName}
                      onChange={(e) => setMemForm({ ...memForm, fullName: e.target.value })}
                      placeholder="Họ tên nhân viên / quản lý"
                      className="w-full h-10 rounded-xl border border-zinc-200 px-3.5 text-sm outline-none focus:border-zinc-900"
                    />
                    <input
                      type="email"
                      value={memForm.email}
                      onChange={(e) => setMemForm({ ...memForm, email: e.target.value })}
                      placeholder="Email công việc"
                      className="w-full h-10 rounded-xl border border-zinc-200 px-3.5 text-sm outline-none focus:border-zinc-900"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                    >
                      Thêm nhân sự
                    </button>
                  </form>

                  <ul className="space-y-2 text-sm">
                    {workspace.members.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2"
                      >
                        <span className="font-medium text-zinc-900 truncate">{m.fullName}</span>
                        <span className="text-xs text-zinc-500">{m.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tenant-Isolated Customers & Collaborators */}
                <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 space-y-4">
                  <h3 className="text-base font-bold text-zinc-950">
                    Khách hàng riêng của cơ sở ({workspace.customers.length})
                  </h3>
                  {workspace.customers.length === 0 ? (
                    <p className="text-xs text-zinc-500">
                      Dữ liệu khách hàng được cô lập nghiêm ngặt theo từng cơ sở. Hiện chưa có khách đặt lịch trực tiếp trên ONE HUB cho đơn vị này.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-sm">
                      {workspace.customers.map((c) => (
                        <li
                          key={c.phone}
                          className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2"
                        >
                          <div>
                            <p className="font-medium text-zinc-900">{c.name}</p>
                            <p className="text-xs text-zinc-500 tabular-nums">{c.phone}</p>
                          </div>
                          <span className="text-xs font-semibold text-zinc-900 tabular-nums">
                            {formatVnd(c.totalSpent)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="pt-3 border-t border-zinc-100">
                    <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                      CTV đang hợp tác ({workspace.collaborators.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {workspace.collaborators.map((cl) => (
                        <span
                          key={cl.id}
                          className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-mono font-medium text-zinc-800"
                        >
                          #{cl.referralCode}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
