import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Search, ArrowUpRight, RotateCcw } from 'lucide-react';
import { auth, testConnection } from './firebase';
import {
  AdCampaign,
  DirectoryListing,
  Language,
  ListingCategory,
} from './types';
import { TRANSLATIONS } from './data/i18n';
import { ALGERIA_WILAYAS, getWilayaLabel } from './data/wilayas';
import { ASSET_IMAGES, SEED_ADS, SEED_LISTINGS } from './data/seedCatalog';
import {
  fetchActiveAds,
  fetchPublishedListings,
  recordAnalyticsEvent,
} from './services/firestoreService';
import { ListingCard } from './components/ListingCard';
import { ListingDetailModal } from './components/ListingDetailModal';
import { PartnerSubmitModal } from './components/PartnerSubmitModal';
import { AdminDashboard } from './components/AdminDashboard';
import { ResilientImage } from './components/ResilientImage';

type ActiveView = 'home' | 'directory' | 'chairs' | 'admin';

export default function App() {
  const [lang, setLang] = useState<Language>('fr');
  const [view, setView] = useState<ActiveView>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [listings, setListings] = useState<DirectoryListing[]>([]);
  const [ads, setAds] = useState<AdCampaign[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ListingCategory>('all');
  const [selectedWilaya, setSelectedWilaya] = useState<string>('all');

  const [selectedListing, setSelectedListing] = useState<DirectoryListing | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  const t = TRANSLATIONS[lang];

  // Sync RTL/LTR direction and HTML lang
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Boot connection check & Auth gate
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadPublicDirectory = useCallback(async () => {
    setLoadingData(true);
    try {
      const [liveListings, liveAds] = await Promise.all([
        fetchPublishedListings(),
        fetchActiveAds(),
      ]);

      if (liveListings.length > 0) {
        setListings(liveListings);
      } else {
        setListings(
          SEED_LISTINGS.map((item, idx) => ({
            ...item,
            id: `seed_listing_${idx + 1}`,
            isSeedPreview: true,
          }))
        );
      }

      if (liveAds.length > 0) {
        setAds(liveAds);
      } else {
        setAds(
          SEED_ADS.map((ad, idx) => ({
            ...ad,
            id: `seed_ad_${idx + 1}`,
            isSeedPreview: true,
          }))
        );
      }
    } catch {
      // Fallback to curated directory if Firestore is unreachable
      setListings(
        SEED_LISTINGS.map((item, idx) => ({
          ...item,
          id: `seed_listing_${idx + 1}`,
          isSeedPreview: true,
        }))
      );
      setAds(
        SEED_ADS.map((ad, idx) => ({
          ...ad,
          id: `seed_ad_${idx + 1}`,
          isSeedPreview: true,
        }))
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadPublicDirectory();
  }, [loadPublicDirectory]);

  const handleNavCategory = (cat: ListingCategory) => {
    setView('directory');
    setSelectedCategory(cat);
    recordAnalyticsEvent({
      eventType: 'search_filter',
      targetId: `nav_${cat}`,
      category: cat,
      wilayaCode: selectedWilaya,
      language: lang,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDirectoryAll = () => {
    setView('directory');
    setSelectedCategory('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenChairsShowroom = () => {
    setView('chairs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterWilaya = (wilaya: string) => {
    setSelectedWilaya(wilaya);
    if (wilaya !== 'all') {
      recordAnalyticsEvent({
        eventType: 'search_filter',
        targetId: `wilaya_${wilaya}`,
        category: selectedCategory,
        wilayaCode: wilaya,
        language: lang,
      });
    }
  };

  const handleSelectListing = (listing: DirectoryListing) => {
    setSelectedListing(listing);
    recordAnalyticsEvent({
      eventType: 'listing_view',
      targetId: listing.id,
      category: listing.category,
      wilayaCode: listing.wilayaCode,
      language: lang,
    });
  };

  const handleRevealContact = (listing: DirectoryListing) => {
    recordAnalyticsEvent({
      eventType: 'contact_reveal',
      targetId: listing.id,
      category: listing.category,
      wilayaCode: listing.wilayaCode,
      language: lang,
    });
  };

  const handleAdClick = (ad: AdCampaign) => {
    recordAnalyticsEvent({
      eventType: 'ad_click',
      targetId: ad.id,
      category: ad.targetCategory,
      wilayaCode: ad.targetWilaya === 'all' ? 'all' : ad.targetWilaya,
      language: lang,
    });
    if (ad.linkedListingId) {
      const target = listings.find((l) => l.id === ad.linkedListingId);
      if (target) {
        setSelectedListing(target);
        return;
      }
    }
    if (ad.ctaUrl === '#chairs-showroom') {
      handleOpenChairsShowroom();
      return;
    }
    if (ad.ctaUrl === '#directory') {
      handleOpenDirectoryAll();
    }
  };

  // Filtered Directory Listings
  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedWilaya !== 'all') {
        const matchesPrimary = item.wilayaCode === selectedWilaya;
        const matchesCoverage = item.serviceWilayas?.includes(selectedWilaya);
        if (!matchesPrimary && !matchesCoverage) return false;
      }

      if (!q) return true;
      const hay = [
        item.name,
        item.wilayaName,
        item.wilayaCode,
        item.commune,
        item.address,
        item.descriptionFr,
        item.descriptionAr,
        item.descriptionEn,
        ...(item.productsFr || []),
        ...(item.productsAr || []),
        ...(item.productsEn || []),
        ...(item.chairs?.map((c) => `${c.modelName} ${c.brand}`) || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [listings, selectedCategory, selectedWilaya, searchQuery]);

  // All Dental Chairs Showroom Showcase
  const chairShowroomItems = useMemo(() => {
    const items: {
      chair: NonNullable<DirectoryListing['chairs']>[number];
      supplier: DirectoryListing;
    }[] = [];
    listings.forEach((listing) => {
      if (listing.category === 'supplier' && listing.hasDentalChairs && listing.chairs?.length) {
        listing.chairs.forEach((chair) => {
          items.push({ chair, supplier: listing });
        });
      }
    });
    return items;
  }, [listings]);

  // Active Hero & Directory Sponsored Ads
  const heroAd = useMemo(
    () => ads.find((a) => a.active && a.placement === 'hero_banner') || ads[0],
    [ads]
  );

  const directoryTopAd = useMemo(() => {
    return (
      ads.find(
        (a) =>
          a.active &&
          a.placement === 'directory_top' &&
          (a.targetCategory === 'all' || a.targetCategory === selectedCategory) &&
          (a.targetWilaya === 'all' || a.targetWilaya === selectedWilaya)
      ) ||
      ads.find((a) => a.active && a.placement === 'directory_top')
    );
  }, [ads, selectedCategory, selectedWilaya]);

  const getAdText = (ad: AdCampaign) => {
    const title =
      lang === 'ar'
        ? ad.titleAr || ad.titleFr
        : lang === 'en'
        ? ad.titleEn || ad.titleFr
        : ad.titleFr;
    const subtitle =
      lang === 'ar'
        ? ad.subtitleAr || ad.subtitleFr
        : lang === 'en'
        ? ad.subtitleEn || ad.subtitleFr
        : ad.subtitleFr;
    const cta =
      lang === 'ar'
        ? ad.ctaLabelAr || ad.ctaLabelFr || t.viewDetails
        : lang === 'en'
        ? ad.ctaLabelEn || ad.ctaLabelFr || t.viewDetails
        : ad.ctaLabelFr || t.viewDetails;
    return { title, subtitle, cta };
  };

  const activeSectionTitle =
    view === 'chairs'
      ? t.chairsGalleryTitle
      : view === 'admin'
      ? t.navAdmin
      : selectedCategory === 'supplier'
      ? t.catSupplier
      : selectedCategory === 'lab'
      ? t.catLab
      : selectedCategory === 'repair'
      ? t.catRepair
      : selectedCategory === 'waste'
      ? t.catWaste
      : selectedCategory === 'furniture'
      ? t.catFurniture
      : t.filterAllCategories;

  const backHomeLabel = lang === 'ar' ? 'الرئيسية' : lang === 'en' ? 'Home' : 'Accueil';

  const renderLangSwitcher = () => (
    <div
      className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100 rounded-md"
      role="group"
      aria-label="Language switcher"
    >
      {(
        [
          { code: 'fr', label: 'FR' },
          { code: 'ar', label: 'العربية' },
          { code: 'en', label: 'EN' },
        ] as { code: Language; label: string }[]
      ).map((item) => (
        <button
          key={item.code}
          type="button"
          onClick={() => setLang(item.code)}
          className={`px-2 py-0.5 text-[10px] leading-tight font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
            lang === item.code
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFB] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract (h-16 preserved) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand + compact language switcher stacked within h-16 */}
          <div className="flex flex-col items-start justify-center gap-1 shrink-0">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-lg font-bold tracking-tight leading-none text-slate-900 whitespace-nowrap shrink-0"
            >
              {t.brand}
            </a>
            {renderLangSwitcher()}
          </div>

          {/* Zone 2: concise single-line nav links with Accueil left of Fournisseurs */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => {
                setView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'home'
                  ? 'text-teal-700 font-semibold underline underline-offset-8'
                  : ''
              }`}
            >
              {backHomeLabel}
            </button>
            <button
              type="button"
              onClick={() => handleNavCategory('supplier')}
              className={`hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'directory' && selectedCategory === 'supplier'
                  ? 'text-teal-700 font-semibold underline underline-offset-8'
                  : ''
              }`}
            >
              {t.navSuppliers}
            </button>
            <button
              type="button"
              onClick={() => handleNavCategory('furniture')}
              className={`hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'directory' && selectedCategory === 'furniture'
                  ? 'text-teal-700 font-semibold underline underline-offset-8'
                  : ''
              }`}
            >
              {t.navFurniture}
            </button>
            <button
              type="button"
              onClick={() => handleNavCategory('lab')}
              className={`hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'directory' && selectedCategory === 'lab'
                  ? 'text-teal-700 font-semibold underline underline-offset-8'
                  : ''
              }`}
            >
              {t.navLabs}
            </button>
            <button
              type="button"
              onClick={() => handleNavCategory('repair')}
              className={`hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'directory' && selectedCategory === 'repair'
                  ? 'text-teal-700 font-semibold underline underline-offset-8'
                  : ''
              }`}
            >
              {t.navRepair}
            </button>
            <button
              type="button"
              onClick={() => handleNavCategory('waste')}
              className={`hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'directory' && selectedCategory === 'waste'
                  ? 'text-teal-700 font-semibold underline underline-offset-8'
                  : ''
              }`}
            >
              {t.navWaste}
            </button>
            <button
              type="button"
              onClick={() => {
                setView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-slate-900 hover:underline underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                view === 'admin'
                  ? 'text-teal-700 font-semibold underline underline-offset-8'
                  : ''
              }`}
            >
              {t.navAdmin}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setSubmitModalOpen(true)}
              className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              {t.ctaSubmit}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {/* VIEW 1: CLEAN SINGLE-SCREEN HERO HOME (no extra content below) */}
        {view === 'home' && (
          <section
            id="top"
            className="flex-1 bg-white flex flex-col justify-center"
          >
            <div className="max-w-[1280px] w-full mx-auto px-6 py-8 lg:py-12">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-slate-100">
                <p className="text-xs font-medium text-slate-600">{t.heroKicker}</p>

                <button
                  type="button"
                  onClick={() => setView('admin')}
                  className="lg:hidden px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {t.navAdmin}
                </button>
              </div>

              {/* Mobile quick category links */}
              <div className="flex lg:hidden flex-wrap items-center gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => handleNavCategory('supplier')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
                >
                  {t.navSuppliers}
                </button>
                <button
                  type="button"
                  onClick={() => handleNavCategory('furniture')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
                >
                  {t.navFurniture}
                </button>
                <button
                  type="button"
                  onClick={() => handleNavCategory('lab')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
                >
                  {t.navLabs}
                </button>
                <button
                  type="button"
                  onClick={() => handleNavCategory('repair')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
                >
                  {t.navRepair}
                </button>
                <button
                  type="button"
                  onClick={() => handleNavCategory('waste')}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
                >
                  {t.navWaste}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pt-8 lg:pt-10">
                <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
                  <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 leading-[1.15] text-balance">
                    {t.heroTitle}
                  </h1>
                  <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                    {t.heroSubtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleOpenChairsShowroom}
                      className="px-5 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      {t.heroCtaChairs}
                    </button>
                  </div>
                </div>

                {/* Hero Visual + Sponsored Ad Spotlight */}
                <div className="lg:col-span-6">
                  <div className="relative h-full min-h-[340px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                    <ResilientImage
                      src={heroAd?.imageUrl || ASSET_IMAGES.heroChair}
                      alt={heroAd ? getAdText(heroAd).title : t.brand}
                      fallbackTitle={t.brand}
                      className="w-full h-full lg:h-full object-cover"
                    />
                    {heroAd && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-6 text-white">
                        <p className="text-[11px] font-medium text-teal-200">
                          {t.sponsoredLabel} · {heroAd.advertiserName}
                        </p>
                        <p className="mt-1 text-base font-semibold leading-snug">
                          {getAdText(heroAd).title}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleAdClick(heroAd)}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-white underline underline-offset-4 hover:text-teal-200"
                        >
                          <span>{getAdText(heroAd).cta}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* SUB-VIEW WORKSPACE BAR (shown when in directory, chairs, or admin) */}
        {view !== 'home' && (
          <div className="bg-white border-b border-slate-200">
            <div className="max-w-[1280px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm">
                <button
                  type="button"
                  onClick={() => setView('home')}
                  className="text-slate-500 hover:text-slate-900 font-medium transition-colors"
                >
                  {backHomeLabel}
                </button>
                <span className="text-slate-300" aria-hidden="true">/</span>
                <span className="font-semibold text-slate-900">{activeSectionTitle}</span>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: ADMIN CONSOLE */}
        {view === 'admin' && (
          <AdminDashboard
            user={user}
            authReady={authReady}
            lang={lang}
            t={t}
            onDataUpdated={loadPublicDirectory}
            onBackToDirectory={() => setView('home')}
          />
        )}

        {/* VIEW 3: DIRECTORY CONTENT (Suppliers / Labs / Repair / Waste / All) */}
        {view === 'directory' && (
          <section id="directory" className="max-w-[1280px] w-full mx-auto px-6 py-10 space-y-8">
            {/* Interactive Filter Toolbar */}
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
                {/* Search Input */}
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.filterSearchPlaceholder}
                    className="w-full ps-10 pe-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>

                {/* Wilaya Selector (All 58 Wilayas) & Reset */}
                <div className="lg:w-80 flex items-center gap-2">
                  <select
                    value={selectedWilaya}
                    onChange={(e) => handleFilterWilaya(e.target.value)}
                    aria-label={t.fieldWilaya}
                    className="flex-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                  >
                    <option value="all">{t.filterAllWilayas}</option>
                    {ALGERIA_WILAYAS.map((w) => (
                      <option key={w.code} value={w.code}>
                        {w.code} — {lang === 'ar' ? w.nameAr : lang === 'en' ? w.nameEn : w.nameFr}
                      </option>
                    ))}
                  </select>

                  {(selectedWilaya !== 'all' || searchQuery) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWilaya('all');
                        setSearchQuery('');
                      }}
                      aria-label={t.filterReset}
                      className="p-2.5 text-slate-500 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 shrink-0"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Sponsored Ad Banner Slot (Directory Top) */}
            {directoryTopAd && (
              <div className="bg-[#cee1ff] border-2 border-[#ea5518] rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center">
                <div className="md:col-span-4 aspect-[16/9] md:aspect-[4/3] bg-slate-100 h-full">
                  <ResilientImage
                    src={directoryTopAd.imageUrl || ASSET_IMAGES.wasteCenter}
                    alt={getAdText(directoryTopAd).title}
                    fallbackTitle={directoryTopAd.advertiserName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="md:col-span-8 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-teal-800">
                      {t.sponsoredLabel} · {directoryTopAd.advertiserName}
                    </p>
                    <h3 className="text-lg font-bold text-slate-900">
                      {getAdText(directoryTopAd).title}
                    </h3>
                    {getAdText(directoryTopAd).subtitle && (
                      <p className="text-sm text-slate-600">
                        {getAdText(directoryTopAd).subtitle}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAdClick(directoryTopAd)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{getAdText(directoryTopAd).cta}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Results Grid */}
            {loadingData ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-96 bg-white border border-slate-200 rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
                <h3 className="text-lg font-semibold text-slate-900">{t.noResultsTitle}</h3>
                <p className="text-sm text-slate-600">{t.noResultsDesc}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedWilaya('all');
                    setSearchQuery('');
                  }}
                  className="mt-2 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800"
                >
                  {t.filterReset}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListings.map((item) => (
                  <ListingCard
                    key={item.id}
                    listing={item}
                    lang={lang}
                    t={t}
                    onSelect={handleSelectListing}
                    onRevealContact={handleRevealContact}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* VIEW 4: DEDICATED DENTAL CHAIRS SHOWROOM */}
        {view === 'chairs' && (
          <section id="chairs-showroom" className="max-w-[1280px] w-full mx-auto px-6 py-10 space-y-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-bold text-slate-900">{t.chairsGalleryTitle}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.chairsGallerySubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {chairShowroomItems.map(({ chair, supplier }, idx) => (
                <div
                  key={`${supplier.id}_${idx}`}
                  className="border-2 border-teal-700/45 rounded-xl overflow-hidden bg-[#E8F4F2] flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:border-teal-700"
                >
                  <div className="aspect-[4/3] bg-slate-100 border-b border-teal-700/20">
                    <ResilientImage
                      src={chair.imageUrl}
                      alt={chair.modelName}
                      fallbackTitle={chair.modelName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <p className="text-xs text-slate-500">
                      {chair.brand} · {getWilayaLabel(supplier.wilayaCode, lang)}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">
                      {chair.modelName}
                    </h3>
                    <p className="mt-1 text-sm font-mono font-semibold text-teal-800 tabular-nums">
                      {chair.priceDzd}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      {supplier.name} · {chair.warranty}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSelectListing(supplier)}
                      className="mt-auto pt-4 text-start text-xs font-medium text-teal-800 hover:underline underline-offset-4"
                    >
                      {t.viewDetails} →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {view !== 'home' && (
        <footer className="bg-white border-t border-slate-200 py-8">
          <div className="max-w-[1280px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>{t.footerNote}</p>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="hover:text-slate-900 transition-colors"
              >
                {t.ctaSubmit}
              </button>
              <button
                type="button"
                onClick={() => {
                  setView('admin');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-slate-900 transition-colors"
              >
                {t.navAdmin}
              </button>
            </div>
          </div>
        </footer>
      )}

      <ListingDetailModal
        listing={selectedListing}
        lang={lang}
        t={t}
        onClose={() => setSelectedListing(null)}
      />

      <PartnerSubmitModal
        open={submitModalOpen}
        lang={lang}
        t={t}
        onClose={() => setSubmitModalOpen(false)}
      />
    </div>
  );
}
