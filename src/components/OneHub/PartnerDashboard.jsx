import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  CheckCircle2,
  ShieldAlert,
  Users,
  MapPin,
  Percent,
  ExternalLink,
  Edit3,
  Trash2,
  Copy,
  Check,
  Sparkles,
  Package,
  Globe,
  Save,
  X,
} from 'lucide-react';
import {
  useOneHub,
  DEMO_WORKSPACE_ACCOUNTS,
  JUST_REGISTERED_BIZ_KEY,
} from '../../context/OneHubContext.jsx';
import {
  canUserAccessBusiness,
  getTenantWorkspaceData,
  registerBusiness,
  updateBusinessProfile,
  addBusinessService,
  updateBusinessService,
  deleteBusinessService,
  addBusinessLocation,
  addBusinessMember,
  upsertCommissionRule,
  updateBookingLifecycleStatus,
} from '../../services/onehubService.js';
import { getCanonicalOrigin } from '../../config/siteConfig.js';
import { formatVnd } from './shared/BusinessCard.jsx';

const INPUT_CLS =
  'w-full h-10 rounded-xl border border-white/15 bg-black/45 px-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722] transition-colors';

export default function PartnerDashboard({ onNavigate }) {
  const { user, categories, businesses, switchDemoAccount, refreshEcosystem, version } = useOneHub();

  // Businesses accessible to current user (strict tenant isolation!)
  const accessibleBusinesses = user
    ? businesses.filter((b) => canUserAccessBusiness(user, b.id))
    : [];

  const [selectedBizId, setSelectedBizId] = useState(
    user?.defaultBusinessId || accessibleBusinesses[0]?.id || ''
  );
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'branding' | 'catalog' | 'bookings' | 'team' | 'register'
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Onboarding form state
  const [regForm, setRegForm] = useState({
    name: '',
    tagline: '',
    description: '',
    phone: '',
    address: '',
    categoryIds: ['cat-dental-care'],
    initialServiceName: '',
    initialServicePrice: '500000',
    defaultCommissionRate: '15',
  });

  // Business Introduction / Landing Page Branding form
  const [brandForm, setBrandForm] = useState({
    name: '',
    tagline: '',
    description: '',
    phone: '',
    email: '',
    address: '',
    openingHours: '',
    coverImageUrl: '',
    highlights: '',
    categoryIds: [],
  });

  // Product & Service Package form (supports Create + Edit!)
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [srvForm, setSrvForm] = useState({
    name: '',
    defaultPrice: '500000',
    priceUnit: 'gói',
    durationMinutes: '60',
    description: '',
    imageUrl: '',
  });

  // Location / Member / Commission rule states
  const [locForm, setLocForm] = useState({ name: '', address: '', openingHours: '08:30 – 20:00' });
  const [memForm, setMemForm] = useState({ fullName: '', email: '', role: 'employee' });
  const [ruleForm, setRuleForm] = useState({
    name: 'Hoa hồng CTV chuẩn',
    commissionType: 'percentage',
    commissionValue: '15',
  });
  const [completionAmounts, setCompletionAmounts] = useState({});

  const effectiveBizId = accessibleBusinesses.some((b) => b.id === selectedBizId)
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

  // Auto-open Landing Page Branding tab for newly registered business accounts
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = sessionStorage.getItem(JUST_REGISTERED_BIZ_KEY);
      if (raw) {
        const justCreated = JSON.parse(raw);
        sessionStorage.removeItem(JUST_REGISTERED_BIZ_KEY);
        if (justCreated?.id) {
          setSelectedBizId(justCreated.id);
          setActiveTab('branding');
          setNotice(
            `Chào mừng "${justCreated.name}" gia nhập OneTouch! Landing Page riêng đã sẵn sàng — hãy hoàn thiện nội dung giới thiệu & thêm sản phẩm/gói dịch vụ ngay bên dưới.`
          );
        }
      }
    } catch {
      // Ignore
    }
  }, [user?.id, version]);

  // Pre-fill hotline from logged-in business owner when creating their first Landing Page
  useEffect(() => {
    if (user?.phone && !regForm.phone) {
      setRegForm((prev) => ({ ...prev, phone: user.phone }));
    }
  }, [user?.phone]);

  // Hydrate Business Intro form whenever selected workspace changes
  useEffect(() => {
    if (!workspace?.business) return;
    const b = workspace.business;
    const mainLoc = workspace.locations?.find((l) => l.isMain) || workspace.locations?.[0];
    setBrandForm({
      name: b.name || '',
      tagline: b.tagline || '',
      description: b.description || '',
      phone: b.phone || '',
      email: b.email || '',
      address: b.address || '',
      openingHours: b.metadata?.openingHours || mainLoc?.openingHours || '08:30 – 20:00',
      coverImageUrl: b.coverImageUrl || '',
      highlights: Array.isArray(b.metadata?.highlights) ? b.metadata.highlights.join('\n') : '',
      categoryIds: Array.isArray(b.categoryIds) ? b.categoryIds : [],
    });
    setEditingServiceId(null);
    setSrvForm({
      name: '',
      defaultPrice: '500000',
      priceUnit: 'gói',
      durationMinutes: '60',
      description: '',
      imageUrl: '',
    });
  }, [workspace?.business?.id, version]);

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

  const toggleBrandCategory = (catId) => {
    setBrandForm((prev) => {
      const exists = prev.categoryIds.includes(catId);
      const next = exists
        ? prev.categoryIds.filter((id) => id !== catId)
        : [...prev.categoryIds, catId];
      return { ...prev, categoryIds: next.length ? next : prev.categoryIds };
    });
  };

  const handleRegisterBusiness = async (e) => {
    e.preventDefault();
    try {
      const actingOwner = user || {
        id: `usr-owner-${Date.now().toString(36)}`,
        fullName: `Chủ cơ sở ${regForm.name}`,
        email: 'owner@toanmygroup.vn',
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
      setActiveTab('branding');
      setRegForm({
        name: '',
        tagline: '',
        description: '',
        phone: '',
        address: '',
        categoryIds: ['cat-dental-care'],
        initialServiceName: '',
        initialServicePrice: '500000',
        defaultCommissionRate: '15',
      });
      flash(`Đã khởi tạo doanh nghiệp & Landing Page riêng cho "${created.name}" trên OneTouch!`);
    } catch (err) {
      flash(err.message, true);
    }
  };

  const handleSaveBrandProfile = async (e) => {
    e.preventDefault();
    if (!workspace?.business) return;
    try {
      await updateBusinessProfile(user, workspace.business.id, brandForm);
      refreshEcosystem();
      flash('Đã lưu giới thiệu doanh nghiệp & đồng bộ ngay lên Landing Page OneTouch!');
    } catch (err) {
      flash(err.message, true);
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!workspace?.business) return;
    try {
      if (editingServiceId) {
        await updateBusinessService(user, workspace.business.id, editingServiceId, srvForm);
        flash('Đã cập nhật thông tin & giá gói sản phẩm!');
      } else {
        await addBusinessService(user, workspace.business.id, srvForm);
        flash('Đã thêm sản phẩm / gói dịch vụ mới lên Landing Page!');
      }
      setEditingServiceId(null);
      setSrvForm({
        name: '',
        defaultPrice: '500000',
        priceUnit: 'gói',
        durationMinutes: '60',
        description: '',
        imageUrl: '',
      });
      refreshEcosystem();
    } catch (err) {
      flash(err.message, true);
    }
  };

  const startEditService = (srv) => {
    setEditingServiceId(srv.id);
    setSrvForm({
      name: srv.name || '',
      defaultPrice: String(srv.defaultPrice ?? 0),
      priceUnit: srv.priceUnit || 'gói',
      durationMinutes: String(srv.durationMinutes || 45),
      description: srv.description || '',
      imageUrl: srv.imageUrl || '',
    });
  };

  const handleDeleteService = async (srv) => {
    if (!workspace?.business) return;
    try {
      await deleteBusinessService(user, workspace.business.id, srv.id);
      if (editingServiceId === srv.id) {
        setEditingServiceId(null);
        setSrvForm({
          name: '',
          defaultPrice: '500000',
          priceUnit: 'gói',
          durationMinutes: '60',
          description: '',
          imageUrl: '',
        });
      }
      refreshEcosystem();
      flash(`Đã xóa gói "${srv.name}".`);
    } catch (err) {
      flash(err.message, true);
    }
  };

  const landingPageUrl = workspace?.business
    ? `${getCanonicalOrigin()}/doanh-nghiep/${workspace.business.slug}`
    : '';

  const handleCopyLandingUrl = () => {
    if (!landingPageUrl || !navigator.clipboard) return;
    navigator.clipboard.writeText(landingPageUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2200);
  };

  return (
    <div className="min-h-[82vh] bg-transparent py-8 sm:py-12" data-version={version}>
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        {/* Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>OneTouch Business Portal · Dashboard Riêng Cho Từng Doanh Nghiệp</span>
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white">
              Cổng Quản Trị Doanh Nghiệp &amp; Landing Page OneTouch
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Mỗi doanh nghiệp sở hữu Dashboard độc lập để tự giới thiệu thương hiệu, đăng sản phẩm, niêm yết giá gói dịch vụ và đồng bộ trực tiếp lên Landing Page chuẩn OneTouch.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {accessibleBusinesses.length > 0 && (
              <div className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl p-1 overflow-x-auto max-w-full">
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
                        ? 'bg-white text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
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
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-white text-slate-950 px-4 py-2 text-sm font-semibold whitespace-nowrap outline-none hover:bg-slate-200 transition-colors"
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Đăng ký Doanh nghiệp mới</span>
            </button>
          </div>
        </div>

        {/* Demo Quick Tenant Switcher Banner for Easy Inspection */}
        <div className="rounded-2xl border border-white/15 bg-[#0F172A]/75 backdrop-blur-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <ShieldAlert className="size-4 text-teal-300 shrink-0" aria-hidden="true" />
            <span>
              Đang đăng nhập:{' '}
              <strong className="font-semibold text-white">
                {user ? `${user.fullName} (${user.role})` : 'Khách vãng lai (Chọn tài khoản chủ doanh nghiệp để dùng thử)'}
              </strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400">Đăng nhập nhanh chủ cơ sở:</span>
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
                    ? 'border-[#FF5722] bg-white text-slate-950 font-semibold'
                    : 'border-white/15 bg-black/40 text-slate-300 hover:bg-white/10'
                }`}
              >
                {acc.fullName}
              </button>
            ))}
          </div>
        </div>

        {notice && (
          <div className="rounded-xl border border-teal-500/30 bg-teal-950/80 px-4 py-3 text-sm font-medium text-teal-200 flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/60 px-4 py-3 text-sm font-medium text-rose-200">
            {errorMsg}
          </div>
        )}

        {/* VIEW 1: REGISTER NEW MULTI-CATEGORY BUSINESS */}
        {activeTab === 'register' || !workspace ? (
          <section className="max-w-3xl glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-6">
            {user?.role === 'business_owner' && accessibleBusinesses.length === 0 && (
              <div className="rounded-2xl border border-teal-500/30 bg-teal-500/10 px-4 py-3 flex flex-wrap items-center gap-2 text-xs text-teal-200">
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/20 px-2.5 py-0.5 font-semibold text-teal-300">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  Bước 1: Tạo tài khoản Doanh nghiệp
                </span>
                <span className="text-slate-400">→</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FF5722]/20 border border-[#FF5722]/40 px-2.5 py-0.5 font-semibold text-[#FF9B7B]">
                  Bước 2: Tạo Landing Page Doanh nghiệp
                </span>
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-white">
                Khởi tạo Doanh nghiệp &amp; Landing Page riêng trên OneTouch
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Ngay sau khi đăng ký, doanh nghiệp sẽ có Landing Page riêng theo mẫu chuẩn OneTouch và Dashboard riêng để giới thiệu doanh nghiệp, sản phẩm &amp; bảng giá gói.
              </p>
            </div>

            <form onSubmit={handleRegisterBusiness} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-100">Tên thương hiệu / Doanh nghiệp</label>
                  <input
                    type="text"
                    required
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    placeholder="Ví dụ: Aura Wellness & Studio"
                    className={INPUT_CLS}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-100">Số điện thoại hotline</label>
                  <input
                    type="tel"
                    required
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    placeholder="0909 123 456"
                    className={`${INPUT_CLS} tabular-nums`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-100">Slogan / Thông điệp nổi bật</label>
                <input
                  type="text"
                  value={regForm.tagline}
                  onChange={(e) => setRegForm({ ...regForm, tagline: e.target.value })}
                  placeholder="Ví dụ: Nâng tầm trải nghiệm chăm sóc chuyên sâu"
                  className={INPUT_CLS}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-100">Giới thiệu doanh nghiệp</label>
                <textarea
                  rows={3}
                  value={regForm.description}
                  onChange={(e) => setRegForm({ ...regForm, description: e.target.value })}
                  placeholder="Giới thiệu thế mạnh, quy trình phục vụ, không gian cơ sở..."
                  className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-100">Địa chỉ hoạt động</label>
                <input
                  type="text"
                  required
                  value={regForm.address}
                  onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                  placeholder="Số nhà, đường, phường, quận/huyện, TP.HCM"
                  className={INPUT_CLS}
                />
              </div>

              {/* Multi-Category Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-100">
                  Chọn chuyên mục hoạt động (Có thể chọn nhiều lĩnh vực)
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
                            ? 'border-[#FF5722] bg-white text-slate-950 font-semibold'
                            : 'border-white/15 bg-black/40 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-100">Sản phẩm / Gói mở đầu</label>
                  <input
                    type="text"
                    value={regForm.initialServiceName}
                    onChange={(e) => setRegForm({ ...regForm, initialServiceName: e.target.value })}
                    placeholder="Gói trải nghiệm tiêu chuẩn"
                    className={INPUT_CLS}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-100">Giá gói (VNĐ)</label>
                  <input
                    type="number"
                    min="0"
                    value={regForm.initialServicePrice}
                    onChange={(e) => setRegForm({ ...regForm, initialServicePrice: e.target.value })}
                    className={`${INPUT_CLS} tabular-nums`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-100">Hoa hồng CTV (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="80"
                    value={regForm.defaultCommissionRate}
                    onChange={(e) => setRegForm({ ...regForm, defaultCommissionRate: e.target.value })}
                    className={`${INPUT_CLS} tabular-nums`}
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-white text-slate-950 px-6 py-2.5 text-sm font-bold hover:bg-slate-200 outline-none shadow-xl"
                >
                  Khởi tạo Doanh nghiệp &amp; Landing Page
                </button>
                {workspace && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 bg-black/40 px-5 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 outline-none"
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
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-clean border-b border-white/15 pb-3">
              {[
                { id: 'overview', label: 'Tổng quan & Landing Page' },
                { id: 'branding', label: 'Giới thiệu Doanh nghiệp' },
                { id: 'catalog', label: `Sản phẩm & Giá gói (${workspace.services.length})` },
                { id: 'bookings', label: `Lịch hẹn (${workspace.bookings.length})` },
                { id: 'team', label: 'Nhân sự, Khách hàng & Hoa hồng' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex h-9 shrink-0 items-center rounded-xl px-4 text-sm font-medium whitespace-nowrap outline-none transition-colors ${
                    activeTab === t.id
                      ? 'bg-white text-slate-950 font-semibold'
                      : 'bg-[#0F172A]/75 backdrop-blur-xl border border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {t.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => onNavigate('business-profile', { slug: workspace.business.slug })}
                className="ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-teal-500/40 bg-teal-500/15 px-3.5 text-xs font-semibold text-teal-200 whitespace-nowrap outline-none hover:bg-teal-500/25"
              >
                <Globe className="size-3.5" aria-hidden="true" />
                <span>Xem Landing Page riêng</span>
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* TAB 1: OVERVIEW & PUBLIC LANDING PAGE LINK */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="glass-panel rounded-2xl p-5">
                    <span className="text-xs text-slate-400">Sản phẩm &amp; Gói đang niêm yết</span>
                    <span className="mt-1 block text-2xl font-bold text-white tabular-nums">
                      {workspace.services.length}
                    </span>
                  </div>
                  <div className="glass-panel rounded-2xl p-5">
                    <span className="text-xs text-slate-400">Tổng lịch hẹn OneTouch</span>
                    <span className="mt-1 block text-2xl font-bold text-white tabular-nums">
                      {workspace.analytics.totalBookings}
                    </span>
                  </div>
                  <div className="glass-panel rounded-2xl p-5">
                    <span className="text-xs text-slate-400">Doanh thu hoàn tất</span>
                    <span className="mt-1 block text-2xl font-bold text-teal-300 tabular-nums">
                      {formatVnd(workspace.analytics.completedRevenue)}
                    </span>
                  </div>
                  <div className="glass-panel rounded-2xl p-5">
                    <span className="text-xs text-slate-400">Hoa hồng CTV phát sinh</span>
                    <span className="mt-1 block text-2xl font-bold text-[#f5d78e] tabular-nums">
                      {formatVnd(workspace.analytics.totalCommissionAccrued)}
                    </span>
                  </div>
                </div>

                {/* Live OneTouch Standard Landing Page Card */}
                <div className="glass-panel-glow rounded-3xl p-6 space-y-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/15 border border-teal-500/30 px-3 py-0.5 text-[11px] font-semibold text-teal-300">
                        <Globe className="size-3" aria-hidden="true" />
                        <span>Landing Page chuẩn OneTouch đang hoạt động</span>
                      </span>
                      <h2 className="text-xl font-bold text-white">{workspace.business.name}</h2>
                      <p className="text-sm text-[#f5d78e]">{workspace.business.tagline}</p>
                      <p className="text-xs text-slate-400">
                        Địa chỉ: {workspace.business.address} · Hotline: {workspace.business.phone}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setActiveTab('branding')}
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap outline-none transition-colors"
                      >
                        <Edit3 className="size-3.5" aria-hidden="true" />
                        <span>Sửa giới thiệu doanh nghiệp</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('catalog')}
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap outline-none transition-colors"
                      >
                        <Package className="size-3.5" aria-hidden="true" />
                        <span>Quản lý Sản phẩm &amp; Giá gói</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigate('business-profile', { slug: workspace.business.slug })}
                        className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white text-slate-950 hover:bg-slate-200 px-5 py-2 text-xs font-bold whitespace-nowrap outline-none transition-colors shadow-lg"
                      >
                        <span>Mở Landing Page công khai</span>
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Shareable Public Landing Page URL Bar */}
                  <div className="rounded-2xl border border-white/10 bg-black/40 p-3.5 flex flex-col sm:flex-row sm:items-center gap-2.5">
                    <span className="text-xs font-medium text-slate-400 shrink-0">
                      Đường dẫn Landing Page:
                    </span>
                    <code className="flex-1 text-xs font-mono text-teal-300 truncate">
                      {landingPageUrl}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyLandingUrl}
                      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/10 hover:bg-white/20 px-3 text-xs font-semibold text-white shrink-0"
                    >
                      {copiedUrl ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                      <span>{copiedUrl ? 'Đã sao chép' : 'Sao chép link'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: BUSINESS INTRODUCTION & LANDING PAGE BRANDING EDITOR */}
            {activeTab === 'branding' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <section className="lg:col-span-8 glass-panel-glow rounded-3xl p-6 sm:p-7 space-y-5">
                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Giới thiệu Doanh nghiệp &amp; Nội dung Landing Page
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Mọi thay đổi tại đây sẽ cập nhật ngay lập tức lên Landing Page mẫu chuẩn OneTouch của <strong className="text-white">{workspace.business.name}</strong>.
                    </p>
                  </div>

                  <form onSubmit={handleSaveBrandProfile} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-200">Tên doanh nghiệp</label>
                        <input
                          type="text"
                          required
                          value={brandForm.name}
                          onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
                          className={INPUT_CLS}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-200">Slogan / Thông điệp chính</label>
                        <input
                          type="text"
                          value={brandForm.tagline}
                          onChange={(e) => setBrandForm({ ...brandForm, tagline: e.target.value })}
                          placeholder="VD: New Hair — Nâng Tầm Vẻ Đẹp của bạn"
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-200">
                        Bài giới thiệu doanh nghiệp (Hiển thị trên Hero &amp; Giới thiệu)
                      </label>
                      <textarea
                        rows={4}
                        value={brandForm.description}
                        onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })}
                        placeholder="Mô tả lịch sử, thế mạnh chuyên môn, không gian và giá trị mang lại cho khách hàng..."
                        className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-200">
                        3 Điểm nổi bật / Cam kết (Mỗi dòng 1 ý)
                      </label>
                      <textarea
                        rows={3}
                        value={brandForm.highlights}
                        onChange={(e) => setBrandForm({ ...brandForm, highlights: e.target.value })}
                        placeholder={"Sản phẩm chính hãng minh bạch\nTư vấn 1:1 theo nhu cầu thực tế\nBảo hành & chăm sóc tận tâm"}
                        className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-200">Hotline liên hệ</label>
                        <input
                          type="tel"
                          value={brandForm.phone}
                          onChange={(e) => setBrandForm({ ...brandForm, phone: e.target.value })}
                          className={`${INPUT_CLS} tabular-nums`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-200">Email doanh nghiệp</label>
                        <input
                          type="email"
                          value={brandForm.email}
                          onChange={(e) => setBrandForm({ ...brandForm, email: e.target.value })}
                          className={INPUT_CLS}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-200">Giờ mở cửa</label>
                        <input
                          type="text"
                          value={brandForm.openingHours}
                          onChange={(e) => setBrandForm({ ...brandForm, openingHours: e.target.value })}
                          placeholder="09:00 – 21:00"
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-200">Địa chỉ hiển thị</label>
                        <input
                          type="text"
                          value={brandForm.address}
                          onChange={(e) => setBrandForm({ ...brandForm, address: e.target.value })}
                          className={INPUT_CLS}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-200">Ảnh bìa Landing Page (URL)</label>
                        <input
                          type="text"
                          value={brandForm.coverImageUrl}
                          onChange={(e) => setBrandForm({ ...brandForm, coverImageUrl: e.target.value })}
                          placeholder="/newhairsalon/hero-uon-song.jpg hoặc https://..."
                          className={INPUT_CLS}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-200">
                        Chuyên mục hiển thị trên OneTouch
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {categories.map((cat) => {
                          const active = brandForm.categoryIds.includes(cat.id);
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => toggleBrandCategory(cat.id)}
                              className={`h-8 rounded-full px-3 text-xs font-medium border transition-colors ${
                                active
                                  ? 'border-[#FF5722] bg-white text-slate-950 font-semibold'
                                  : 'border-white/15 bg-black/40 text-slate-300 hover:bg-white/10'
                              }`}
                            >
                              {cat.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white hover:bg-slate-200 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-xl transition-colors"
                      >
                        <Save className="size-4" aria-hidden="true" />
                        <span>Lưu &amp; Cập nhật Landing Page</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('business-profile', { slug: workspace.business.slug })}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-teal-500/40 bg-teal-500/15 hover:bg-teal-500/25 px-5 py-2.5 text-sm font-semibold text-teal-200 transition-colors"
                      >
                        <span>Xem trước Landing Page</span>
                        <ExternalLink className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                </section>

                {/* Live Mini Preview Card */}
                <aside className="lg:col-span-4 glass-panel rounded-3xl overflow-hidden lg:sticky lg:top-24">
                  <div className="aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                    <img
                      src={brandForm.coverImageUrl || '/hhdental/hero-implant.webp'}
                      alt={brandForm.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = '/hhdental/hero-implant.webp';
                      }}
                    />
                  </div>
                  <div className="p-5 space-y-2.5">
                    <span className="inline-flex items-center rounded-full bg-[#FF5722]/20 border border-[#FF5722]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#FF7849]">
                      Xem trước Hero Landing Page
                    </span>
                    <h3 className="text-lg font-bold text-white">{brandForm.name || 'Tên doanh nghiệp'}</h3>
                    {brandForm.tagline && (
                      <p className="text-xs font-medium text-[#f5d78e]">{brandForm.tagline}</p>
                    )}
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-4">
                      {brandForm.description || 'Chưa có mô tả giới thiệu doanh nghiệp.'}
                    </p>
                    <div className="pt-2 border-t border-white/10 text-xs text-slate-400 space-y-1">
                      <p className="truncate">📍 {brandForm.address || 'Chưa cập nhật địa chỉ'}</p>
                      <p className="tabular-nums">📞 {brandForm.phone || 'Chưa cập nhật hotline'}</p>
                      <p className="tabular-nums">🕒 {brandForm.openingHours || '08:30 – 20:00'}</p>
                    </div>
                  </div>
                </aside>
              </div>
            )}

            {/* TAB 3: PRODUCT / SERVICE PACKAGES & PRICING CRUD + LOCATIONS */}
            {activeTab === 'catalog' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left 8 cols: Product & Package Pricing Manager */}
                <div className="lg:col-span-8 glass-panel-glow rounded-3xl p-6 space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Package className="size-5 text-teal-300" aria-hidden="true" />
                        <span>Giới thiệu Sản phẩm &amp; Giá gói dịch vụ</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Thêm, sửa giá hoặc cập nhật mô tả gói sản phẩm — tự động hiển thị trên Landing Page &amp; Form đặt lịch OneTouch.
                      </p>
                    </div>
                    {editingServiceId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingServiceId(null);
                          setSrvForm({
                            name: '',
                            defaultPrice: '500000',
                            priceUnit: 'gói',
                            durationMinutes: '60',
                            description: '',
                            imageUrl: '',
                          });
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 px-3 text-xs text-slate-300 hover:bg-white/10"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                        <span>Huỷ sửa</span>
                      </button>
                    )}
                  </div>

                  <form
                    onSubmit={handleSaveService}
                    className="rounded-2xl border border-white/10 bg-black/35 p-4 space-y-3"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#f5d78e]">
                      {editingServiceId ? 'Đang chỉnh sửa sản phẩm / gói dịch vụ' : 'Thêm sản phẩm / gói dịch vụ mới'}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={srvForm.name}
                        onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })}
                        placeholder="Tên sản phẩm / Gói dịch vụ *"
                        className={INPUT_CLS}
                      />
                      <input
                        type="text"
                        value={srvForm.imageUrl}
                        onChange={(e) => setSrvForm({ ...srvForm, imageUrl: e.target.value })}
                        placeholder="Ảnh sản phẩm (URL — có thể bỏ trống)"
                        className={INPUT_CLS}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="number"
                        min="0"
                        value={srvForm.defaultPrice}
                        onChange={(e) => setSrvForm({ ...srvForm, defaultPrice: e.target.value })}
                        placeholder="Giá gói (VNĐ, 0 = Miễn phí)"
                        className={`${INPUT_CLS} tabular-nums`}
                      />
                      <input
                        type="text"
                        value={srvForm.priceUnit}
                        onChange={(e) => setSrvForm({ ...srvForm, priceUnit: e.target.value })}
                        placeholder="Đơn vị (gói, lần, buổi...)"
                        className={INPUT_CLS}
                      />
                      <input
                        type="number"
                        min="15"
                        value={srvForm.durationMinutes}
                        onChange={(e) => setSrvForm({ ...srvForm, durationMinutes: e.target.value })}
                        placeholder="Thời lượng (phút)"
                        className={`${INPUT_CLS} tabular-nums`}
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={srvForm.description}
                      onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })}
                      placeholder="Mô tả chi tiết sản phẩm, quyền lợi hoặc quy trình của gói..."
                      className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white text-slate-950 px-5 py-2 text-xs font-bold hover:bg-slate-200 transition-colors"
                    >
                      {editingServiceId ? <Save className="size-3.5" /> : <Plus className="size-4" />}
                      <span>{editingServiceId ? 'Lưu cập nhật gói' : 'Thêm gói sản phẩm'}</span>
                    </button>
                  </form>

                  <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
                    {workspace.services.map((s) => (
                      <div
                        key={s.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3.5"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          {s.imageUrl && (
                            <img
                              src={s.imageUrl}
                              alt={s.name}
                              className="size-12 rounded-xl object-cover border border-white/10 shrink-0"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-white truncate">{s.name}</p>
                            {s.description && (
                              <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{s.description}</p>
                            )}
                            <p className="text-xs font-bold text-teal-300 tabular-nums mt-1">
                              {formatVnd(s.defaultPrice)}
                              {s.priceUnit ? ` / ${s.priceUnit}` : ''}
                              {s.durationMinutes ? ` · ${s.durationMinutes} phút` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditService(s)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 px-2.5 text-xs font-medium text-white"
                          >
                            <Edit3 className="size-3.5" aria-hidden="true" />
                            <span>Sửa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(s)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-2.5 text-xs font-medium text-rose-300"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            <span>Xóa</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right 4 cols: Locations Management */}
                <div className="lg:col-span-4 glass-panel rounded-3xl p-6 space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <MapPin className="size-4 text-teal-300" aria-hidden="true" />
                    <span>Chi nhánh hoạt động ({workspace.locations.length})</span>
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
                    className="space-y-3 pb-4 border-b border-white/10"
                  >
                    <input
                      type="text"
                      required
                      value={locForm.name}
                      onChange={(e) => setLocForm({ ...locForm, name: e.target.value })}
                      placeholder="Tên chi nhánh (VD: Cơ sở Quận 3)"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      required
                      value={locForm.address}
                      onChange={(e) => setLocForm({ ...locForm, address: e.target.value })}
                      placeholder="Địa chỉ chi tiết"
                      className={INPUT_CLS}
                    />
                    <input
                      type="text"
                      value={locForm.openingHours}
                      onChange={(e) => setLocForm({ ...locForm, openingHours: e.target.value })}
                      placeholder="Giờ mở cửa (VD: 09:00 – 21:00)"
                      className={INPUT_CLS}
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white text-slate-950 px-4 py-2 text-xs font-bold hover:bg-slate-200"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      <span>Thêm chi nhánh</span>
                    </button>
                  </form>

                  <ul className="space-y-2">
                    {workspace.locations.map((l) => (
                      <li
                        key={l.id}
                        className="rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm"
                      >
                        <p className="font-medium text-slate-100">{l.name}</p>
                        <p className="text-xs text-slate-400">{l.address}</p>
                        {l.openingHours && (
                          <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">{l.openingHours}</p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* TAB 4: BOOKINGS */}
            {activeTab === 'bookings' && (
              <div className="glass-panel rounded-3xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                  <h2 className="text-base font-bold text-white">
                    Danh sách lịch hẹn của {workspace.business.name}
                  </h2>
                  <span className="text-xs text-slate-400">
                    Bấm Hoàn thành dịch vụ để tự động tính hoa hồng CTV
                  </span>
                </div>

                {workspace.bookings.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-400">
                    Chưa có lịch hẹn nào cho cơ sở này trên OneTouch.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-black/40 text-xs font-medium text-slate-400 border-b border-white/10">
                        <tr>
                          <th className="px-5 py-3">Mã hẹn</th>
                          <th className="px-5 py-3">Khách hàng</th>
                          <th className="px-5 py-3">Gói dịch vụ &amp; Giờ hẹn</th>
                          <th className="px-5 py-3">Mã CTV</th>
                          <th className="px-5 py-3">Doanh thu thực tế</th>
                          <th className="px-5 py-3">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {workspace.bookings.map((bk) => (
                          <tr key={bk.id}>
                            <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-100 tabular-nums whitespace-nowrap">
                              {bk.bookingCode}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <p className="font-medium text-white">{bk.customerName}</p>
                              <p className="text-xs text-slate-400 tabular-nums">{bk.customerPhone}</p>
                            </td>
                            <td className="px-5 py-3.5">
                              <p className="font-medium text-slate-100">{bk.serviceName}</p>
                              <p className="text-xs text-slate-400 tabular-nums">
                                {bk.appointmentTime} · {bk.appointmentDate}
                              </p>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs text-slate-300 whitespace-nowrap">
                              {bk.referralCode ? `#${bk.referralCode}` : '—'}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              {bk.status === 'completed' ? (
                                <span className="font-semibold text-white tabular-nums">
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
                                  className="w-32 h-9 rounded-lg border border-white/15 bg-black/45 px-2.5 text-xs font-mono tabular-nums text-white outline-none focus:border-[#FF5722]"
                                />
                              )}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              {bk.status === 'completed' ? (
                                <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300">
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
                                      className="h-8 rounded-lg border border-white/15 bg-black/40 px-3 text-xs font-medium text-slate-200 hover:bg-white/10"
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
                                    className="h-8 rounded-lg bg-white text-slate-950 px-3 text-xs font-semibold hover:bg-slate-200"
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

            {/* TAB 5: TEAM, CUSTOMERS & COMMISSION */}
            {activeTab === 'team' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Commission Rules */}
                <div className="glass-panel rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Percent className="size-4 text-teal-300" aria-hidden="true" />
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
                      className={INPUT_CLS}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRuleForm({ ...ruleForm, commissionType: 'percentage' })}
                        className={`h-9 rounded-xl border text-xs font-medium ${
                          ruleForm.commissionType === 'percentage'
                            ? 'border-[#FF5722] bg-white text-slate-950 font-semibold'
                            : 'border-white/15 bg-black/40 text-slate-300'
                        }`}
                      >
                        Theo % doanh thu
                      </button>
                      <button
                        type="button"
                        onClick={() => setRuleForm({ ...ruleForm, commissionType: 'fixed' })}
                        className={`h-9 rounded-xl border text-xs font-medium ${
                          ruleForm.commissionType === 'fixed'
                            ? 'border-[#FF5722] bg-white text-slate-950 font-semibold'
                            : 'border-white/15 bg-black/40 text-slate-300'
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
                      className={`${INPUT_CLS} tabular-nums`}
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-9 w-full items-center justify-center rounded-full bg-white text-slate-950 px-4 py-2 text-xs font-bold hover:bg-slate-200"
                    >
                      Lưu cấu hình hoa hồng
                    </button>
                  </form>

                  <div className="pt-3 border-t border-white/10 space-y-2 text-xs">
                    {workspace.commissionRules
                      .filter((r) => r.isActive)
                      .map((r) => (
                        <div key={r.id} className="flex items-center justify-between text-slate-300">
                          <span>{r.name}</span>
                          <span className="font-bold text-white tabular-nums">
                            {r.commissionType === 'percentage'
                              ? `${r.commissionValue}%`
                              : formatVnd(r.commissionValue)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Employees */}
                <div className="glass-panel rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Users className="size-4 text-teal-300" aria-hidden="true" />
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
                    className="space-y-2.5 pb-3 border-b border-white/10"
                  >
                    <input
                      type="text"
                      required
                      value={memForm.fullName}
                      onChange={(e) => setMemForm({ ...memForm, fullName: e.target.value })}
                      placeholder="Họ tên nhân viên / quản lý"
                      className={INPUT_CLS}
                    />
                    <input
                      type="email"
                      value={memForm.email}
                      onChange={(e) => setMemForm({ ...memForm, email: e.target.value })}
                      placeholder="Email công việc"
                      className={INPUT_CLS}
                    />
                    <button
                      type="submit"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white text-slate-950 px-4 py-2 text-xs font-bold hover:bg-slate-200"
                    >
                      Thêm nhân sự
                    </button>
                  </form>

                  <ul className="space-y-2 text-sm">
                    {workspace.members.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3 py-2"
                      >
                        <span className="font-medium text-slate-100 truncate">{m.fullName}</span>
                        <span className="text-xs text-slate-400">{m.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tenant-Isolated Customers & Collaborators */}
                <div className="glass-panel rounded-2xl p-6 space-y-4">
                  <h3 className="text-base font-bold text-white">
                    Khách hàng riêng của cơ sở ({workspace.customers.length})
                  </h3>
                  {workspace.customers.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      Dữ liệu khách hàng được cô lập nghiêm ngặt theo từng cơ sở. Hiện chưa có khách đặt lịch trực tiếp trên OneTouch cho đơn vị này.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-sm">
                      {workspace.customers.map((c) => (
                        <li
                          key={c.phone}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3 py-2"
                        >
                          <div>
                            <p className="font-medium text-slate-100">{c.name}</p>
                            <p className="text-xs text-slate-400 tabular-nums">{c.phone}</p>
                          </div>
                          <span className="text-xs font-semibold text-slate-100 tabular-nums">
                            {formatVnd(c.totalSpent)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="pt-3 border-t border-white/10">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      CTV đang hợp tác ({workspace.collaborators.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {workspace.collaborators.map((cl) => (
                        <span
                          key={cl.id}
                          className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-mono font-medium text-slate-200"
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
