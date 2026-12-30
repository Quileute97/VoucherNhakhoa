import React, { useState, useEffect, useMemo } from 'react';
import {
  User,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Calendar,
  ShieldCheck,
  Sparkles,
  Building2,
  ArrowLeft,
  ArrowRight,
  Edit3,
  Copy,
  Check,
  KeyRound,
  LogOut,
  Loader2,
} from 'lucide-react';
import {
  useOneHub,
  DEMO_WORKSPACE_ACCOUNTS,
  POST_AUTH_REDIRECT_KEY,
} from '../../context/OneHubContext.jsx';
import { getCustomerBookings } from '../../services/onehubService.js';
import { ROLE_LABELS } from '../../data/onehubSeed.js';
import { formatVnd } from './shared/BusinessCard.jsx';
import OneHubLogo from './shared/OneHubLogo.jsx';

function GoogleMark({ className = 'size-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.275c0-.85-.075-1.675-.215-2.475H12v4.69h6.45c-.28 1.5-1.125 2.775-2.395 3.63v3.015h3.875c2.265-2.085 3.56-5.16 3.56-8.86Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.955-1.075 7.94-2.91l-3.875-3.015c-1.075.72-2.45 1.15-4.065 1.15-3.125 0-5.77-2.11-6.715-4.945H1.28v3.11A11.996 11.996 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.285 14.28A7.21 7.21 0 0 1 4.91 12c0-.795.135-1.565.375-2.28V6.61H1.28A11.996 11.996 0 0 0 0 12c0 1.935.465 3.765 1.28 5.39l4.005-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.775c1.76 0 3.34.605 4.585 1.795l3.435-3.435C17.95 1.19 15.235 0 12 0A11.996 11.996 0 0 0 1.28 6.61l4.005 3.11C6.23 6.885 8.875 4.775 12 4.775Z"
      />
    </svg>
  );
}

const ACCOUNT_ROLE_OPTIONS = [
  {
    id: 'customer',
    label: 'Khách hàng',
    desc: 'Đặt lịch & tích ưu đãi',
    icon: User,
  },
  {
    id: 'collaborator',
    label: 'Cộng tác viên',
    desc: 'Nhận mã QR & hoa hồng',
    icon: Sparkles,
  },
  {
    id: 'business_owner',
    label: 'Thương hiệu (Brand)',
    desc: 'Tạo Landing Page & dịch vụ',
    icon: Building2,
  },
];

function evaluatePasswordStrength(pw = '') {
  if (!pw) return { score: 0, label: '', color: 'bg-white/10' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 9) score += 1;
  if (/[A-Z]/.test(pw) || /\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw) && pw.length >= 8) score += 1;

  const map = [
    { label: 'Quá ngắn', color: 'bg-rose-500', text: 'text-rose-400' },
    { label: 'Cơ bản', color: 'bg-amber-400', text: 'text-amber-300' },
    { label: 'Khá mạnh', color: 'bg-teal-400', text: 'text-teal-300' },
    { label: 'Mạnh', color: 'bg-emerald-400', text: 'text-emerald-300' },
    { label: 'Rất mạnh', color: 'bg-emerald-400', text: 'text-emerald-300' },
  ];
  return { score: Math.max(1, score), ...map[score] };
}

export default function AccountPage({ onNavigate }) {
  const {
    user,
    categories,
    loginWithCredentials,
    loginWithGoogle,
    registerUnifiedAccount,
    requestPasswordReset,
    updateNewPassword,
    updateUserProfile,
    updateDataSharingConsent,
    authRecoveryMode,
    setAuthRecoveryMode,
    oauthError,
    setOauthError,
    switchDemoAccount,
    logout,
    version,
  } = useOneHub();

  const initialQuery = useMemo(() => {
    if (typeof window === 'undefined') return { mode: 'login', role: 'customer' };
    const params = new URLSearchParams(window.location.search);
    const pathname = window.location.pathname || '';
    const qMode = params.get('mode') || (pathname.includes('/register') ? 'register' : 'login');
    const qRole = params.get('role') || 'customer';
    return {
      mode: ['login', 'register', 'forgot'].includes(qMode) ? qMode : 'login',
      role: ['customer', 'collaborator', 'business_owner'].includes(qRole) ? qRole : 'customer',
    };
  }, []);

  const [mode, setMode] = useState(initialQuery.mode); // 'login' | 'register' | 'forgot'
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: initialQuery.role,
    businessName: '',
    businessAddress: '',
    businessCategoryIds: ['cat-dental-care'],
    agreeTerms: false,
    dataSharingOptIn: false,
    rememberMe: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Recovery password form
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Signed-in profile inline edit
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '' });
  const [copiedRef, setCopiedRef] = useState(false);

  const myBookings = user ? getCustomerBookings(user) : [];
  const pwStrength = useMemo(() => evaluatePasswordStrength(form.password), [form.password]);

  useEffect(() => {
    if (oauthError) {
      setFeedback({ type: 'error', text: oauthError });
    }
  }, [oauthError]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
      });

      // Tự động điều hướng Doanh nghiệp vừa đăng ký bằng Google OAuth vào thẳng Dashboard tạo Landing Page
      if (typeof window !== 'undefined' && user.role === 'business_owner') {
        const pendingRedirect = sessionStorage.getItem(POST_AUTH_REDIRECT_KEY);
        if (pendingRedirect === 'partner-portal') {
          sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
          onNavigate('partner-portal');
        }
      }
    }
  }, [user, onNavigate]);

  const toggleBusinessCategory = (catId) => {
    setForm((prev) => {
      const exists = prev.businessCategoryIds.includes(catId);
      const next = exists
        ? prev.businessCategoryIds.filter((id) => id !== catId)
        : [...prev.businessCategoryIds, catId];
      return { ...prev, businessCategoryIds: next.length ? next : prev.businessCategoryIds };
    });
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback({ type: '', text: '' });
    if (oauthError) setOauthError('');
  };

  const handleGoogleSignIn = async () => {
    setFeedback({ type: '', text: '' });
    if (mode === 'register' && !form.agreeTerms) {
      setFeedback({
        type: 'error',
        text: 'Vui lòng đánh dấu đồng ý Điều khoản dịch vụ & Chính sách bảo vệ dữ liệu cá nhân trước khi đăng ký.',
      });
      return;
    }
    setGoogleLoading(true);
    const res = await loginWithGoogle({
      preferredRole: mode === 'register' ? form.role : 'customer',
      dataSharingOptIn: mode === 'register' ? form.dataSharingOptIn : false,
    });
    if (!res.success) {
      setGoogleLoading(false);
      setFeedback({ type: 'error', text: res.error });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    if (mode === 'forgot') {
      setSubmitting(true);
      const res = await requestPasswordReset(form.email);
      setSubmitting(false);
      if (res.success) {
        setFeedback({ type: 'success', text: res.message });
      } else {
        setFeedback({ type: 'error', text: res.error });
      }
      return;
    }

    if (mode === 'login') {
      setSubmitting(true);
      const res = await loginWithCredentials({
        email: form.email,
        password: form.password,
      });
      setSubmitting(false);
      if (!res.success) {
        setFeedback({ type: 'error', text: res.error });
      }
      return;
    }

    // Register validation
    if (form.password !== form.confirmPassword) {
      setFeedback({
        type: 'error',
        text: 'Mật khẩu xác nhận chưa trùng khớp. Vui lòng nhập lại.',
      });
      return;
    }

    if (!form.agreeTerms) {
      setFeedback({
        type: 'error',
        text: 'Vui lòng đồng ý với Điều khoản dịch vụ & Chính sách bảo mật.',
      });
      return;
    }

    if (form.role === 'business_owner' && !form.businessName.trim()) {
      setFeedback({
        type: 'error',
        text: 'Vui lòng nhập Tên Thương hiệu (Brand) để khởi tạo Landing Page trên OneTouch.',
      });
      return;
    }

    setSubmitting(true);
    const res = await registerUnifiedAccount({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      password: form.password,
      role: form.role,
      dataSharingOptIn: form.dataSharingOptIn,
      businessProfile:
        form.role === 'business_owner'
          ? {
              name: form.businessName,
              address: form.businessAddress,
              categoryIds: form.businessCategoryIds,
              phone: form.phone,
            }
          : null,
    });
    setSubmitting(false);

    if (!res.success) {
      setFeedback({ type: 'error', text: res.error });
    } else if (form.role === 'business_owner') {
      // Đưa thẳng Doanh nghiệp vào Dashboard để hoàn thiện & xuất bản Landing Page
      onNavigate('partner-portal');
    } else if (res.emailConfirmationSent) {
      setFeedback({
        type: 'success',
        text: 'Tài khoản của bạn đã được khởi tạo! Hệ thống cũng đã gửi email xác thực bảo mật tới hộp thư của bạn.',
      });
    }
  };

  const handleRecoverySubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    if (newPassword !== confirmNewPassword) {
      setFeedback({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' });
      return;
    }
    setSubmitting(true);
    const res = await updateNewPassword(newPassword);
    setSubmitting(false);
    if (res.success) {
      setNewPassword('');
      setConfirmNewPassword('');
      setFeedback({ type: 'success', text: res.message });
    } else {
      setFeedback({ type: 'error', text: res.error });
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSubmitting(true);
    const res = await updateUserProfile(profileForm);
    setSubmitting(false);
    if (res.success) {
      setEditingProfile(false);
      setFeedback({ type: 'success', text: 'Đã lưu thông tin hồ sơ cá nhân thành công!' });
    } else {
      setFeedback({ type: 'error', text: res.error });
    }
  };

  const handleCopyRefCode = () => {
    if (!user?.referralCode || !navigator.clipboard) return;
    navigator.clipboard.writeText(user.referralCode);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <div className="min-h-[84vh] bg-transparent py-10 sm:py-14" data-version={version}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* ==================== PASSWORD RECOVERY MODAL/CARD ==================== */}
        {authRecoveryMode ? (
          <section className="max-w-md mx-auto glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-[#FF5722]/20 border border-[#FF5722]/40 flex items-center justify-center text-[#FF7849]">
                <KeyRound className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Đặt lại mật khẩu mới</h1>
                <p className="text-xs text-slate-400">
                  Nhập mật khẩu mới cho tài khoản Toàn Mỹ Group của bạn.
                </p>
              </div>
            </div>

            {feedback.text && (
              <div
                className={`rounded-xl border p-3.5 text-xs flex items-start gap-2 ${
                  feedback.type === 'success'
                    ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200'
                    : 'border-rose-500/40 bg-rose-950/60 text-rose-200'
                }`}
              >
                <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleRecoverySubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-200">Mật khẩu mới</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
                  className="w-full h-11 rounded-xl border border-white/15 bg-black/45 px-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-200">
                  Xác nhận mật khẩu mới
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu mới"
                  className="w-full h-11 rounded-xl border border-white/15 bg-black/45 px-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                />
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 min-h-11 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] text-sm font-bold text-white transition-colors"
                >
                  {submitting ? 'Đang lưu...' : 'Lưu mật khẩu mới'}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthRecoveryMode(false)}
                  className="min-h-11 rounded-xl border border-white/15 px-4 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  Huỷ
                </button>
              </div>
            </form>
          </section>
        ) : user ? (
          /* ==================== LOGGED-IN UNIFIED ACCOUNT HUB ==================== */
          <div className="max-w-4xl mx-auto space-y-6">
            {feedback.text && (
              <div
                className={`rounded-2xl border px-4 py-3 text-xs sm:text-sm flex items-center gap-2.5 ${
                  feedback.type === 'error'
                    ? 'border-rose-500/40 bg-rose-950/60 text-rose-200'
                    : 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200'
                }`}
              >
                <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Profile Card */}
            <section className="rounded-3xl border border-white/15 bg-[#0F172A]/80 backdrop-blur-2xl p-6 sm:p-7 space-y-5 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="flex items-center gap-4 min-w-0">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName}
                      referrerPolicy="no-referrer"
                      className="size-14 sm:size-16 rounded-2xl object-cover border border-white/20 shrink-0"
                    />
                  ) : (
                    <div className="size-14 sm:size-16 rounded-2xl bg-gradient-to-br from-[#FF5722] to-[#F4511E] text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-lg">
                      {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-xl sm:text-2xl font-bold text-white truncate">
                        {user.fullName}
                      </h1>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="size-3" aria-hidden="true" />
                        <span>
                          {user.authProvider === 'google' ? 'Google Verified' : 'Đã xác thực'}
                        </span>
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 truncate">
                      {user.email}
                      {user.phone ? ` · SĐT: ${user.phone}` : ''}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span className="rounded-full bg-white/10 border border-white/15 px-3 py-0.5 text-xs font-medium text-slate-200">
                        Vai trò: <strong>{ROLE_LABELS[user.role] || user.role}</strong>
                      </span>

                      {user.referralCode && (
                        <button
                          type="button"
                          onClick={handleCopyRefCode}
                          className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/15 border border-teal-500/35 px-3 py-0.5 text-xs font-mono font-semibold text-teal-300 hover:bg-teal-500/25 transition-colors"
                        >
                          <span>Mã CTV: #{user.referralCode}</span>
                          {copiedRef ? (
                            <Check className="size-3" aria-hidden="true" />
                          ) : (
                            <Copy className="size-3" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingProfile((p) => !p)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 px-3.5 text-xs font-semibold text-white transition-colors"
                  >
                    <Edit3 className="size-3.5" aria-hidden="true" />
                    <span>{editingProfile ? 'Đóng chỉnh sửa' : 'Cập nhật hồ sơ'}</span>
                  </button>

                  {['super_admin', 'platform_admin'].includes(user.role) && (
                    <button
                      type="button"
                      onClick={() => onNavigate('admin')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] px-4 text-xs font-bold text-white shadow-lg transition-colors"
                    >
                      <span>Mở Quản trị Toàn Mỹ Group</span>
                    </button>
                  )}

                  {user.role === 'collaborator' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onNavigate('collaborator')}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] px-4 text-xs font-bold text-white shadow-lg transition-colors"
                      >
                        <span>Không gian CTV</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('generator')}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white text-slate-950 hover:bg-slate-200 px-4 text-xs font-bold transition-colors"
                      >
                        <Sparkles className="size-3.5 text-[#FF5722]" aria-hidden="true" />
                        <span>Tạo thẻ QR Voucher</span>
                      </button>
                    </>
                  )}

                  {['business_owner', 'business_manager'].includes(user.role) && (
                    <button
                      type="button"
                      onClick={() => onNavigate('partner-portal')}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] px-4 text-xs font-bold text-white shadow-lg transition-colors"
                    >
                      <Building2 className="size-3.5" aria-hidden="true" />
                      <span>Cổng Thương hiệu (Brand)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3.5 text-xs font-semibold text-rose-300 transition-colors"
                  >
                    <LogOut className="size-3.5" aria-hidden="true" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>

              {/* Missing Phone Prompt for Google OAuth Users */}
              {!user.phone && !editingProfile && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <span className="text-amber-200">
                    Bổ sung <strong>Số điện thoại</strong> một lần để hệ thống tự động điền thông tin khi đặt lịch trên toàn hệ sinh thái.
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditingProfile(true)}
                    className="inline-flex h-8 w-fit items-center rounded-lg bg-amber-400 hover:bg-amber-300 px-3 font-bold text-slate-950 shrink-0 transition-colors"
                  >
                    + Thêm SĐT ngay
                  </button>
                </div>
              )}

              {/* Inline Edit Profile Form */}
              {editingProfile && (
                <form
                  onSubmit={handleSaveProfile}
                  className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-5 space-y-1">
                    <label className="text-xs font-semibold text-slate-300">Họ và tên hiển thị</label>
                    <input
                      type="text"
                      required
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      className="w-full h-10 rounded-xl border border-white/15 bg-black/45 px-3.5 text-sm text-white outline-none focus:border-[#FF5722]"
                    />
                  </div>
                  <div className="sm:col-span-5 space-y-1">
                    <label className="text-xs font-semibold text-slate-300">
                      Số điện thoại liên hệ
                    </label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      placeholder="0912 345 678"
                      className="w-full h-10 rounded-xl border border-white/15 bg-black/45 px-3.5 text-sm text-white tabular-nums placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-10 rounded-xl bg-white hover:bg-slate-200 text-xs font-bold text-slate-950 transition-colors"
                    >
                      {submitting ? 'Đang lưu...' : 'Lưu lại'}
                    </button>
                  </div>
                </form>
              )}
              {/* Privacy & Data Sharing Opt-in Management (NĐ 13/2023/NĐ-CP) */}
              <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <ShieldCheck className="size-4 text-teal-300 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="text-xs text-slate-300 space-y-0.5">
                    <p className="font-semibold text-white">
                      Quyền riêng tư &amp; Chia sẻ dữ liệu với Thương hiệu (Opt-in)
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {user.dataConsent?.dataSharingOptIn
                        ? 'Bạn đang bật đồng ý chia sẻ thông tin liên hệ với các Thương hiệu (Brand) đối tác để nhận tư vấn & Voucher.'
                        : 'Bạn hiện chưa bật chia sẻ dữ liệu tự nguyện với các Thương hiệu (Brand) đối tác.'}
                      {user.dataConsent?.consentedAt && (
                        <> · Cập nhật: {new Date(user.dataConsent.consentedAt).toLocaleString('vi-VN')}</>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const nextVal = !user.dataConsent?.dataSharingOptIn;
                    const res = await updateDataSharingConsent(nextVal);
                    if (res.success) {
                      setFeedback({
                        type: 'success',
                        text: nextVal
                          ? 'Đã bật đồng ý chia sẻ dữ liệu (Opt-in) với các Thương hiệu đối tác.'
                          : 'Đã rút lại sự đồng ý chia sẻ dữ liệu theo Nghị định 13/2023/NĐ-CP.',
                      });
                    }
                  }}
                  className={`inline-flex h-9 items-center justify-center rounded-xl px-3.5 text-xs font-semibold border shrink-0 transition-colors ${
                    user.dataConsent?.dataSharingOptIn
                      ? 'border-teal-500/40 bg-teal-500/15 text-teal-200 hover:bg-rose-500/15 hover:border-rose-500/40 hover:text-rose-200'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:bg-teal-500/15 hover:border-teal-500/40 hover:text-teal-200'
                  }`}
                >
                  {user.dataConsent?.dataSharingOptIn ? 'Rút lại đồng ý' : 'Bật chia sẻ dữ liệu'}
                </button>
              </div>
            </section>

            {/* Unified Bookings Across Multiple Businesses */}
            <section className="rounded-3xl border border-white/15 bg-[#0F172A]/80 backdrop-blur-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Calendar className="size-4 text-[#FF5722]" aria-hidden="true" />
                  <span>Lịch hẹn của tôi trên toàn hệ thống ({myBookings.length})</span>
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:text-white transition-colors"
                >
                  <span>+ Đặt lịch dịch vụ mới</span>
                </button>
              </div>

              {myBookings.length === 0 ? (
                <div className="p-10 text-center space-y-3">
                  <p className="text-sm text-slate-400 max-w-md mx-auto">
                    Bạn chưa có lịch hẹn nào gắn với tài khoản này. Khám phá 5 chuyên ngành dịch vụ trên Toàn Mỹ Group để trải nghiệm ngay.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('explore')}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-slate-950 hover:bg-slate-200 transition-colors"
                  >
                    <span>Khám phá dịch vụ ngay</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </button>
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
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            bk.status === 'completed'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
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
          /* ==================== LOGGED-OUT SPLIT AUTH PORTAL ==================== */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Brand Value Showcase */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-teal-500/30 bg-teal-500/15 px-3.5 py-1.5 text-xs font-semibold text-teal-300">
                <OneHubLogo variant="light" size={20} />
                <span>Toàn Mỹ Group · Định danh Thống nhất (1 ID)</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-white leading-[1.15] text-balance">
                Một tài khoản xuyên suốt toàn hệ sinh thái dịch vụ.
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed text-pretty max-w-xl">
                Đăng nhập nhanh chỉ với 1 chạm bằng <strong>Google</strong> hoặc tạo tài khoản thống nhất để đặt lịch ưu tiên, lưu lịch sử trải nghiệm và quản lý mã giới thiệu CTV minh bạch.
              </p>

              <div className="space-y-3.5 pt-2">
                {[
                  {
                    icon: Calendar,
                    title: 'Quản lý lịch hẹn đa ngành tập trung',
                    desc: 'Theo dõi mọi phiếu hẹn tại Dental Care, Weight Control, Studio, Live Music và Business Training ở cùng một nơi.',
                  },
                  {
                    icon: Sparkles,
                    title: 'Tích hợp đặc quyền Cộng tác viên & Đối tác',
                    desc: 'Cấp ngay mã giới thiệu cá nhân hoá khi đăng ký vai trò Cộng tác viên hoặc mở không gian quản trị Doanh nghiệp.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Bảo mật tiêu chuẩn OAuth 2.0 & Supabase',
                    desc: 'Hỗ trợ đăng nhập Google chính thức, mã hoá phiên làm việc tự động và khôi phục mật khẩu qua Email an toàn.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-start gap-3.5"
                    >
                      <div className="size-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#FF7849] shrink-0">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-white">{item.title}</h2>
                        <p className="mt-0.5 text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Interactive Auth Card */}
            <div className="lg:col-span-6">
              <section className="max-w-lg mx-auto glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-5">
                {mode === 'forgot' ? (
                  /* ---------- FORGOT PASSWORD VIEW ---------- */
                  <div className="space-y-5">
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                    >
                      <ArrowLeft className="size-3.5" aria-hidden="true" />
                      <span>Quay lại Đăng nhập</span>
                    </button>

                    <div>
                      <h2 className="text-xl font-bold text-white">Khôi phục mật khẩu</h2>
                      <p className="mt-1 text-xs sm:text-sm text-slate-400">
                        Nhập địa chỉ Email bạn đã đăng ký để nhận liên kết đặt lại mật khẩu mới.
                      </p>
                    </div>

                    {feedback.text && (
                      <div
                        className={`rounded-xl border p-3.5 text-xs flex items-start gap-2 ${
                          feedback.type === 'success'
                            ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200'
                            : 'border-rose-500/40 bg-rose-950/60 text-rose-200'
                        }`}
                      >
                        {feedback.type === 'success' ? (
                          <CheckCircle2 className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                        )}
                        <span>{feedback.text}</span>
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-200">
                          Email tài khoản
                        </label>
                        <div className="relative">
                          <Mail
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400"
                            aria-hidden="true"
                          />
                          <input
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            placeholder="ban@gmail.com"
                            className="w-full h-11 rounded-xl border border-white/15 bg-black/45 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] disabled:opacity-60 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition-colors"
                      >
                        {submitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                        <span>{submitting ? 'Đang gửi liên kết...' : 'Gửi liên kết đặt lại mật khẩu'}</span>
                      </button>
                    </form>
                  </div>
                ) : (
                  /* ---------- LOGIN & REGISTER TABS ---------- */
                  <>
                    {/* Mode Switcher */}
                    <div className="grid grid-cols-2 rounded-2xl bg-black/45 border border-white/10 p-1">
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className={`h-10 rounded-xl text-xs sm:text-sm font-bold outline-none transition-all ${
                          mode === 'login'
                            ? 'bg-white text-slate-950 shadow-md'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Đăng nhập
                      </button>
                      <button
                        type="button"
                        onClick={() => switchMode('register')}
                        className={`h-10 rounded-xl text-xs sm:text-sm font-bold outline-none transition-all ${
                          mode === 'register'
                            ? 'bg-white text-slate-950 shadow-md'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Tạo tài khoản
                      </button>
                    </div>

                    {/* Google OAuth Primary CTA */}
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={googleLoading || submitting}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-white hover:bg-slate-100 active:scale-[0.99] disabled:opacity-65 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg outline-none transition-all"
                      >
                        {googleLoading ? (
                          <Loader2 className="size-5 animate-spin text-slate-700" aria-hidden="true" />
                        ) : (
                          <GoogleMark className="size-5 shrink-0" />
                        )}
                        <span>
                          {googleLoading
                            ? 'Đang chuyển hướng tới Google...'
                            : mode === 'login'
                              ? 'Đăng nhập bằng Google'
                              : form.role === 'business_owner'
                                ? 'Đăng ký Thương hiệu (Brand) bằng Google'
                                : 'Đăng ký nhanh bằng Google'}
                        </span>
                      </button>

                      <div className="relative flex items-center py-1">
                        <div className="flex-grow border-t border-white/10" />
                        <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                          Hoặc dùng Email
                        </span>
                        <div className="flex-grow border-t border-white/10" />
                      </div>
                    </div>

                    {/* Feedback Alert */}
                    {feedback.text && (
                      <div
                        className={`rounded-xl border p-3.5 text-xs flex items-start gap-2 ${
                          feedback.type === 'success'
                            ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200'
                            : 'border-rose-500/40 bg-rose-950/60 text-rose-200'
                        }`}
                      >
                        {feedback.type === 'success' ? (
                          <CheckCircle2 className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                        )}
                        <span>{feedback.text}</span>
                      </div>
                    )}

                    {/* Email & Password Form */}
                    <form onSubmit={handleSubmit} className="space-y-3.5">
                      {mode === 'register' && (
                        <>
                          {/* Role Selection */}
                          <div className="space-y-1.5">
                            <label className="block text-xs font-semibold text-slate-200">
                              Bạn đăng ký với vai trò
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                              {ACCOUNT_ROLE_OPTIONS.map((r) => {
                                const Icon = r.icon;
                                const active = form.role === r.id;
                                return (
                                  <button
                                    key={r.id}
                                    type="button"
                                    onClick={() => setForm({ ...form, role: r.id })}
                                    className={`rounded-xl border p-2.5 text-left transition-all outline-none ${
                                      active
                                        ? 'border-[#FF5722] bg-[#FF5722]/15 text-white'
                                        : 'border-white/10 bg-black/35 text-slate-300 hover:bg-white/5'
                                    }`}
                                  >
                                    <Icon
                                      className={`size-4 mb-1 ${
                                        active ? 'text-[#FF7849]' : 'text-slate-400'
                                      }`}
                                      aria-hidden="true"
                                    />
                                    <span className="block text-xs font-bold leading-tight">
                                      {r.label}
                                    </span>
                                    <span className="mt-0.5 block text-[10px] text-slate-400 leading-tight">
                                      {r.desc}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Dedicated Business Onboarding Fields when Business role is selected */}
                          {form.role === 'business_owner' && (
                            <div className="rounded-2xl border border-[#FF5722]/35 bg-[#FF5722]/10 p-3.5 sm:p-4 space-y-3">
                              <div className="flex items-start gap-2.5">
                                <div className="size-8 rounded-xl bg-[#FF5722]/20 border border-[#FF5722]/40 flex items-center justify-center text-[#FF7849] shrink-0">
                                  <Building2 className="size-4" aria-hidden="true" />
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-white">
                                    Thông tin Thương hiệu (Brand) · Tạo Landing Page tự động
                                  </p>
                                  <p className="text-[11px] text-slate-300">
                                    Đăng ký xong hệ thống sẽ đưa thẳng vào Dashboard để bạn thiết kế &amp; xuất bản Landing Page riêng.
                                  </p>
                                </div>
                              </div>

                              <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-slate-200">
                                  Tên Thương hiệu (Brand) <span className="text-[#FF5722]">*</span>
                                </label>
                                <input
                                  type="text"
                                  required
                                  value={form.businessName}
                                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                                  placeholder="VD: Aura Wellness Studio, Nha Khoa An Tâm..."
                                  className="w-full h-10 rounded-xl border border-white/15 bg-black/50 px-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="block text-xs font-semibold text-slate-200">
                                  Địa chỉ hoạt động (tuỳ chọn)
                                </label>
                                <input
                                  type="text"
                                  value={form.businessAddress}
                                  onChange={(e) => setForm({ ...form, businessAddress: e.target.value })}
                                  placeholder="Số nhà, đường, quận/huyện, TP.HCM"
                                  className="w-full h-10 rounded-xl border border-white/15 bg-black/50 px-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                                />
                              </div>

                              {categories.length > 0 && (
                                <div className="space-y-1.5">
                                  <label className="block text-xs font-semibold text-slate-200">
                                    Lĩnh vực hoạt động
                                  </label>
                                  <div className="flex flex-wrap gap-1.5">
                                    {categories.map((cat) => {
                                      const selected = form.businessCategoryIds.includes(cat.id);
                                      return (
                                        <button
                                          key={cat.id}
                                          type="button"
                                          onClick={() => toggleBusinessCategory(cat.id)}
                                          className={`h-7 rounded-full px-2.5 text-[11px] font-medium border transition-colors ${
                                            selected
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
                              )}
                            </div>
                          )}

                          {/* Full Name & Phone */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="block text-xs font-semibold text-slate-200">
                                Họ và tên <span className="text-[#FF5722]">*</span>
                              </label>
                              <div className="relative">
                                <User
                                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400"
                                  aria-hidden="true"
                                />
                                <input
                                  type="text"
                                  required
                                  autoComplete="name"
                                  value={form.fullName}
                                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                                  placeholder="Nguyễn Văn An"
                                  className="w-full h-11 rounded-xl border border-white/15 bg-black/45 pl-10 pr-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                                />
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-xs font-semibold text-slate-200">
                                Số điện thoại <span className="text-[#FF5722]">*</span>
                              </label>
                              <div className="relative">
                                <Phone
                                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400"
                                  aria-hidden="true"
                                />
                                <input
                                  type="tel"
                                  required
                                  autoComplete="tel"
                                  value={form.phone}
                                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                  placeholder="0912 345 678"
                                  className="w-full h-11 rounded-xl border border-white/15 bg-black/45 pl-10 pr-3.5 text-sm text-white tabular-nums placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                                />
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {/* Email */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-200">
                          Địa chỉ Email <span className="text-[#FF5722]">*</span>
                        </label>
                        <div className="relative">
                          <Mail
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400"
                            aria-hidden="true"
                          />
                          <input
                            type="email"
                            required
                            autoComplete="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            placeholder="ban@gmail.com"
                            className="w-full h-11 rounded-xl border border-white/15 bg-black/45 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                          />
                        </div>
                      </div>

                      {/* Password */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-semibold text-slate-200">
                            Mật khẩu <span className="text-[#FF5722]">*</span>
                          </label>
                          {mode === 'login' && (
                            <button
                              type="button"
                              onClick={() => switchMode('forgot')}
                              className="text-xs font-medium text-teal-300 hover:text-white transition-colors"
                            >
                              Quên mật khẩu?
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <Lock
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400"
                            aria-hidden="true"
                          />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={6}
                            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            placeholder="Tối thiểu 6 ký tự"
                            className="w-full h-11 rounded-xl border border-white/15 bg-black/45 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((p) => !p)}
                            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                          >
                            {showPassword ? (
                              <EyeOff className="size-4" aria-hidden="true" />
                            ) : (
                              <Eye className="size-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>

                        {/* Password Strength Meter on Register */}
                        {mode === 'register' && form.password.length > 0 && (
                          <div className="pt-1 space-y-1">
                            <div className="grid grid-cols-4 gap-1.5">
                              {[1, 2, 3, 4].map((step) => (
                                <div
                                  key={step}
                                  className={`h-1 rounded-full transition-colors ${
                                    pwStrength.score >= step ? pwStrength.color : 'bg-white/10'
                                  }`}
                                />
                              ))}
                            </div>
                            <p className={`text-[11px] font-medium ${pwStrength.text}`}>
                              Độ mạnh mật khẩu: {pwStrength.label}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Confirm Password on Register */}
                      {mode === 'register' && (
                        <div className="space-y-1.5">
                          <label className="block text-xs font-semibold text-slate-200">
                            Nhập lại mật khẩu <span className="text-[#FF5722]">*</span>
                          </label>
                          <div className="relative">
                            <Lock
                              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400"
                              aria-hidden="true"
                            />
                            <input
                              type={showConfirmPassword ? 'text' : 'password'}
                              required
                              minLength={6}
                              autoComplete="new-password"
                              value={form.confirmPassword}
                              onChange={(e) =>
                                setForm({ ...form, confirmPassword: e.target.value })
                              }
                              placeholder="Xác nhận lại mật khẩu"
                              className="w-full h-11 rounded-xl border border-white/15 bg-black/45 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#FF5722]"
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword((p) => !p)}
                              aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="size-4" aria-hidden="true" />
                              ) : (
                                <Eye className="size-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Checkboxes */}
                      {mode === 'login' ? (
                        <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={form.rememberMe}
                            onChange={(e) => setForm({ ...form, rememberMe: e.target.checked })}
                            className="size-4 rounded border-white/20 bg-black/50 accent-[#FF5722]"
                          />
                          <span>Duy trì trạng thái đăng nhập trên thiết bị này</span>
                        </label>
                      ) : (
                        <div className="rounded-2xl border border-white/10 bg-black/30 p-3.5 space-y-3">
                          {/* Checkbox 1: Bắt buộc — Điều khoản & Chính sách bảo vệ DLCN (không tick sẵn) */}
                          <label className="flex items-start gap-2.5 text-xs text-slate-200 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              required
                              checked={form.agreeTerms}
                              onChange={(e) => setForm({ ...form, agreeTerms: e.target.checked })}
                              className="mt-0.5 size-4 rounded border-white/25 bg-black/60 accent-[#FF5722] shrink-0"
                            />
                            <span className="leading-relaxed">
                              Tôi đã đọc và đồng ý với{' '}
                              <strong className="text-white">Điều khoản dịch vụ</strong> và{' '}
                              <strong className="text-white">Chính sách bảo vệ dữ liệu cá nhân</strong>{' '}
                              của <strong className="text-white">Toàn Mỹ Group</strong> (theo Nghị định 13/2023/NĐ-CP).{' '}
                              <span className="text-[#FF5722] font-bold">*</span>
                            </span>
                          </label>

                          {/* Checkbox 2: Opt-in chia sẻ dữ liệu tự nguyện (KHÔNG tick sẵn theo chuẩn pháp lý) */}
                          <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none pt-2 border-t border-white/10">
                            <input
                              type="checkbox"
                              checked={form.dataSharingOptIn}
                              onChange={(e) =>
                                setForm({ ...form, dataSharingOptIn: e.target.checked })
                              }
                              className="mt-0.5 size-4 rounded border-white/25 bg-black/60 accent-teal-400 shrink-0"
                            />
                            <span className="leading-relaxed">
                              <span className="inline-flex items-center rounded-md bg-teal-500/15 border border-teal-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-teal-300 mr-1.5 align-middle">
                                Tùy chọn · Opt-in
                              </span>
                              Tôi đồng ý cho <strong className="text-white">Toàn Mỹ Group</strong> chia sẻ thông tin liên hệ (Họ tên, SĐT, Email) với các{' '}
                              <strong className="text-white">Thương hiệu (Brand) đối tác</strong> trên nền tảng OneTouch để nhận tư vấn dịch vụ, ưu đãi Voucher và hỗ trợ đặt lịch nhanh. Tôi hiểu mình có thể rút lại sự đồng ý bất cứ lúc nào tại mục Tài khoản.
                            </span>
                          </label>

                          {/* Chi tiết phạm vi xử lý dữ liệu theo Nghị định 13/2023/NĐ-CP */}
                          <details className="pt-1 text-[11px] text-slate-400">
                            <summary className="cursor-pointer font-semibold text-teal-300 hover:text-white select-none">
                              Xem chi tiết phạm vi dữ liệu &amp; quyền của chủ thể dữ liệu (NĐ 13/2023/NĐ-CP)
                            </summary>
                            <ul className="mt-2 space-y-1.5 pl-4 list-disc leading-relaxed text-slate-400">
                              <li>
                                <strong className="text-slate-200">Dữ liệu được xử lý:</strong> Họ và tên, số điện thoại, địa chỉ email, vai trò tài khoản và lịch sử tương tác/đặt lịch trên OneTouch.
                              </li>
                              <li>
                                <strong className="text-slate-200">Mục đích &amp; đối tượng chia sẻ:</strong> Chỉ chia sẻ với Thương hiệu (Brand) đối tác bạn chọn hoặc khi bạn chủ động đánh dấu mục Opt-in ở trên; cam kết không bán dữ liệu cho bên thứ ba ngoài hệ sinh thái.
                              </li>
                              <li>
                                <strong className="text-slate-200">Quyền của bạn:</strong> Quyền được biết, truy cập, chỉnh sửa, yêu cầu xóa dữ liệu và <strong className="text-slate-200">rút lại sự đồng ý bất cứ lúc nào</strong> ngay trong trang Quản lý Tài khoản mà không ảnh hưởng đến việc sử dụng tài khoản cơ bản.
                              </li>
                            </ul>
                          </details>
                        </div>
                      )}

                      {/* Primary Submit */}
                      <button
                        type="submit"
                        disabled={submitting || googleLoading}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FF5722] hover:bg-[#F4511E] active:scale-[0.99] disabled:opacity-60 px-5 py-3 text-sm font-bold text-white shadow-lg outline-none transition-all"
                      >
                        {submitting ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <User className="size-4" aria-hidden="true" />
                        )}
                        <span>
                          {submitting
                            ? 'Đang xử lý...'
                            : mode === 'login'
                              ? 'Đăng nhập Toàn Mỹ Group'
                              : form.role === 'business_owner'
                                ? 'Đăng ký Thương hiệu (Brand) & Vào Dashboard'
                                : 'Tạo tài khoản mới'}
                        </span>
                      </button>
                    </form>

                    {/* Mode Toggle Footer Prompt */}
                    <p className="text-center text-xs text-slate-400 pt-1">
                      {mode === 'login' ? (
                        <>
                          Chưa có tài khoản Toàn Mỹ Group?{' '}
                          <button
                            type="button"
                            onClick={() => switchMode('register')}
                            className="font-bold text-white hover:text-[#FF7849] underline transition-colors"
                          >
                            Tạo tài khoản ngay
                          </button>
                        </>
                      ) : (
                        <>
                          Đã có tài khoản?{' '}
                          <button
                            type="button"
                            onClick={() => switchMode('login')}
                            className="font-bold text-white hover:text-[#FF7849] underline transition-colors"
                          >
                            Đăng nhập tại đây
                          </button>
                        </>
                      )}
                    </p>
                  </>
                )}
              </section>
            </div>
          </div>
        )}

        {/* Discreet Collapsible Quick Role Switcher for Demo / Admin Testing */}
        <details className="max-w-4xl mx-auto rounded-2xl border border-white/10 bg-[#0F172A]/50 px-5 py-3.5 text-xs text-slate-400">
          <summary className="cursor-pointer font-semibold text-slate-300 hover:text-white select-none">
            Chuyển nhanh tài khoản trải nghiệm vai trò (Demo RBAC &amp; Quản trị)
          </summary>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_WORKSPACE_ACCOUNTS.map((acc) => {
              const active = user?.id === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => switchDemoAccount(acc)}
                  className={`inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium border outline-none transition-colors ${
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
        </details>
      </div>
    </div>
  );
}
