import React, { useState, useEffect } from 'react';
import {
  Shield,
  Plus,
  Layers,
  Package,
  FileText,
  Activity,
  ExternalLink,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  Sparkles,
  MessageCircle,
  Send,
  Phone,
} from 'lucide-react';
import { useOneHub, DEMO_WORKSPACE_ACCOUNTS } from '../../context/OneHubContext.jsx';
import {
  getPlatformAdminOverview,
  createServiceCategory,
  createAdminServicePackage,
  deleteAdminServicePackage,
  saveBlogPost,
  deleteBlogPost,
  replySupportThread,
  markSupportThreadRead,
  resolveSupportThread,
} from '../../services/onehubService.js';
import { CategoryIcon } from './shared/CategoryGrid.jsx';
import { formatVnd } from './shared/BusinessCard.jsx';
import SeoBlogEditor from './admin/SeoBlogEditor.jsx';

const ICON_OPTIONS = [
  { value: 'Layers', label: 'Đa lĩnh vực (Layers)' },
  { value: 'Stethoscope', label: 'Y tế / Nha khoa (Stethoscope)' },
  { value: 'Activity', label: 'Sức khỏe / Fitness (Activity)' },
  { value: 'Mic', label: 'Studio / Sáng tạo (Mic)' },
  { value: 'Music', label: 'Âm nhạc / Sự kiện (Music)' },
  { value: 'Briefcase', label: 'Kinh doanh / Đào tạo (Briefcase)' },
];

export default function AdminDashboard({ onNavigate }) {
  const { user, switchDemoAccount, refreshEcosystem, version } = useOneHub();
  const [overview, setOverview] = useState(null);
  const [activeTab, setActiveTab] = useState('categories'); // 'categories' | 'services' | 'blog' | 'audit'
  const [notice, setNotice] = useState({ type: 'success', text: '' });

  // Form 1: Thêm Ngành mới
  const [catForm, setCatForm] = useState({
    name: '',
    nameVi: '',
    slug: '',
    iconName: 'Layers',
    coverImageUrl: '',
    shortDescription: '',
  });

  // Form 2: Thêm Gói dịch vụ mới
  const [srvForm, setSrvForm] = useState({
    categoryId: 'cat-dental-care',
    businessId: '',
    name: '',
    defaultPrice: '0',
    priceUnit: 'lượt',
    durationMinutes: '60',
    imageUrl: '',
    description: '',
    isFeatured: true,
  });
  const [srvFilterCat, setSrvFilterCat] = useState('all');

  // Form 3: Blog SEO Editor editing target
  const [editingPost, setEditingPost] = useState(null);

  // Tab Live Support state
  const [selectedThreadId, setSelectedThreadId] = useState('');
  const [supportReply, setSupportReply] = useState('');

  const isAdmin = user && ['super_admin', 'platform_admin'].includes(user.role);

  useEffect(() => {
    if (!isAdmin) return undefined;
    const load = () => {
      getPlatformAdminOverview(user).then(setOverview).catch(() => setOverview(null));
    };
    load();
    const onStorage = (e) => {
      if (!e.key || e.key.includes('ecosystem_state')) load();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [isAdmin, user, version]);

  const showNotice = (text, type = 'success') => {
    setNotice({ text, type });
    setTimeout(() => setNotice({ type: 'success', text: '' }), 4200);
  };

  if (!isAdmin) {
    const adminAcc = DEMO_WORKSPACE_ACCOUNTS.find((a) => a.role === 'platform_admin');
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="size-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mx-auto">
          <Shield className="size-7 text-[#FF5722]" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-white">Khu vực Quản trị viên Nền tảng Toàn Mỹ Group</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Chỉ vai trò <strong>Super Admin</strong> hoặc <strong>Platform Admin</strong> mới được phép thêm ngành hàng mới, cấu hình gói dịch vụ và soạn thảo Blog chuẩn SEO.
        </p>
        {adminAcc && (
          <button
            type="button"
            onClick={() => switchDemoAccount(adminAcc)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white text-slate-950 px-6 py-2.5 text-sm font-bold hover:bg-slate-200 transition-colors shadow-xl"
          >
            <Sparkles className="size-4 text-[#FF5722]" aria-hidden="true" />
            <span>Đăng nhập nhanh vai trò Platform Admin</span>
          </button>
        )}
      </div>
    );
  }

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      const created = await createServiceCategory(user, catForm);
      setCatForm({
        name: '',
        nameVi: '',
        slug: '',
        iconName: 'Layers',
        coverImageUrl: '',
        shortDescription: '',
      });
      refreshEcosystem();
      showNotice(`Đã kích hoạt ngành mới "${created.name}" — có thể mở chuyên trang ngay!`);
    } catch (err) {
      showNotice(err.message, 'error');
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    try {
      const created = await createAdminServicePackage(user, {
        ...srvForm,
        defaultPrice: Number(srvForm.defaultPrice || 0),
        durationMinutes: Number(srvForm.durationMinutes || 60),
      });
      setSrvForm((prev) => ({
        ...prev,
        name: '',
        defaultPrice: '0',
        description: '',
        imageUrl: '',
      }));
      refreshEcosystem();
      showNotice(`Đã thêm gói dịch vụ "${created.name}" thành công!`);
    } catch (err) {
      showNotice(err.message, 'error');
    }
  };

  const handleDeleteService = async (serviceId) => {
    try {
      await deleteAdminServicePackage(user, serviceId);
      refreshEcosystem();
      showNotice('Đã xóa gói dịch vụ khỏi hệ thống.');
    } catch (err) {
      showNotice(err.message, 'error');
    }
  };

  const handleSaveBlog = async (payload) => {
    try {
      const saved = await saveBlogPost(user, payload);
      setEditingPost(null);
      refreshEcosystem();
      showNotice(
        saved.status === 'published'
          ? `Đã xuất bản bài viết "${saved.title}" lên trang Blog!`
          : `Đã lưu bản nháp "${saved.title}".`
      );
    } catch (err) {
      showNotice(err.message, 'error');
    }
  };

  const handleDeleteBlog = async (postId) => {
    try {
      await deleteBlogPost(user, postId);
      if (editingPost?.id === postId) setEditingPost(null);
      refreshEcosystem();
      showNotice('Đã xóa bài viết Blog.');
    } catch (err) {
      showNotice(err.message, 'error');
    }
  };

  const supportThreads = overview?.supportThreads || [];
  const activeSupportThread =
    supportThreads.find((t) => t.id === selectedThreadId) || supportThreads[0] || null;
  const unreadSupportCount = supportThreads.filter((t) => t.unreadForAdmin).length;

  const handleSelectThread = (thread) => {
    setSelectedThreadId(thread.id);
    if (thread.unreadForAdmin) {
      markSupportThreadRead({ threadId: thread.id, viewer: 'admin' });
      refreshEcosystem();
    }
  };

  const handleSendSupportReply = async (e) => {
    e.preventDefault();
    if (!activeSupportThread || !supportReply.trim()) return;
    try {
      await replySupportThread(user, activeSupportThread.id, supportReply);
      setSupportReply('');
      refreshEcosystem();
      showNotice(`Đã gửi phản hồi tới ${activeSupportThread.customerName}!`);
    } catch (err) {
      showNotice(err.message, 'error');
    }
  };

  const handleToggleResolveThread = async (threadId) => {
    try {
      await resolveSupportThread(user, threadId);
      refreshEcosystem();
    } catch (err) {
      showNotice(err.message, 'error');
    }
  };

  const matchingBusinessesForSelectedCat = overview
    ? overview.businesses.filter((b) => (b.categoryIds || []).includes(srvForm.categoryId))
    : [];

  const filteredAdminServices = overview
    ? (overview.services || []).filter((s) =>
        srvFilterCat === 'all' ? true : s.categoryId === srvFilterCat
      )
    : [];

  return (
    <div className="min-h-[82vh] bg-transparent py-8 sm:py-12">
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-10 space-y-7">
        {/* Top Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/30 bg-teal-500/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-300">
              Toàn Mỹ Group Admin Studio
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-white">
              Quản trị Ngành hàng, Gói dịch vụ &amp; Blog chuẩn SEO
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Mọi thay đổi được đồng bộ trực tiếp lên thanh điều hướng, chuyên trang ngành và trang Blog Toàn Mỹ Group.
            </p>
          </div>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('blog')}
              className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              <ExternalLink className="size-3.5 text-teal-300" aria-hidden="true" />
              <span>Xem trang Blog công khai</span>
            </button>
          )}
        </div>

        {/* Notice Toast */}
        {notice.text && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm font-medium flex items-center gap-2 ${
              notice.type === 'error'
                ? 'border-rose-500/40 bg-rose-950/60 text-rose-200'
                : 'border-teal-500/40 bg-teal-950/60 text-teal-200'
            }`}
          >
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>{notice.text}</span>
          </div>
        )}

        {overview && (
          <>
            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Ngành hàng đang bật</span>
                <span className="mt-1 block text-2xl font-bold text-white font-mono tabular-nums">
                  {overview.categories.length}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Tổng Gói dịch vụ</span>
                <span className="mt-1 block text-2xl font-bold text-white font-mono tabular-nums">
                  {overview.services?.length || 0}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Bài viết Blog SEO</span>
                <span className="mt-1 block text-2xl font-bold text-teal-300 font-mono tabular-nums">
                  {overview.blogPosts?.length || 0}
                </span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0F172A]/75 backdrop-blur-xl p-5">
                <span className="text-xs text-slate-400">Lịch hẹn toàn hệ thống</span>
                <span className="mt-1 block text-2xl font-bold text-[#FF5722] font-mono tabular-nums">
                  {overview.bookings.length}
                </span>
              </div>
            </div>

            {/* 4-Tab Navigation Bar */}
            <div
              role="tablist"
              aria-label="Phân khu quản trị Toàn Mỹ Group"
              className="flex items-center gap-1.5 overflow-x-auto scrollbar-clean glass-pill rounded-2xl p-1.5 w-fit max-w-full"
            >
              {[
                { id: 'categories', label: 'Thêm Ngành mới', icon: Layers, count: overview.categories.length },
                { id: 'services', label: 'Gói dịch vụ mới', icon: Package, count: overview.services?.length || 0 },
                { id: 'blog', label: 'Blog (Soạn thảo SEO)', icon: FileText, count: overview.blogPosts?.length || 0 },
                {
                  id: 'support',
                  label: unreadSupportCount > 0 ? `Live Support (${unreadSupportCount} mới)` : 'Live Support',
                  icon: MessageCircle,
                  count: supportThreads.length,
                },
                { id: 'audit', label: 'Nhật ký hệ thống', icon: Activity, count: overview.auditLogs.length },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold whitespace-nowrap outline-none transition-all ${
                      active
                        ? 'bg-white text-slate-950 shadow-sm'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-mono tabular-nums ${
                        active ? 'bg-slate-900/10 text-slate-900' : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ================= TAB 1: THÊM NGÀNH MỚI ================= */}
            {activeTab === 'categories' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <section className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-xl p-6 space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Layers className="size-4 text-[#FF5722]" aria-hidden="true" />
                      <span>Tạo Ngành / Chuyên mục mới</span>
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Ngành mới sẽ tự động hiển thị trên thanh điều hướng Toàn Mỹ Group và có ngay chuyên trang riêng tại `/chuyen-muc/[slug]`.
                    </p>
                  </div>

                  <form onSubmit={handleAddCategory} className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">
                        Tên ngành (Tiếng Anh / Thương hiệu) <span className="text-[#FF5722]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={catForm.name}
                        onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                        placeholder="VD: Wellness & Spa"
                        className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">
                        Tên tiếng Việt <span className="text-[#FF5722]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={catForm.nameVi}
                        onChange={(e) => setCatForm({ ...catForm, nameVi: e.target.value })}
                        placeholder="VD: Chăm sóc da & Thư giãn"
                        className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-300">Slug URL (tùy chọn)</label>
                        <input
                          type="text"
                          value={catForm.slug}
                          onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
                          placeholder="wellness-spa"
                          className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3.5 text-xs font-mono text-teal-300 placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-300">Biểu tượng ngành</label>
                        <select
                          value={catForm.iconName}
                          onChange={(e) => setCatForm({ ...catForm, iconName: e.target.value })}
                          className="w-full h-10 rounded-xl border border-white/15 bg-[#090D14] px-3 text-xs text-white outline-none focus:border-[#FF5722]"
                        >
                          {ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value} className="bg-[#090D14] text-white">
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Ảnh đại diện ngành (URL)</label>
                      <input
                        type="text"
                        value={catForm.coverImageUrl}
                        onChange={(e) => setCatForm({ ...catForm, coverImageUrl: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">
                        Mô tả ngắn <span className="text-[#FF5722]">*</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={catForm.shortDescription}
                        onChange={(e) => setCatForm({ ...catForm, shortDescription: e.target.value })}
                        placeholder="Mô tả giá trị cốt lõi của ngành hàng hiển thị trên Trang chủ Toàn Mỹ Group..."
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-colors"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      <span>Kích hoạt Ngành mới ngay</span>
                    </button>
                  </form>
                </section>

                <section className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-xl p-6 space-y-4">
                  <h2 className="text-base font-bold text-white">
                    Danh sách Ngành đang hoạt động ({overview.categories.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {overview.categories.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl border border-white/10 bg-black/40 p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <div className="size-10 rounded-xl bg-white/10 border border-white/10 text-teal-300 flex items-center justify-center shrink-0">
                            <CategoryIcon iconName={c.iconName} className="size-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white truncate">{c.name}</p>
                            <p className="text-xs text-slate-400 truncate">{c.nameVi}</p>
                            <p className="mt-1 text-[11px] font-mono text-teal-300/80 truncate">
                              /{c.slug === 'dental-care' ? 'nha-khoa' : c.slug}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                          <span className="text-slate-400 tabular-nums">{c.providerCount} cơ sở</span>
                          {onNavigate && (
                            <button
                              type="button"
                              onClick={() => onNavigate('category-vertical', { category: c.slug })}
                              className="inline-flex items-center gap-1 font-semibold text-white hover:text-[#FF5722] transition-colors"
                            >
                              <span>Mở chuyên trang</span>
                              <ExternalLink className="size-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ================= TAB 2: GÓI DỊCH VỤ MỚI ================= */}
            {activeTab === 'services' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <section className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-xl p-6 space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Package className="size-4 text-[#FF5722]" aria-hidden="true" />
                      <span>Tạo Gói dịch vụ mới</span>
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Gói dịch vụ mới tự động xuất hiện trong danh mục đặt lịch và trang Khám phá của ngành tương ứng.
                    </p>
                  </div>

                  <form onSubmit={handleAddService} className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">
                        Chọn Ngành áp dụng <span className="text-[#FF5722]">*</span>
                      </label>
                      <select
                        value={srvForm.categoryId}
                        onChange={(e) =>
                          setSrvForm({ ...srvForm, categoryId: e.target.value, businessId: '' })
                        }
                        className="w-full h-10 rounded-xl border border-white/15 bg-[#090D14] px-3.5 text-sm text-white outline-none focus:border-[#FF5722]"
                      >
                        {overview.categories.map((cat) => (
                          <option key={cat.id} value={cat.id} className="bg-[#090D14] text-white">
                            {cat.name} — {cat.nameVi}
                          </option>
                        ))}
                      </select>
                    </div>

                    {matchingBusinessesForSelectedCat.length > 0 && (
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-300">
                          Cơ sở cung cấp (tùy chọn)
                        </label>
                        <select
                          value={srvForm.businessId}
                          onChange={(e) => setSrvForm({ ...srvForm, businessId: e.target.value })}
                          className="w-full h-10 rounded-xl border border-white/15 bg-[#090D14] px-3.5 text-sm text-white outline-none focus:border-[#FF5722]"
                        >
                          <option value="" className="bg-[#090D14] text-white">
                            Tự động gán cơ sở đại diện của ngành
                          </option>
                          {matchingBusinessesForSelectedCat.map((biz) => (
                            <option key={biz.id} value={biz.id} className="bg-[#090D14] text-white">
                              {biz.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">
                        Tên gói dịch vụ <span className="text-[#FF5722]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={srvForm.name}
                        onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })}
                        placeholder="VD: Gói Khám Tổng Quát & Lấy Cao Răng 0đ"
                        className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-semibold text-slate-300">Giá (VNĐ)</label>
                          <button
                            type="button"
                            onClick={() => setSrvForm({ ...srvForm, defaultPrice: '0' })}
                            className="text-[11px] font-semibold text-teal-300 hover:text-teal-200"
                          >
                            Đặt 0đ
                          </button>
                        </div>
                        <input
                          type="number"
                          min="0"
                          step="10000"
                          value={srvForm.defaultPrice}
                          onChange={(e) => setSrvForm({ ...srvForm, defaultPrice: e.target.value })}
                          className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3 text-sm font-mono text-white outline-none focus:border-[#FF5722]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-300">Đơn vị</label>
                        <input
                          type="text"
                          value={srvForm.priceUnit}
                          onChange={(e) => setSrvForm({ ...srvForm, priceUnit: e.target.value })}
                          placeholder="lượt / gói / giờ"
                          className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3 text-sm text-white outline-none focus:border-[#FF5722]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-slate-300">Thời lượng (phút)</label>
                        <input
                          type="number"
                          min="15"
                          step="15"
                          value={srvForm.durationMinutes}
                          onChange={(e) => setSrvForm({ ...srvForm, durationMinutes: e.target.value })}
                          className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3 text-sm font-mono text-white outline-none focus:border-[#FF5722]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Ảnh minh họa gói (URL)</label>
                      <input
                        type="text"
                        value={srvForm.imageUrl}
                        onChange={(e) => setSrvForm({ ...srvForm, imageUrl: e.target.value })}
                        placeholder="Để trống để dùng ảnh mặc định của ngành"
                        className="w-full h-10 rounded-xl border border-white/15 bg-black/40 px-3.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-300">Mô tả quyền lợi gói</label>
                      <textarea
                        rows={3}
                        value={srvForm.description}
                        onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })}
                        placeholder="Nêu rõ quyền lợi, quy trình và ưu đãi đi kèm..."
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] px-4 py-2.5 text-sm font-bold text-white shadow-lg transition-colors"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      <span>Lưu Gói dịch vụ mới</span>
                    </button>
                  </form>
                </section>

                <section className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-base font-bold text-white">
                      Danh sách Gói dịch vụ ({filteredAdminServices.length})
                    </h2>
                    <select
                      value={srvFilterCat}
                      onChange={(e) => setSrvFilterCat(e.target.value)}
                      className="h-9 rounded-xl border border-white/15 bg-[#090D14] px-3 text-xs text-white outline-none"
                    >
                      <option value="all" className="bg-[#090D14]">Tất cả các ngành</option>
                      {overview.categories.map((cat) => (
                        <option key={cat.id} value={cat.id} className="bg-[#090D14]">
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="max-h-[540px] overflow-y-auto space-y-2.5 pr-1">
                    {filteredAdminServices.map((srv) => {
                      const cat = overview.categories.find((c) => c.id === srv.categoryId);
                      return (
                        <div
                          key={srv.id}
                          className="rounded-xl border border-white/10 bg-black/40 p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-white truncate">
                                {srv.name}
                              </span>
                              {cat && (
                                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-teal-300">
                                  {cat.name}
                                </span>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                              <span className="font-mono font-semibold text-amber-300">
                                {formatVnd(srv.defaultPrice)}
                                {srv.defaultPrice > 0 && srv.priceUnit ? ` / ${srv.priceUnit}` : ''}
                              </span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock className="size-3" aria-hidden="true" />
                                {srv.durationMinutes} phút
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteService(srv.id)}
                            title="Xóa gói dịch vụ"
                            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* ================= TAB 3: BLOG CHUẨN SEO ================= */}
            {activeTab === 'blog' && (
              <div className="space-y-6">
                <SeoBlogEditor
                  key={editingPost?.id || 'new-post'}
                  categories={overview.categories}
                  initialPost={editingPost}
                  onSave={handleSaveBlog}
                  onResetEditing={() => setEditingPost(null)}
                />

                {/* Existing Blog Posts Management List */}
                <section className="rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-base font-bold text-white">
                      Thư viện bài viết Blog ({overview.blogPosts?.length || 0})
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {(overview.blogPosts || []).map((post) => (
                      <article
                        key={post.id}
                        className="rounded-xl border border-white/10 bg-black/40 p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-semibold ${
                                post.status === 'published'
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {post.status === 'published' ? 'Đã xuất bản' : 'Bản nháp'}
                            </span>
                            <span className="font-mono text-slate-400">
                              {post.readingMinutes || 2} phút đọc
                            </span>
                          </div>

                          <h3 className="text-sm font-bold text-white line-clamp-2 leading-snug">
                            {post.title}
                          </h3>
                          <p className="text-xs text-slate-400 line-clamp-2">{post.excerpt}</p>
                          {post.focusKeyword && (
                            <p className="text-[11px] font-mono text-teal-300 truncate">
                              KW: {post.focusKeyword}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPost(post);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 text-xs font-semibold text-white transition-colors"
                            >
                              <Edit3 className="size-3.5" aria-hidden="true" />
                              <span>Sửa</span>
                            </button>
                            {onNavigate && (
                              <button
                                type="button"
                                onClick={() => onNavigate('blog-post', { slug: post.slug })}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 px-2.5 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors"
                              >
                                <ExternalLink className="size-3.5" aria-hidden="true" />
                                <span>Xem</span>
                              </button>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteBlog(post.id)}
                            title="Xóa bài viết"
                            className="inline-flex size-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ================= TAB LIVE SUPPORT KHÁCH HÀNG ================= */}
            {activeTab === 'support' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Danh sách phiên chat */}
                <section className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-xl p-4 space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <MessageCircle className="size-4 text-[#FF5722]" aria-hidden="true" />
                      <span>Hội thoại khách hàng ({supportThreads.length})</span>
                    </h2>
                    {unreadSupportCount > 0 && (
                      <span className="rounded-full bg-[#FF5722]/20 border border-[#FF5722]/40 px-2 py-0.5 text-[11px] font-bold text-[#FF7849]">
                        {unreadSupportCount} chưa đọc
                      </span>
                    )}
                  </div>

                  {supportThreads.length === 0 ? (
                    <p className="py-8 text-center text-xs text-slate-400">
                      Chưa có phiên trò chuyện Live Support nào từ khách hàng.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-[520px] overflow-y-auto scrollbar-clean">
                      {supportThreads.map((th) => {
                        const isSelected = activeSupportThread?.id === th.id;
                        const lastMsg = th.messages?.[th.messages.length - 1];
                        return (
                          <button
                            key={th.id}
                            type="button"
                            onClick={() => handleSelectThread(th)}
                            className={`w-full rounded-xl border p-3.5 text-left transition-colors outline-none ${
                              isSelected
                                ? 'border-[#FF5722] bg-white/10'
                                : 'border-white/10 bg-black/30 hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-white truncate flex items-center gap-1.5">
                                {th.unreadForAdmin && (
                                  <span className="size-2 rounded-full bg-[#FF5722] shrink-0" />
                                )}
                                <span className="truncate">{th.customerName}</span>
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold shrink-0 ${
                                  th.status === 'resolved'
                                    ? 'bg-white/10 text-slate-400'
                                    : 'bg-emerald-500/20 text-emerald-300'
                                }`}
                              >
                                {th.status === 'resolved' ? 'Đã xử lý' : 'Đang mở'}
                              </span>
                            </div>

                            {th.customerPhone && (
                              <p className="mt-1 text-[11px] font-mono text-teal-300 tabular-nums">
                                SĐT: {th.customerPhone}
                              </p>
                            )}
                            <p className="mt-1 text-xs text-slate-400 line-clamp-1">
                              {lastMsg?.text || 'Bắt đầu hội thoại'}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-500">
                              Nguồn: {th.routeContext || 'Trang chủ'}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Khung chat phản hồi trực tiếp */}
                <section className="lg:col-span-8 rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-xl overflow-hidden flex flex-col min-h-[480px]">
                  {!activeSupportThread ? (
                    <div className="flex-1 flex items-center justify-center p-10 text-sm text-slate-400">
                      Chọn một cuộc hội thoại bên trái để xem nội dung và phản hồi trực tiếp.
                    </div>
                  ) : (
                    <>
                      <div className="px-5 py-4 border-b border-white/10 bg-black/30 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-bold text-white">
                            {activeSupportThread.customerName}
                          </h3>
                          <p className="text-xs text-slate-400">
                            Trang đang xem: {activeSupportThread.routeContext || 'Trang chủ'} ·{' '}
                            {activeSupportThread.customerPhone
                              ? `SĐT: ${activeSupportThread.customerPhone}`
                              : 'Chưa để lại SĐT'}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {activeSupportThread.customerPhone && (
                            <a
                              href={`tel:${activeSupportThread.customerPhone}`}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-teal-500/35 bg-teal-500/15 hover:bg-teal-500/25 px-3 text-xs font-semibold text-teal-200 transition-colors tabular-nums"
                            >
                              <Phone className="size-3.5" aria-hidden="true" />
                              <span>Gọi ngay</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleResolveThread(activeSupportThread.id)}
                            className="inline-flex h-8 items-center rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 px-3 text-xs font-medium text-slate-200 transition-colors"
                          >
                            {activeSupportThread.status === 'resolved'
                              ? 'Mở lại phiên'
                              : 'Đánh dấu đã xử lý'}
                          </button>
                        </div>
                      </div>

                      <div className="flex-1 p-5 space-y-3 max-h-[380px] overflow-y-auto scrollbar-clean">
                        {(activeSupportThread.messages || []).map((m) => {
                          const isCustomer = m.sender === 'customer';
                          return (
                            <div
                              key={m.id}
                              className={`flex flex-col ${isCustomer ? 'items-start' : 'items-end'}`}
                            >
                              <span className="mb-1 text-[11px] text-slate-400">
                                {m.senderName} ·{' '}
                                {m.createdAt
                                  ? new Date(m.createdAt).toLocaleTimeString('vi-VN', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })
                                  : ''}
                              </span>
                              <div
                                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                                  isCustomer
                                    ? 'bg-white/10 border border-white/15 text-white rounded-bl-sm'
                                    : 'bg-[#FF5722] text-white rounded-br-sm'
                                }`}
                              >
                                {m.text}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <form
                        onSubmit={handleSendSupportReply}
                        className="p-4 border-t border-white/10 bg-black/30 flex items-center gap-2.5"
                      >
                        <input
                          type="text"
                          value={supportReply}
                          onChange={(e) => setSupportReply(e.target.value)}
                          placeholder="Nhập tin nhắn phản hồi trực tiếp tới khách hàng..."
                          className="flex-1 h-10 rounded-xl border border-white/15 bg-[#090D14] px-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                        />
                        <button
                          type="submit"
                          disabled={!supportReply.trim()}
                          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] disabled:opacity-40 px-4 text-xs sm:text-sm font-bold text-white transition-colors"
                        >
                          <Send className="size-4" aria-hidden="true" />
                          <span>Gửi trả lời</span>
                        </button>
                      </form>
                    </>
                  )}
                </section>
              </div>
            )}

            {/* ================= TAB 4: NHẬT KÝ HỆ THỐNG ================= */}
            {activeTab === 'audit' && (
              <section className="rounded-2xl border border-white/10 bg-[#0F172A]/80 backdrop-blur-xl p-6 space-y-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Activity className="size-4 text-teal-300" aria-hidden="true" />
                  <span>Nhật ký Kiểm toán &amp; Hoạt động Quản trị (Audit Logs)</span>
                </h2>

                <div className="max-h-[520px] overflow-y-auto divide-y divide-white/10">
                  {overview.auditLogs.length === 0 ? (
                    <p className="py-6 text-sm text-slate-400">Chưa có bản ghi kiểm toán nào.</p>
                  ) : (
                    overview.auditLogs.map((log, idx) => (
                      <div key={log.id || idx} className="py-3 flex items-start justify-between gap-4 text-xs">
                        <div className="min-w-0">
                          <span className="font-mono font-semibold text-white">{log.action}</span>{' '}
                          <span className="text-slate-400">trên `{log.entity}`</span>
                          <p className="mt-0.5 text-slate-400 truncate font-mono">
                            Actor: {log.actor || 'system'}
                          </p>
                        </div>
                        <span className="text-slate-400 tabular-nums shrink-0">
                          {log.created_at ? new Date(log.created_at).toLocaleString('vi-VN') : ''}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
