import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import { OneHubProvider, useOneHub } from './context/OneHubContext.jsx';
import OneHubHeader from './components/OneHub/OneHubHeader.jsx';
import OneHubFooter from './components/OneHub/OneHubFooter.jsx';
import OneHubHome from './components/OneHub/OneHubHome.jsx';
import ExplorePage from './components/OneHub/ExplorePage.jsx';
import CategoryVerticalPage from './components/OneHub/CategoryVerticalPage.jsx';
import BusinessProfilePage from './components/OneHub/BusinessProfilePage.jsx';
import PartnerDashboard from './components/OneHub/PartnerDashboard.jsx';
import CollaboratorDashboard from './components/OneHub/CollaboratorDashboard.jsx';
import AccountPage from './components/OneHub/AccountPage.jsx';
import AdminDashboard from './components/OneHub/AdminDashboard.jsx';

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

  if (pathname.startsWith('/chuyen-muc/')) {
    const catSlug = pathname.replace('/chuyen-muc/', '').split('/')[0] || 'dental-care';
    if (catSlug === 'dental-care' || catSlug === 'nha-khoa') {
      return { route: 'dental-vertical', slug: 'hh-dental', category: 'dental-care', ref, service, serviceId };
    }
    return { route: 'category-vertical', slug: '', category: catSlug, ref, service, serviceId };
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
    return { route: 'booking', slug: 'hh-dental', category, ref, service, serviceId };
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
  if (pathname.includes('/doi-tac') || pathname.includes('/business-portal')) {
    return { route: 'partner-portal', slug: '', category, ref, service, serviceId };
  }
  if (pathname.includes('/cong-tac-vien') || pathname.includes('/collaborator')) {
    return { route: 'collaborator', slug: '', category, ref, service, serviceId };
  }
  if (pathname.includes('/tai-khoan') || pathname.includes('/login') || pathname.includes('/profile')) {
    return { route: 'account', slug: '', category, ref, service, serviceId };
  }
  if (pathname.includes('/quan-tri') || pathname.includes('/admin')) {
    return { route: 'admin', slug: '', category, ref, service, serviceId };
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

  useEffect(() => {
    const onPop = () => {
      const parsed = parseLocationToRoute();
      setNavState(parsed);
      if (parsed.ref) setActiveRefCode(parsed.ref);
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
      const nextSlug = options.slug || options.business || 'hh-dental';
      const nextServiceId = options.serviceId || '';

      if (options.ref !== undefined) {
        setActiveRefCode(options.ref || '');
      }

      let path = '/';
      const qs = new URLSearchParams();
      if (nextRef) qs.set('ref', nextRef);

      if (resolvedRoute === 'category-vertical') {
        const directRootSlugs = ['weight-control', 'studio', 'live-music', 'business-training'];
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
        if (nextService) qs.set('service', nextService);
        path = qs.toString() ? `/dat-lich?${qs.toString()}` : '/dat-lich';
      } else if (resolvedRoute === 'generator') {
        path = '/tao-voucher';
      } else if (resolvedRoute === 'reception') {
        path = '/le-tan';
      } else if (resolvedRoute === 'partner-portal') {
        path = '/doi-tac';
      } else if (resolvedRoute === 'collaborator') {
        path = '/cong-tac-vien';
      } else if (resolvedRoute === 'account') {
        path = '/tai-khoan';
      } else if (resolvedRoute === 'admin') {
        path = '/quan-tri';
      } else {
        path = qs.toString() ? `/?${qs.toString()}` : '/';
      }

      setNavState({
        route:
          resolvedRoute === 'category-vertical' && nextCategory === 'dental-care'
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

  // Standalone full-screen vertical / operational views (Preserved 100%)
  if (navState.route === 'dental-vertical') {
    return (
      <div>
        <div className="bg-zinc-950 text-white text-xs border-b border-white/10">
          <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-16 py-2 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="inline-flex items-center gap-1.5 font-medium text-white hover:text-zinc-300 whitespace-nowrap outline-none shrink-0"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Quay về ONE HUB</span>
            </button>
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-clean">
              {categories.map((cat) => {
                const isCurrent = cat.slug === 'dental-care';
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => navigateTo('category-vertical', { category: cat.slug })}
                    className={`inline-flex h-7 shrink-0 items-center rounded-full px-3 text-xs font-medium whitespace-nowrap outline-none transition-colors ${
                      isCurrent
                        ? 'bg-white text-zinc-950'
                        : 'bg-white/10 text-zinc-300 hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <MainLanding
          onNavigate={(r) => navigateTo(r === 'website' ? 'dental-vertical' : r)}
          onBookService={(srvName) => navigateTo('booking', { service: srvName })}
        />
      </div>
    );
  }

  if (navState.route === 'category-vertical') {
    return (
      <CategoryVerticalPage
        categorySlug={navState.category}
        initialServiceId={navState.serviceId}
        onNavigate={navigateTo}
      />
    );
  }

  if (navState.route === 'generator') {
    return (
      <div className="bg-[#090D14] text-slate-100 min-h-screen">
        <VoucherGenerator
          onNavigateToBooking={(ref) => navigateTo('booking', { ref })}
          onNavigateToWebsite={() => navigateTo('dental-vertical')}
          onNavigateToReception={() => navigateTo('reception')}
        />
      </div>
    );
  }

  if (navState.route === 'booking') {
    return (
      <BookingPage
        initialRefCode={navState.ref || activeRefCode}
        initialService={navState.service}
        onBackToWebsite={() => navigateTo('dental-vertical')}
        onGoToReception={() => navigateTo('reception')}
      />
    );
  }

  if (navState.route === 'reception') {
    return (
      <ReceptionDesk
        onNavigateToWebsite={() => navigateTo('dental-vertical')}
        onNavigateToGenerator={() => navigateTo('generator')}
        onNavigateToBooking={() => navigateTo('booking')}
      />
    );
  }

  // Standard ONE HUB Ecosystem Shell (Synchronized with /tao-voucher dark glass aesthetic)
  return (
    <div className="min-h-screen flex flex-col bg-ambient-mesh text-slate-100 selection:bg-[#FF5722] selection:text-white">
      <OneHubHeader currentRoute={navState.route} onNavigate={navigateTo} />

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
        {navState.route === 'partner-portal' && <PartnerDashboard onNavigate={navigateTo} />}
        {navState.route === 'collaborator' && <CollaboratorDashboard onNavigate={navigateTo} />}
        {navState.route === 'account' && <AccountPage onNavigate={navigateTo} />}
        {navState.route === 'admin' && <AdminDashboard onNavigate={navigateTo} />}
      </main>

      <OneHubFooter onNavigate={navigateTo} />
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
