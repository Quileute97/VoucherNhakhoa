import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase.js';
import {
  getCategories,
  getBusinesses,
  loadEcosystemState,
  syncLiveSupabaseData,
  recordAuditLog,
  registerOrGetCollaborator,
  registerBusiness,
} from '../services/onehubService.js';
import { getAuthRedirectOrigin } from '../config/siteConfig.js';

const AUTH_STORAGE_KEY = 'onehub_active_user_v1';
const REF_STORAGE_KEY = 'onehub_active_ref_code';
const PENDING_OAUTH_ROLE_KEY = 'tmg_pending_oauth_role_v1';
const PENDING_OAUTH_OPTIN_KEY = 'tmg_pending_oauth_optin_v1';
export const POST_AUTH_REDIRECT_KEY = 'tmg_post_auth_redirect_v1';
export const JUST_REGISTERED_BIZ_KEY = 'tmg_just_registered_biz_v1';
const VOUCHER_STORAGE_KEY = 'tmg_claimed_voucher_500k_v1';
export const DATA_CONSENT_VERSION = 'ND13-2023-v1';

function localizeAuthError(rawMessage = '') {
  const msg = String(rawMessage || '').trim();
  const lower = msg.toLowerCase();
  if (!msg) return 'Đã xảy ra lỗi xác thực. Vui lòng thử lại.';
  if (lower.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email này chưa được xác nhận. Vui lòng kiểm tra hộp thư đến (hoặc mục Spam) để kích hoạt tài khoản.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Email này đã được đăng ký tài khoản. Vui lòng chuyển sang mục Đăng nhập.';
  }
  if (lower.includes('password should be at least')) {
    return 'Mật khẩu cần có tối thiểu 6 ký tự.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('security purposes')) {
    return 'Bạn thao tác quá nhiều lần liên tiếp. Vui lòng đợi ít phút rồi thử lại.';
  }
  if (lower.includes('unable to validate email') || lower.includes('invalid email')) {
    return 'Định dạng địa chỉ Email không hợp lệ.';
  }
  if (lower.includes('provider is not enabled')) {
    return 'Phương thức đăng nhập Google hiện đang bảo trì cấu hình trên máy chủ.';
  }
  return msg;
}

export const DEMO_WORKSPACE_ACCOUNTS = [
  {
    id: 'usr-customer-demo',
    fullName: 'Nguyễn Minh Khách Hàng',
    email: 'customer@toanmygroup.vn',
    phone: '0912345678',
    role: 'customer',
  },
  {
    id: 'usr-collab-p102',
    fullName: 'Đối tác CTV #P102',
    email: 'p102@toanmygroup.vn',
    phone: '0909102102',
    role: 'collaborator',
    referralCode: 'P102',
  },
  {
    id: 'usr-owner-hhdental',
    fullName: 'BS. Nguyễn Minh Đạt (Nha Khoa Toàn Mỹ)',
    email: 'ngodinhbao007@gmail.com',
    phone: '0938033032',
    role: 'business_owner',
    defaultBusinessId: 'biz-hh-dental',
  },
  {
    id: 'usr-owner-newhair',
    fullName: 'Chủ cơ sở New Hair Salon',
    email: 'booking@newhairsalon.vn',
    phone: '0398501090',
    role: 'business_owner',
    defaultBusinessId: 'biz-new-hair-salon',
  },
  {
    id: 'usr-manager-newhair-voduytan',
    fullName: 'Võ Duy Tân (Quản lý New Hair Salon)',
    email: 'voduytan.2204@gmail.com',
    phone: '0398501090',
    role: 'business_manager',
    defaultBusinessId: 'biz-new-hair-salon',
  },
  {
    id: 'usr-owner-balancelab',
    fullName: 'ThS. Lê Hoàng Yến (BalanceLab)',
    email: 'hello@balancelab.vn',
    phone: '0908821450',
    role: 'business_owner',
    defaultBusinessId: 'biz-balancelab',
  },
  {
    id: 'usr-platform-admin',
    fullName: 'Quản trị viên Toàn Mỹ Group',
    email: 'admin@toanmygroup.vn',
    phone: '0900111222',
    role: 'platform_admin',
  },
];

const OneHubContext = createContext(null);

export function OneHubProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        let changed = false;
        if (typeof parsed.fullName === 'string' && /one\s*hub/i.test(parsed.fullName)) {
          parsed.fullName = parsed.fullName.replace(/ONE\s*HUB|OneHub|Onehub/gi, 'Toàn Mỹ Group');
          changed = true;
        }
        if (typeof parsed.email === 'string' && /@onehub\.vn$/i.test(parsed.email)) {
          parsed.email = parsed.email.replace(/@onehub\.vn$/i, '@toanmygroup.vn');
          changed = true;
        }
        if (changed) {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(parsed));
        }
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [activeRefCode, setActiveRefCodeState] = useState(() => {
    try {
      return sessionStorage.getItem(REF_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  const [categories, setCategories] = useState(() => getCategories());
  const [businesses, setBusinesses] = useState(() => getBusinesses());
  const [version, setVersion] = useState(0);
  const [authRecoveryMode, setAuthRecoveryMode] = useState(false);
  const [oauthError, setOauthError] = useState('');
  const [activeVoucher, setActiveVoucher] = useState(() => {
    try {
      const raw = localStorage.getItem(VOUCHER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [showVoucherCelebration, setShowVoucherCelebration] = useState(false);

  const refreshEcosystem = useCallback(() => {
    setCategories(getCategories());
    setBusinesses(getBusinesses());
    setVersion((v) => v + 1);
  }, []);

  const setActiveRefCode = useCallback((code) => {
    const clean = (code || '').trim();
    setActiveRefCodeState(clean);
    try {
      if (clean) sessionStorage.setItem(REF_STORAGE_KEY, clean);
      else sessionStorage.removeItem(REF_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const claimVoucher500k = useCallback(
    (inviterRef = '', targetBusinessSlug = '') => {
      const cleanRef = (inviterRef || activeRefCode || 'TMG500K').trim().toUpperCase();
      const cleanBiz = String(targetBusinessSlug || '').trim();
      if (inviterRef && inviterRef.trim()) {
        setActiveRefCode(cleanRef);
      }
      const voucherObj = {
        code: 'VOUCHER-500K',
        amount: 500000,
        inviterRef: cleanRef,
        targetBusinessSlug: cleanBiz,
        claimedAt: new Date().toISOString(),
      };
      setActiveVoucher(voucherObj);
      setShowVoucherCelebration(true);
      try {
        localStorage.setItem(VOUCHER_STORAGE_KEY, JSON.stringify(voucherObj));
      } catch {
        // Ignore
      }
      return voucherObj;
    },
    [activeRefCode, setActiveRefCode]
  );

  const dismissVoucherCelebration = useCallback(() => {
    setShowVoucherCelebration(false);
  }, []);

  const hydrateSupabaseUser = useCallback(async (supaUser) => {
    if (!supaUser) return null;
    const meta = supaUser.user_metadata || {};
    const appMeta = supaUser.app_metadata || {};

    // Never trust user_metadata for admin roles (only allow non-privileged roles from user_metadata/pending OAuth)
    let pendingRole = '';
    let pendingOptIn = null;
    try {
      pendingRole = sessionStorage.getItem(PENDING_OAUTH_ROLE_KEY) || '';
      if (pendingRole) sessionStorage.removeItem(PENDING_OAUTH_ROLE_KEY);
      const rawOptIn = sessionStorage.getItem(PENDING_OAUTH_OPTIN_KEY);
      if (rawOptIn !== null) {
        pendingOptIn = rawOptIn === 'true';
        sessionStorage.removeItem(PENDING_OAUTH_OPTIN_KEY);
      }
    } catch {
      // Ignore
    }

    const allowedSelfRoles = ['customer', 'collaborator', 'business_owner'];
    let resolvedRole = allowedSelfRoles.includes(meta.role)
      ? meta.role
      : allowedSelfRoles.includes(pendingRole)
        ? pendingRole
        : 'customer';

    // Check app_metadata first if server assigned an admin role
    if (['super_admin', 'platform_admin'].includes(appMeta.role)) {
      resolvedRole = appMeta.role;
    }

    let fullName =
      meta.full_name ||
      meta.name ||
      supaUser.email?.split('@')[0] ||
      'Thành viên Toàn Mỹ Group';
    let phone = meta.phone || '';
    let avatarUrl = meta.avatar_url || meta.picture || '';
    let referralCode = meta.referral_code || undefined;

    let dataConsent = meta.data_sharing_opt_in !== undefined
      ? {
          termsAccepted: true,
          dataSharingOptIn: Boolean(meta.data_sharing_opt_in),
          consentVersion: meta.consent_version || DATA_CONSENT_VERSION,
          consentedAt: meta.consented_at || supaUser.created_at || new Date().toISOString(),
        }
      : pendingOptIn !== null
        ? {
            termsAccepted: true,
            dataSharingOptIn: pendingOptIn,
            consentVersion: DATA_CONSENT_VERSION,
            consentedAt: new Date().toISOString(),
          }
        : undefined;

    // Merge locally saved profile edits (e.g. phone added after Google login)
    try {
      const localOverridesRaw = localStorage.getItem(`tmg_profile_override_${supaUser.id}`);
      if (localOverridesRaw) {
        const over = JSON.parse(localOverridesRaw);
        if (over.fullName) fullName = over.fullName;
        if (over.phone) phone = over.phone;
        if (over.referralCode) referralCode = over.referralCode;
        if (over.dataConsent) dataConsent = over.dataConsent;
      }
    } catch {
      // Ignore
    }

    try {
      const { data: prof } = await supabase
        .from('profiles')
        .select('role, platform_role, full_name, phone, avatar_url, partner_id')
        .eq('user_id', supaUser.id)
        .maybeSingle();
      if (prof) {
        if (prof.platform_role) resolvedRole = prof.platform_role;
        else if (prof.role === 'admin') resolvedRole = 'platform_admin';
        else if (prof.role === 'partner') resolvedRole = 'collaborator';
        else if (prof.role === 'frontdesk') resolvedRole = 'employee';
        if (prof.full_name) fullName = prof.full_name;
        if (prof.phone) phone = prof.phone;
        if (prof.avatar_url) avatarUrl = prof.avatar_url;
      }
    } catch {
      // Ignore profile fetch error
    }

    if (resolvedRole === 'collaborator' && !referralCode) {
      try {
        const collab = await registerOrGetCollaborator({
          fullName,
          phone: phone || '0900000000',
          email: supaUser.email || '',
        });
        referralCode = collab?.referralCode;
      } catch {
        // Ignore
      }
    }

    // Tự động ánh xạ quyền Quản lý / Chủ Thương hiệu nếu email đã được phân quyền trong businessMembers
    let defaultBusinessId;
    const cleanSupaEmail = String(supaUser.email || '').trim().toLowerCase();
    if (cleanSupaEmail && !['super_admin', 'platform_admin'].includes(resolvedRole)) {
      try {
        const eco = loadEcosystemState();
        const assignedMember = (eco.businessMembers || []).find(
          (m) =>
            m.status === 'active' &&
            m.email &&
            String(m.email).trim().toLowerCase() === cleanSupaEmail &&
            ['business_owner', 'business_manager'].includes(m.role)
        );
        if (assignedMember) {
          resolvedRole = assignedMember.role;
          defaultBusinessId = assignedMember.businessId;
        }
      } catch {
        // Ignore
      }
    }

    const provider =
      appMeta.provider ||
      (Array.isArray(appMeta.providers) && appMeta.providers.includes('google') ? 'google' : 'email');

    const unified = {
      id: supaUser.id,
      fullName,
      email: supaUser.email || '',
      phone,
      avatarUrl,
      authProvider: provider,
      role: resolvedRole,
      referralCode,
      defaultBusinessId,
      dataConsent,
      isSupabaseSession: true,
    };
    setUser(unified);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(unified));
    return unified;
  }, []);

  // Hydrate live Supabase services & auth session on mount
  useEffect(() => {
    syncLiveSupabaseData().then(() => {
      refreshEcosystem();
    });

    // Capture OAuth error or Voucher 500k invite link from URL
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const hashStr = window.location.hash?.startsWith('#') ? window.location.hash.slice(1) : '';
      const hashParams = new URLSearchParams(hashStr);
      const errDesc =
        searchParams.get('error_description') || hashParams.get('error_description') || '';
      if (errDesc) {
        setOauthError(localizeAuthError(decodeURIComponent(errDesc.replace(/\+/g, ' '))));
      }

      const voucherParam = (
        searchParams.get('voucher') ||
        searchParams.get('gift') ||
        hashParams.get('voucher') ||
        ''
      ).toLowerCase();
      if (voucherParam === '500k' || voucherParam === '500000' || voucherParam === '1') {
        const refParam = searchParams.get('ref') || hashParams.get('ref') || 'TMG500K';
        const bizParam = searchParams.get('business') || hashParams.get('business') || '';
        claimVoucher500k(refParam, bizParam);
        // Clean `voucher=` param from URL after triggering celebration while keeping `ref=` intact
        searchParams.delete('voucher');
        searchParams.delete('gift');
        const nextSearch = searchParams.toString();
        const nextUrl = nextSearch
          ? `${window.location.pathname}?${nextSearch}`
          : window.location.pathname;
        window.history.replaceState({}, document.title, nextUrl);
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) {
        hydrateSupabaseUser(data.session.user);
      }
    });

    const { data: authSub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthRecoveryMode(true);
      }
      if (session?.user) {
        await hydrateSupabaseUser(session.user);
        // Clean sensitive OAuth hash tokens from browser URL bar once session is established
        if (
          typeof window !== 'undefined' &&
          window.location.hash &&
          window.location.hash.includes('access_token=')
        ) {
          window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
        }
      }
    });

    return () => {
      authSub?.subscription?.unsubscribe();
    };
  }, [refreshEcosystem, hydrateSupabaseUser, claimVoucher500k]);

  const loginWithCredentials = async ({ email, password }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { success: false, error: 'Vui lòng nhập đầy đủ Email và Mật khẩu.' };
    }

    // Attempt live Supabase Auth first
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (!error && data?.user) {
      await hydrateSupabaseUser(data.user);
      await recordAuditLog({
        action: 'USER_LOGIN_SUPABASE',
        entity: 'auth',
        payload: { email: cleanEmail },
        actor: data.user.id,
      });
      return { success: true };
    }

    // Fallback check against registered local unified accounts
    const localAccountsRaw = localStorage.getItem('onehub_registered_accounts_v1');
    const localAccounts = localAccountsRaw ? JSON.parse(localAccountsRaw) : [];
    const matched = localAccounts.find(
      (acc) => acc.email.toLowerCase() === cleanEmail && acc.password === password
    );

    if (matched) {
      const { password: _pw, ...safeUser } = matched;
      try {
        const eco = loadEcosystemState();
        const assignedMember = (eco.businessMembers || []).find(
          (m) =>
            m.status === 'active' &&
            m.email &&
            String(m.email).trim().toLowerCase() === cleanEmail &&
            ['business_owner', 'business_manager'].includes(m.role)
        );
        if (assignedMember && !['super_admin', 'platform_admin'].includes(safeUser.role)) {
          safeUser.role = assignedMember.role;
          safeUser.defaultBusinessId = assignedMember.businessId;
        }
      } catch {
        // Ignore
      }
      setUser(safeUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(safeUser));
      await recordAuditLog({
        action: 'USER_LOGIN_UNIFIED',
        entity: 'auth',
        payload: { email: cleanEmail, role: safeUser.role },
        actor: safeUser.id,
      });
      return { success: true };
    }

    return {
      success: false,
      error: localizeAuthError(error?.message),
    };
  };

  const loginWithGoogle = async ({ preferredRole = 'customer', dataSharingOptIn = false } = {}) => {
    setOauthError('');
    try {
      if (typeof window !== 'undefined' && preferredRole) {
        sessionStorage.setItem(PENDING_OAUTH_ROLE_KEY, preferredRole);
        sessionStorage.setItem(PENDING_OAUTH_OPTIN_KEY, String(Boolean(dataSharingOptIn)));
        if (preferredRole === 'business_owner') {
          sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, 'partner-portal');
        } else {
          sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
        }
      }
      const redirectTo = `${getAuthRedirectOrigin()}/tai-khoan`;

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });

      if (error) {
        return { success: false, error: localizeAuthError(error.message) };
      }

      await recordAuditLog({
        action: 'USER_OAUTH_GOOGLE_INIT',
        entity: 'auth',
        payload: { preferredRole },
        actor: 'guest',
      });

      return { success: true, url: data?.url };
    } catch (err) {
      return {
        success: false,
        error: localizeAuthError(err?.message || 'Không thể khởi tạo đăng nhập Google.'),
      };
    }
  };

  const registerUnifiedAccount = async ({
    fullName,
    email,
    phone,
    password,
    role = 'customer',
    businessProfile = null,
    dataSharingOptIn = false,
  }) => {
    const cleanName = (fullName || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPhone = (phone || '').trim().replace(/\s+/g, '');
    const consentTimestamp = new Date().toISOString();
    const dataConsent = {
      termsAccepted: true,
      dataSharingOptIn: Boolean(dataSharingOptIn),
      consentVersion: DATA_CONSENT_VERSION,
      consentedAt: consentTimestamp,
    };

    if (!cleanName || !cleanEmail || !password || password.length < 6) {
      return {
        success: false,
        error: 'Vui lòng điền họ tên, email hợp lệ và mật khẩu tối thiểu 6 ký tự.',
      };
    }

    if (cleanPhone && !/^(0|\+84)\d{8,10}$/.test(cleanPhone)) {
      return {
        success: false,
        error: 'Số điện thoại chưa đúng định dạng Việt Nam (VD: 0912345678).',
      };
    }

    const localAccountsRaw = localStorage.getItem('onehub_registered_accounts_v1');
    const localAccounts = localAccountsRaw ? JSON.parse(localAccountsRaw) : [];
    if (localAccounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
      return {
        success: false,
        error: 'Email này đã có tài khoản trên hệ thống. Vui lòng chuyển sang tab Đăng nhập.',
      };
    }

    const safeRole = ['customer', 'collaborator', 'business_owner'].includes(role) ? role : 'customer';
    let referralCode =
      safeRole === 'collaborator'
        ? `TMG-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
        : undefined;

    if (safeRole === 'collaborator') {
      try {
        const collab = await registerOrGetCollaborator({
          fullName: cleanName,
          phone: cleanPhone || '0900000000',
          email: cleanEmail,
          referralCode,
        });
        if (collab?.referralCode) referralCode = collab.referralCode;
      } catch {
        // Ignore
      }
    }

    // Attempt non-destructive Supabase Auth signUp + local unified profile persistence
    let userId = `usr-${Date.now().toString(36)}`;
    let emailConfirmationSent = false;
    try {
      const redirectTo = `${getAuthRedirectOrigin()}/tai-khoan`;
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            full_name: cleanName,
            phone: cleanPhone,
            role: safeRole,
            referral_code: referralCode,
            data_sharing_opt_in: dataConsent.dataSharingOptIn,
            consent_version: dataConsent.consentVersion,
            consented_at: dataConsent.consentedAt,
          },
        },
      });
      if (error && error.message?.toLowerCase().includes('already registered')) {
        return {
          success: false,
          error: localizeAuthError(error.message),
        };
      }
      if (data?.user?.id) {
        userId = data.user.id;
        if (!data.session) {
          emailConfirmationSent = true;
        }
      }
    } catch {
      // Continue with unified account session
    }

    const newAccount = {
      id: userId,
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      authProvider: 'email',
      role: safeRole,
      referralCode,
      dataConsent,
    };

    // Nếu đăng ký Doanh nghiệp kèm tên thương hiệu → khởi tạo ngay Workspace & Landing Page
    let createdBusiness = null;
    if (safeRole === 'business_owner' && businessProfile?.name?.trim()) {
      try {
        const catIds =
          Array.isArray(businessProfile.categoryIds) && businessProfile.categoryIds.length > 0
            ? businessProfile.categoryIds
            : [categories[0]?.id || 'cat-dental-care'];
        createdBusiness = await registerBusiness(newAccount, {
          name: businessProfile.name.trim(),
          tagline: (businessProfile.tagline || '').trim(),
          phone: (businessProfile.phone || cleanPhone || '0900000000').trim(),
          email: cleanEmail,
          address: (businessProfile.address || 'TP. Hồ Chí Minh').trim(),
          categoryIds: catIds,
          initialServiceName: (businessProfile.initialServiceName || '').trim(),
          initialServicePrice: Number(businessProfile.initialServicePrice || 0),
          defaultCommissionRate: 15,
        });
        newAccount.defaultBusinessId = createdBusiness.id;
        if (typeof window !== 'undefined') {
          sessionStorage.setItem(
            JUST_REGISTERED_BIZ_KEY,
            JSON.stringify({ id: createdBusiness.id, name: createdBusiness.name, slug: createdBusiness.slug })
          );
        }
        refreshEcosystem();
      } catch (bizErr) {
        console.warn('Auto business init skipped:', bizErr);
      }
    }

    const filtered = localAccounts.filter((a) => a.email.toLowerCase() !== cleanEmail);
    filtered.push({ ...newAccount, password });
    localStorage.setItem('onehub_registered_accounts_v1', JSON.stringify(filtered));

    setUser(newAccount);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newAccount));
    await recordAuditLog({
      action: 'USER_REGISTERED',
      entity: 'customer_profiles',
      payload: {
        email: cleanEmail,
        role: safeRole,
        createdBusinessId: createdBusiness?.id || null,
        dataSharingOptIn: dataConsent.dataSharingOptIn,
        consentVersion: dataConsent.consentVersion,
        consentedAt: dataConsent.consentedAt,
      },
      actor: userId,
    });

    return {
      success: true,
      user: newAccount,
      createdBusiness,
      emailConfirmationSent,
    };
  };

  const requestPasswordReset = async (email) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail) {
      return { success: false, error: 'Vui lòng nhập địa chỉ Email đã đăng ký.' };
    }
    try {
      const redirectTo = `${getAuthRedirectOrigin()}/tai-khoan`;
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo,
      });
      if (error) {
        return { success: false, error: localizeAuthError(error.message) };
      }
      return {
        success: true,
        message: `Đã gửi liên kết đặt lại mật khẩu tới ${cleanEmail}. Vui lòng kiểm tra hộp thư đến (hoặc mục Spam).`,
      };
    } catch (err) {
      return { success: false, error: localizeAuthError(err?.message) };
    }
  };

  const updateNewPassword = async (newPassword) => {
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: 'Mật khẩu mới cần có tối thiểu 6 ký tự.' };
    }
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return { success: false, error: localizeAuthError(error.message) };
      }
      setAuthRecoveryMode(false);
      return { success: true, message: 'Đã cập nhật mật khẩu mới thành công!' };
    } catch (err) {
      return { success: false, error: localizeAuthError(err?.message) };
    }
  };

  const updateUserProfile = async ({ fullName, phone }) => {
    if (!user) return { success: false, error: 'Bạn chưa đăng nhập.' };
    const cleanName = (fullName || user.fullName || '').trim();
    const cleanPhone = (phone || '').trim().replace(/\s+/g, '');

    if (!cleanName) {
      return { success: false, error: 'Họ và tên không được để trống.' };
    }
    if (cleanPhone && !/^(0|\+84)\d{8,10}$/.test(cleanPhone)) {
      return {
        success: false,
        error: 'Số điện thoại chưa đúng định dạng Việt Nam (VD: 0912345678).',
      };
    }

    const updatedUser = {
      ...user,
      fullName: cleanName,
      phone: cleanPhone,
    };

    try {
      localStorage.setItem(
        `tmg_profile_override_${user.id}`,
        JSON.stringify({
          fullName: cleanName,
          phone: cleanPhone,
          referralCode: user.referralCode,
        })
      );

      // Update local registered accounts if present
      const localAccountsRaw = localStorage.getItem('onehub_registered_accounts_v1');
      if (localAccountsRaw) {
        const list = JSON.parse(localAccountsRaw).map((acc) =>
          acc.id === user.id || acc.email === user.email
            ? { ...acc, fullName: cleanName, phone: cleanPhone }
            : acc
        );
        localStorage.setItem('onehub_registered_accounts_v1', JSON.stringify(list));
      }

      if (user.isSupabaseSession) {
        await supabase.auth.updateUser({
          data: { full_name: cleanName, phone: cleanPhone },
        });
      }
    } catch {
      // Non-fatal
    }

    setUser(updatedUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));
    return { success: true, user: updatedUser };
  };

  const updateDataSharingConsent = async (optIn) => {
    if (!user) return { success: false, error: 'Bạn chưa đăng nhập.' };
    const nextConsent = {
      termsAccepted: true,
      dataSharingOptIn: Boolean(optIn),
      consentVersion: DATA_CONSENT_VERSION,
      consentedAt: new Date().toISOString(),
    };
    const updatedUser = {
      ...user,
      dataConsent: nextConsent,
    };

    try {
      localStorage.setItem(
        `tmg_profile_override_${user.id}`,
        JSON.stringify({
          fullName: user.fullName,
          phone: user.phone,
          referralCode: user.referralCode,
          dataConsent: nextConsent,
        })
      );
      const localAccountsRaw = localStorage.getItem('onehub_registered_accounts_v1');
      if (localAccountsRaw) {
        const list = JSON.parse(localAccountsRaw).map((acc) =>
          acc.id === user.id || acc.email === user.email
            ? { ...acc, dataConsent: nextConsent }
            : acc
        );
        localStorage.setItem('onehub_registered_accounts_v1', JSON.stringify(list));
      }
      if (user.isSupabaseSession) {
        await supabase.auth.updateUser({
          data: {
            data_sharing_opt_in: nextConsent.dataSharingOptIn,
            consent_version: nextConsent.consentVersion,
            consented_at: nextConsent.consentedAt,
          },
        });
      }
    } catch {
      // Non-fatal
    }

    setUser(updatedUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));
    await recordAuditLog({
      action: nextConsent.dataSharingOptIn ? 'DATA_CONSENT_OPT_IN' : 'DATA_CONSENT_WITHDRAWN',
      entity: 'privacy_consent',
      payload: nextConsent,
      actor: user.id,
    });

    return { success: true, dataConsent: nextConsent };
  };

  const switchDemoAccount = (account) => {
    setUser(account);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(account));
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore
    }
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  return (
    <OneHubContext.Provider
      value={{
        user,
        categories,
        businesses,
        version,
        activeRefCode,
        setActiveRefCode,
        refreshEcosystem,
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
        activeVoucher,
        showVoucherCelebration,
        claimVoucher500k,
        dismissVoucherCelebration,
        switchDemoAccount,
        logout,
      }}
    >
      {children}
    </OneHubContext.Provider>
  );
}

export function useOneHub() {
  const ctx = useContext(OneHubContext);
  if (!ctx) throw new Error('useOneHub must be used inside OneHubProvider');
  return ctx;
}
