import React, { useState, useEffect, useCallback } from 'react';
import { OneHubProvider, useOneHub } from './context/OneHubContext.jsx';
import OneHubHeader from './components/OneHub/OneHubHeader.jsx';
import OneHubFooter from './components/OneHub/OneHubFooter.jsx';
import OneHubHome from './components/OneHub/OneHubHome.jsx';
import ExplorePage from './components/OneHub/ExplorePage.jsx';
import CategoryVerticalPage from './components/OneHub/CategoryVerticalPage.jsx';
import BusinessProfilePage from './components/OneHub/BusinessProfilePage.jsx';
import AccountPage from './components/OneHub/AccountPage.jsx';
import AdminDashboard from './components/OneHub/AdminDashboard.jsx';
import PartnerDashboard from './components/OneHub/PartnerDashboard.jsx';
import CollaboratorDashboard from './components/OneHub/CollaboratorDashboard.jsx';
import BlogPage from './components/OneHub/BlogPage.jsx';
import LiveSupportWidget from './components/OneHub/shared/LiveSupportWidget.jsx';
import { SITE_ORIGIN, SITE_TITLE_DEFAULT } from './config/siteConfig.js';

// Existing Preserved Dental Care Modules (100% Intact)
import MainLanding from './components/Website/MainLanding.jsx';
import VoucherGenerator from './components/VoucherGenerator.jsx';
import BookingPage from './components/BookingPage.jsx';
import ReceptionDesk from './components/Reception/ReceptionDesk.jsx';

function parseLocationToRoute() {
  const pathname = window.location.pathname || '/';
  const hash = window.location.hash || '';
  const search = window.location.search || (hash.includes('?') ? `?${hash.split('?')[1]}` : '');
  const params = new URLSearchParams(search);

  const ref = params.get('ref') || '';
  const service = params.get('service') || '';
  const category = params.get('category') || 'all';
  const serviceId = params.get('serviceId') || '';
  const businessParam = params.get('business') || params.get('slug') || '';

  if (pathname.startsWith('/chuyen-muc/')) {
    const catSlug = pathname.replace('/chuyen-muc/', '').split('/')[0] || 'dental-care';
    if (catSlug === 'dental-care' || catSlug === 'nha-khoa') {
      return { route: 'dental-vertical', slug: 'hh-dental', category: 'dental-care', ref, service, serviceId };
    }
    if (catSlug === 'hair-salon') {
      return { route: 'category-vertical', slug: 'new-hair-salon', category: 'new-hair-salon', ref, service, serviceId };
    }
    return { route: 'category-vertical', slug: '', category: catSlug, ref, service, serviceId };
  }
  if (
    pathname === '/new-hair-salon' ||
    pathname.startsWith('/new-hair-salon/') ||
    pathname === '/hair-salon' ||
    pathname.startsWith('/hair-salon/')
  ) {
    return { route: 'category-vertical', slug: 'new-hair-salon', category: 'new-hair-salon', ref, service, serviceId };
  }
  if (pathname === '/weight-control' || pathname.startsWith('/weight-control/')) {
    return { route: 'category-vertical', slug: '', category: 'weight-control', ref, service, serviceId };
  }
  if (pathname === '/studio' || pathname.startsWith('/studio/')) {
    return { route: 'category-vertical', slug: '', category: 'studio', ref, service, serviceId };
  }
  if (pathname === '/live-music' || pathname.startsWith('/live-music/')) {
    return { route: 'category-vertical', slug: '', category: 'live-music', ref, service, serviceId };
  }
  if (pathname === '/business-training' || pathname.startsWith('/business-training/')) {
    return { route: 'category-vertical', slug: '', category: 'business-training', ref, service, serviceId };
  }
  if (pathname.startsWith('/doanh-nghiep/')) {
    const slug = pathname.replace('/doanh-nghiep/', '').split('/')[0] || 'hh-dental';
    return { route: 'business-profile', slug, category, ref, service, serviceId };
  }
  if (pathname.includes('/dat-lich') || hash.includes('dat-lich')) {
    return { route: 'booking', slug: businessParam || '', category, ref, service, serviceId };
  }
  if (pathname.includes('/tao-voucher') || hash.includes('tao-voucher')) {
    return { route: 'generator', slug: '', category, ref, service, serviceId };
  }
  if (pathname.includes('/le-tan') || hash.includes('le-tan') || hash.includes('crm')) {
    return { route: 'reception', slug: '', category, ref, service, serviceId };
  }
  if (pathname.includes('/nha-khoa') || pathname.includes('/dental-care')) {
    return { route: 'dental-vertical', slug: 'hh-dental', category: 'dental-care', ref, service, serviceId };
  }
  if (pathname.includes('/kham-pha') || pathname.includes('/explore')) {
    return { route: 'explore', slug: '', category, ref, service, serviceId };
  }
  if (
    pathname.includes('/tai-khoan') ||
    pathname.includes('/login') ||
    pathname.includes('/register') ||
    pathname.includes('/profile') ||
    hash.includes('access_token=') ||
    hash.includes('type=recovery') ||
    hash.includes('error_description=')
  ) {
    return { route: 'account', slug: '', category, ref, service, serviceId };
  }
  if (pathname.startsWith('/blog/')) {
    const slug = pathname.replace('/blog/', '').split('/')[0] || '';
    return { route: slug ? 'blog-post' : 'blog', slug, category, ref, service, serviceId };
  }
  if (pathname === '/blog') {
    return { route: 'blog', slug: '', category, ref, service, serviceId };
  }
  if (pathname.includes('/quan-tri') || pathname.includes('/admin')) {
    return { route: 'admin', slug: '', category, ref, service, serviceId };
  }
  if (pathname.includes('/doi-tac') || pathname.includes('/partner-portal')) {
    return { route: 'partner-portal', slug: '', category, ref, service, serviceId };
  }
  if (pathname.includes('/cong-tac-vien') || pathname.includes('/collaborator')) {
    return { route: 'collaborator', slug: '', category, ref, service, serviceId };
  }

  return { route: 'home', slug: '', category: 'all', ref, service, serviceId };
}

function OneHubRouterShell() {
  const { categories, activeRefCode, setActiveRefCode, refreshEcosystem } = useOneHub();
  const [navState, setNavState] = useState(() => parseLocationToRoute());

  useEffect(() => {
    if (navState.ref) {
      setActiveRefCode(navState.ref);
    }
  }, [navState.ref, setActiveRefCode]);

  // Dynamic per-route Canonical URL, Open Graph URL & <title> for onetouch-toanmygroup.cloud
  useEffect(() => {
    const cleanPath = window.location.pathname === '/' ? '/' : window.location.pathname.replace(/\/+$/, '');
    const canonicalHref = `${SITE_ORIGIN}${cleanPath}`;

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalHref);

    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.setAttribute('content', canonicalHref);

    // BlogPage sets its own article-specific title; handle all other routes here
    if (navState.route !== 'blog' && navState.route !== 'blog-post') {
      const routeTitles = {
        home: SITE_TITLE_DEFAULT,
        'dental-vertical': 'Nha Khoa Toàn Mỹ · Chuyên khoa Răng Hàm Mặt | Toàn Mỹ Group',
        explore: 'Khám phá Dịch vụ & Đối tác Xác thực | Toàn Mỹ Group',
        booking: 'Đặt lịch hẹn Ưu tiên Trực tuyến | Toàn Mỹ Group',
        account: 'Đăng nhập & Tài khoản Thống nhất | Toàn Mỹ Group',
        generator: 'Tạo Thẻ QR Voucher 4K | Toàn Mỹ Group',
        reception: 'Quầy Lễ Tân CRM | Toàn Mỹ Group',
        admin: 'Quản trị Hệ thống | Toàn Mỹ Group',
        'partner-portal': 'Cổng Quản trị Thương hiệu (Brand) | Toàn Mỹ Group',
        collaborator: 'Hệ sinh thái Cộng tác viên | Toàn Mỹ Group',
      };
      if (navState.route === 'category-vertical') {
        const cat = categories.find((c) => c.slug === navState.category);
        document.title = cat
          ? `${cat.name} (${cat.nameVi}) | Toàn Mỹ Group`
          : SITE_TITLE_DEFAULT;
      } else {
        document.title = routeTitles[navState.route] || SITE_TITLE_DEFAULT;
      }
    }
  }, [navState.route, navState.category, navState.slug, categories]);

  useEffect(() => {
    const onPop = () => {
      const parsed = parseLocationToRoute();
      setNavState(parsed);
      if (parsed.ref) setActiveRefCode(parsed.ref);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, [setActiveRefCode]);

  const navigateTo = useCallback(
    (targetRoute, options = {}) => {
      // Map legacy Dental 'website' route smoothly
      const resolvedRoute = targetRoute === 'website' ? 'home' : targetRoute;
      const nextRef = options.ref !== undefined ? options.ref : activeRefCode;
      const nextService = options.service || '';
      const nextCategory = options.category || 'all';
      const nextSlug = options.slug || options.business || (resolvedRoute === 'booking' ? '' : 'hh-dental');
      const nextServiceId = options.serviceId || '';

      if (options.ref !== undefined) {
        setActiveRefCode(options.ref || '');
      }

      let path = '/';
      const qs = new URLSearchParams();
      if (nextRef) qs.set('ref', nextRef);

      if (resolvedRoute === 'category-vertical') {
        const directRootSlugs = ['new-hair-salon', 'weight-control', 'studio', 'live-music', 'business-training'];
        if (nextCategory === 'dental-care' || nextCategory === 'nha-khoa') {
          path = qs.toString() ? `/nha-khoa?${qs.toString()}` : '/nha-khoa';
        } else if (directRootSlugs.includes(nextCategory)) {
          path = qs.toString() ? `/${nextCategory}?${qs.toString()}` : `/${nextCategory}`;
        } else {
          path = qs.toString()
            ? `/chuyen-muc/${nextCategory}?${qs.toString()}`
            : `/chuyen-muc/${nextCategory}`;
        }
      } else if (resolvedRoute === 'explore') {
        if (nextCategory && nextCategory !== 'all') qs.set('category', nextCategory);
        path = qs.toString() ? `/kham-pha?${qs.toString()}` : '/kham-pha';
      } else if (resolvedRoute === 'business-profile') {
        if (nextServiceId) qs.set('serviceId', nextServiceId);
        path = qs.toString()
          ? `/doanh-nghiep/${nextSlug}?${qs.toString()}`
          : `/doanh-nghiep/${nextSlug}`;
      } else if (resolvedRoute === 'dental-vertical') {
        path = qs.toString() ? `/nha-khoa?${qs.toString()}` : '/nha-khoa';
      } else if (resolvedRoute === 'booking') {
        if (nextSlug) qs.set('business', nextSlug);
        if (nextService) qs.set('service', nextService);
        path = qs.toString() ? `/dat-lich?${qs.toString()}` : '/dat-lich';
      } else if (resolvedRoute === 'generator') {
        path = '/tao-voucher';
      } else if (resolvedRoute === 'reception') {
        path = '/le-tan';
      } else if (resolvedRoute === 'account') {
        const acctQs = new URLSearchParams();
        if (options.mode) acctQs.set('mode', options.mode);
        if (options.role) acctQs.set('role', options.role);
        path = acctQs.toString() ? `/tai-khoan?${acctQs.toString()}` : '/tai-khoan';
      } else if (resolvedRoute === 'blog-post') {
        path = nextSlug ? `/blog/${nextSlug}` : '/blog';
      } else if (resolvedRoute === 'blog') {
        path = '/blog';
      } else if (resolvedRoute === 'admin') {
        path = '/quan-tri';
      } else if (resolvedRoute === 'partner-portal') {
        path = '/doi-tac';
      } else if (resolvedRoute === 'collaborator') {
        path = '/cong-tac-vien';
      } else {
        path = qs.toString() ? `/?${qs.toString()}` : '/';
      }

      setNavState({
        route:
          resolvedRoute === 'category-vertical' &&
          (nextCategory === 'dental-care' || nextCategory === 'nha-khoa')
            ? 'dental-vertical'
            : resolvedRoute,
        slug: nextSlug,
        category: nextCategory,
        ref: nextRef,
        service: nextService,
        serviceId: nextServiceId,
      });

      window.history.pushState({}, '', path);
      window.scrollTo({ top: 0, behavior: 'auto' });
      refreshEcosystem();
    },
    [activeRefCode, setActiveRefCode, refreshEcosystem]
  );

  const activeCategorySlug =
    navState.route === 'dental-vertical' || navState.route === 'reception'
      ? 'dental-care'
      : navState.route === 'category-vertical'
        ? navState.category
        : '';

  const showCustomerLiveSupport =
    navState.route !== 'reception' &&
    navState.route !== 'admin' &&
    navState.route !== 'generator';

  const supportNode = showCustomerLiveSupport ? (
    <LiveSupportWidget
      currentRoute={navState.route}
      activeCategorySlug={activeCategorySlug}
      onNavigate={navigateTo}
    />
  ) : null;

  // Standalone full-screen vertical / operational views (Single unified OneHubHeader — no duplicate navbars!)
  if (navState.route === 'dental-vertical') {
    return (
      <div className="min-h-screen bg-[#090D14]">
        <OneHubHeader
          currentRoute={navState.route}
          activeCategorySlug={activeCategorySlug}
          onNavigate={navigateTo}
        />
        <MainLanding
          onNavigate={(r) => navigateTo(r === 'website' ? 'dental-vertical' : r)}
          onBookService={(srvName) => navigateTo('booking', { service: srvName })}
        />
        {supportNode}
      </div>
    );
  }

  if (navState.route === 'category-vertical') {
    return (
      <div className="min-h-screen bg-[#090D14]">
        <OneHubHeader
          currentRoute={navState.route}
          activeCategorySlug={activeCategorySlug}
          onNavigate={navigateTo}
        />
        <CategoryVerticalPage
          categorySlug={navState.category}
          initialServiceId={navState.serviceId}
          onNavigate={navigateTo}
        />
        {supportNode}
      </div>
    );
  }

  if (navState.route === 'generator') {
    return (
      <div className="bg-[#090D14] text-slate-100 min-h-screen flex flex-col">
        <OneHubHeader
          currentRoute={navState.route}
          activeCategorySlug={activeCategorySlug}
          onNavigate={navigateTo}
        />
        <div className="flex-1">
          <VoucherGenerator
            onNavigateToBooking={(ref) => navigateTo('booking', { ref })}
            onNavigateToWebsite={() => navigateTo('dental-vertical')}
            onNavigateToReception={() => navigateTo('reception')}
          />
        </div>
      </div>
    );
  }

  if (navState.route === 'booking') {
    return (
      <div className="min-h-screen bg-[#090D14]">
        <OneHubHeader
          currentRoute={navState.route}
          activeCategorySlug={activeCategorySlug}
          onNavigate={navigateTo}
        />
        <BookingPage
          initialRefCode={navState.ref || activeRefCode}
          initialService={navState.service}
          initialBusinessSlug={navState.slug}
          onBackToWebsite={() => navigateTo('home')}
          onGoToReception={() => navigateTo('reception')}
        />
        {supportNode}
      </div>
    );
  }

  if (navState.route === 'reception') {
    return (
      <div className="min-h-screen bg-[#090D14]">
        <OneHubHeader
          currentRoute={navState.route}
          activeCategorySlug={activeCategorySlug}
          onNavigate={navigateTo}
        />
        <ReceptionDesk
          onNavigateToWebsite={() => navigateTo('dental-vertical')}
          onNavigateToGenerator={() => navigateTo('generator')}
          onNavigateToBooking={() => navigateTo('booking')}
        />
      </div>
    );
  }

  // Standard Toàn Mỹ Group Ecosystem Shell (Synchronized with /tao-voucher dark glass aesthetic)
  return (
    <div className="min-h-screen flex flex-col bg-ambient-mesh text-slate-100 selection:bg-[#FF5722] selection:text-white">
      <OneHubHeader
        currentRoute={navState.route}
        activeCategorySlug={activeCategorySlug}
        onNavigate={navigateTo}
      />

      <main className="flex-1">
        {navState.route === 'home' && <OneHubHome onNavigate={navigateTo} />}
        {navState.route === 'explore' && (
          <ExplorePage initialCategory={navState.category} onNavigate={navigateTo} />
        )}
        {navState.route === 'business-profile' && (
          <BusinessProfilePage
            businessSlug={navState.slug}
            initialServiceId={navState.serviceId}
            onNavigate={navigateTo}
          />
        )}
        {navState.route === 'account' && <AccountPage onNavigate={navigateTo} />}
        {navState.route === 'admin' && <AdminDashboard onNavigate={navigateTo} />}
        {navState.route === 'partner-portal' && <PartnerDashboard onNavigate={navigateTo} />}
        {navState.route === 'collaborator' && <CollaboratorDashboard onNavigate={navigateTo} />}
        {(navState.route === 'blog' || navState.route === 'blog-post') && (
          <BlogPage
            postSlug={navState.route === 'blog-post' ? navState.slug : ''}
            onNavigate={navigateTo}
          />
        )}
      </main>

      <OneHubFooter onNavigate={navigateTo} />
      {supportNode}
    </div>
  );
}

export default function App() {
  return (
    <OneHubProvider>
      <OneHubRouterShell />
    </OneHubProvider>
  );
}
