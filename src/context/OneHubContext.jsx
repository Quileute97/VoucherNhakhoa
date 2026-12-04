import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase.js';
import {
  getCategories,
  getBusinesses,
  syncLiveSupabaseData,
  recordAuditLog,
} from '../services/onehubService.js';

const AUTH_STORAGE_KEY = 'onehub_active_user_v1';
const REF_STORAGE_KEY = 'onehub_active_ref_code';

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
    fullName: 'BS. Nguyễn Minh Đạt (HH Dental)',
    email: 'ngodinhbao007@gmail.com',
    phone: '0938033032',
    role: 'business_owner',
    defaultBusinessId: 'biz-hh-dental',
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

  // Hydrate live Supabase services & auth session on mount
  useEffect(() => {
    syncLiveSupabaseData().then(() => {
      refreshEcosystem();
    });

    const { data: authSub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const supaUser = session.user;
        let resolvedRole = supaUser.user_metadata?.role || 'customer';
        let fullName = supaUser.user_metadata?.full_name || supaUser.email?.split('@')[0] || 'Thành viên Toàn Mỹ Group';

        try {
          const { data: prof } = await supabase
            .from('profiles')
            .select('role, platform_role, full_name, partner_id')
            .eq('user_id', supaUser.id)
            .maybeSingle();
          if (prof) {
            if (prof.platform_role) resolvedRole = prof.platform_role;
            else if (prof.role === 'partner') resolvedRole = 'collaborator';
            else if (prof.role === 'frontdesk') resolvedRole = 'employee';
            if (prof.full_name) fullName = prof.full_name;
          }
        } catch {
          // Ignore profile fetch error
        }

        const unified = {
          id: supaUser.id,
          fullName,
          email: supaUser.email || '',
          phone: supaUser.user_metadata?.phone || '',
          role: resolvedRole,
          isSupabaseSession: true,
        };
        setUser(unified);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(unified));
      }
    });

    return () => {
      authSub?.subscription?.unsubscribe();
    };
  }, [refreshEcosystem]);

  const loginWithCredentials = async ({ email, password }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    // Attempt live Supabase Auth first
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (!error && data?.user) {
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
      error: error?.message || 'Email hoặc mật khẩu chưa chính xác.',
    };
  };

  const registerUnifiedAccount = async ({ fullName, email, phone, password, role = 'customer' }) => {
    if (!fullName?.trim() || !email?.trim() || !password || password.length < 6) {
      return {
        success: false,
        error: 'Vui lòng điền họ tên, email hợp lệ và mật khẩu tối thiểu 6 ký tự.',
      };
    }

    const cleanEmail = email.trim().toLowerCase();
    const safeRole = ['customer', 'collaborator', 'business_owner'].includes(role) ? role : 'customer';

    // Attempt non-destructive Supabase Auth signUp + local unified profile persistence
    let userId = `usr-${Date.now().toString(36)}`;
    try {
      const { data } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: (phone || '').trim(),
            role: safeRole,
          },
        },
      });
      if (data?.user?.id) userId = data.user.id;
    } catch {
      // Continue with unified account session if email confirmation is required
    }

    const newAccount = {
      id: userId,
      fullName: fullName.trim(),
      email: cleanEmail,
      phone: (phone || '').trim(),
      role: safeRole,
      referralCode: safeRole === 'collaborator' ? `OH-${Math.random().toString(36).slice(2, 6).toUpperCase()}` : undefined,
    };

    const localAccountsRaw = localStorage.getItem('onehub_registered_accounts_v1');
    const localAccounts = localAccountsRaw ? JSON.parse(localAccountsRaw) : [];
    const filtered = localAccounts.filter((a) => a.email.toLowerCase() !== cleanEmail);
    filtered.push({ ...newAccount, password });
    localStorage.setItem('onehub_registered_accounts_v1', JSON.stringify(filtered));

    setUser(newAccount);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newAccount));
    await recordAuditLog({
      action: 'USER_REGISTERED',
      entity: 'customer_profiles',
      payload: { email: cleanEmail, role: safeRole },
      actor: userId,
    });

    return { success: true, user: newAccount };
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
        registerUnifiedAccount,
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
