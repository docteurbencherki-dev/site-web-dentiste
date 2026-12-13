import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  BarChart3,
  Megaphone,
  Building2,
  Inbox,
  Shield,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  Check,
  X,
  Database,
  Settings,
} from 'lucide-react';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider } from '../firebase';
import {
  AdCampaign,
  AdPlacement,
  AdminUserRecord,
  AnalyticsEventRecord,
  DentalChair,
  DirectoryListing,
  Language,
  ListingCategory,
  PartnerSubmission,
  SiteAdSettings,
} from '../types';
import { Translations } from '../data/i18n';
import { ALGERIA_WILAYAS } from '../data/wilayas';
import { ASSET_IMAGES } from '../data/seedCatalog';
import {
  DEFAULT_AD_SETTINGS,
  addAdminUser,
  approveSubmissionAndPublish,
  checkIsAdminUser,
  fetchAdminUsers,
  fetchAllAdsForAdmin,
  fetchAllListingsForAdmin,
  fetchAnalyticsForAdmin,
  fetchSiteAdSettings,
  fetchSubmissionsForAdmin,
  removeAdCampaign,
  removeAdminUser,
  removeListing,
  saveAdCampaign,
  saveListing,
  saveSiteAdSettings,
  seedInitialCatalogToFirestore,
  updateSubmissionStatus,
} from '../services/firestoreService';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  lang: Language;
  t: Translations;
  onDataUpdated: () => void;
  onBackToDirectory: () => void;
}

type AdminTab = 'analytics' | 'ads' | 'listings' | 'submissions' | 'settings' | 'access';

const IMAGE_PRESETS = [
  { label: 'Fauteuil Showroom', url: ASSET_IMAGES.heroChair },
  { label: 'Fauteuil EuroDent', url: ASSET_IMAGES.europeanChair },
  { label: 'Fauteuil Ergo', url: ASSET_IMAGES.compactChair },
  { label: 'Labo CAD/CAM', url: ASSET_IMAGES.dentalLab },
  { label: 'Atelier SAV', url: ASSET_IMAGES.repairBench },
  { label: 'Centre DASRI', url: ASSET_IMAGES.wasteCenter },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  authReady,
  lang,
  t,
  onDataUpdated,
  onBackToDirectory,
}) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [loading, setLoading] = useState(false);
  const [statusBanner, setStatusBanner] = useState('');

  const [listings, setListings] = useState<DirectoryListing[]>([]);
  const [ads, setAds] = useState<AdCampaign[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsEventRecord[]>([]);
  const [submissions, setSubmissions] = useState<PartnerSubmission[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [adSettings, setAdSettings] = useState<SiteAdSettings>(DEFAULT_AD_SETTINGS);

  // Ad Form State
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [showAdForm, setShowAdForm] = useState(false);
  const [adTitleFr, setAdTitleFr] = useState('');
  const [adTitleAr, setAdTitleAr] = useState('');
  const [adTitleEn, setAdTitleEn] = useState('');
  const [adSubtitleFr, setAdSubtitleFr] = useState('');
  const [adAdvertiser, setAdAdvertiser] = useState('');
  const [adPlacement, setAdPlacement] = useState<AdPlacement>('directory_top');
  const [adTargetCat, setAdTargetCat] = useState<'all' | ListingCategory>('all');
  const [adTargetWilaya, setAdTargetWilaya] = useState('all');
  const [adImageUrl, setAdImageUrl] = useState(ASSET_IMAGES.europeanChair);
  const [adCtaFr, setAdCtaFr] = useState('Découvrir l’offre');
  const [adCtaUrl, setAdCtaUrl] = useState('#directory');
  const [adPriority, setAdPriority] = useState(80);
  const [adActive, setAdActive] = useState(true);

  // Listing Form State
  const [editingListingId, setEditingListingId] = useState<string | null>(null);
  const [showListingForm, setShowListingForm] = useState(false);
  const [lstCat, setLstCat] = useState<ListingCategory>('supplier');
  const [lstName, setLstName] = useState('');
  const [lstWilaya, setLstWilaya] = useState('16');
  const [lstCommune, setLstCommune] = useState('');
  const [lstAddress, setLstAddress] = useState('');
  const [lstPhone, setLstPhone] = useState('');
  const [lstWhatsapp, setLstWhatsapp] = useState('');
  const [lstEmail, setLstEmail] = useState('');
  const [lstCoords, setLstCoords] = useState('');
  const [lstDescFr, setLstDescFr] = useState('');
  const [lstDescAr, setLstDescAr] = useState('');
  const [lstDescEn, setLstDescEn] = useState('');
  const [lstProductsFr, setLstProductsFr] = useState('');
  const [lstCertifications, setLstCertifications] = useState('');
  const [lstHasChairs, setLstHasChairs] = useState(false);
  const [lstChairs, setLstChairs] = useState<DentalChair[]>([]);
  const [lstVerified, setLstVerified] = useState(true);
  const [lstFeatured, setLstFeatured] = useState(false);
  const [lstStatus, setLstStatus] = useState<'published' | 'draft' | 'archived'>('published');

  // Admin Access Form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!authReady) return;
      if (!user) {
        if (active) {
          setIsAdmin(false);
          setCheckingRole(false);
        }
        return;
      }
      setCheckingRole(true);
      try {
        const ok = await checkIsAdminUser(user.uid, user.email, user.emailVerified);
        if (active) setIsAdmin(ok);
      } catch {
        if (active) setIsAdmin(false);
      } finally {
        if (active) setCheckingRole(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [lstRes, adRes, evRes, subRes, admRes, settingsRes] = await Promise.all([
        fetchAllListingsForAdmin(),
        fetchAllAdsForAdmin(),
        fetchAnalyticsForAdmin(),
        fetchSubmissionsForAdmin(),
        fetchAdminUsers(),
        fetchSiteAdSettings(),
      ]);
      setListings(lstRes);
      setAds(adRes);
      setAnalytics(evRes);
      setSubmissions(subRes);
      setAdminUsers(admRes);
      setAdSettings(settingsRes);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadAllAdminData();
    }
  }, [isAdmin, loadAllAdminData]);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setStatusBanner(err instanceof Error ? err.message : 'Erreur de connexion');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAdmin(false);
  };

  const handleSeedCatalog = async () => {
    setLoading(true);
    try {
      await seedInitialCatalogToFirestore();
      setStatusBanner(t.adminSeedingDone);
      await loadAllAdminData();
      onDataUpdated();
    } finally {
      setLoading(false);
    }
  };

  // Aggregated Analytics Metrics
  const stats = useMemo(() => {
    const adImpressionsFromAds = ads.reduce((sum, a) => sum + (a.impressions || 0), 0);
    const adClicksFromAds = ads.reduce((sum, a) => sum + (a.clicks || 0), 0);
    const eventImpressions = analytics.filter(
      (e) => e.eventType === 'directory_view' || e.eventType === 'ad_impression'
    ).length;
    const eventAdClicks = analytics.filter((e) => e.eventType === 'ad_click').length;
    const contactReveals =
      analytics.filter((e) => e.eventType === 'contact_reveal').length +
      listings.reduce((sum, l) => sum + (l.contactClicksCount || 0), 0);

    const totalImpressions = adImpressionsFromAds + eventImpressions;
    const totalClicks = adClicksFromAds + eventAdClicks;
    const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : '0.0';
    const publishedCount = listings.filter((l) => l.status === 'published').length;
    const pendingSubs = submissions.filter((s) => s.status === 'pending').length;

    const byCategory: Record<ListingCategory, number> = {
      supplier: 0,
      lab: 0,
      repair: 0,
      waste: 0,
      furniture: 0,
      formation: 0,
    };
    listings.forEach((l) => {
      byCategory[l.category] += l.viewsCount || 1;
    });
    analytics.forEach((e) => {
      if (e.category !== 'all') {
        byCategory[e.category] = (byCategory[e.category] || 0) + 1;
      }
    });

    const wilayaCounts: Record<string, number> = {};
    listings.forEach((l) => {
      wilayaCounts[l.wilayaCode] = (wilayaCounts[l.wilayaCode] || 0) + 1;
    });
    analytics.forEach((e) => {
      if (e.wilayaCode && e.wilayaCode !== 'all') {
        wilayaCounts[e.wilayaCode] = (wilayaCounts[e.wilayaCode] || 0) + 1;
      }
    });
    const topWilayas = Object.entries(wilayaCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const langCounts: Record<Language, number> = { fr: 0, ar: 0, en: 0 };
    analytics.forEach((e) => {
      if (e.language in langCounts) langCounts[e.language] += 1;
    });

    return {
      totalImpressions,
      totalClicks,
      ctr,
      contactReveals,
      publishedCount,
      pendingSubs,
      byCategory,
      topWilayas,
      langCounts,
    };
  }, [ads, analytics, listings, submissions]);

  // Ad Form Handlers
  const openNewAdForm = () => {
    setEditingAdId(null);
    setAdTitleFr('');
    setAdTitleAr('');
    setAdTitleEn('');
    setAdSubtitleFr('');
    setAdAdvertiser('');
    setAdPlacement('directory_top');
    setAdTargetCat('all');
    setAdTargetWilaya('all');
    setAdImageUrl(ASSET_IMAGES.europeanChair);
    setAdCtaFr('Découvrir');
    setAdCtaUrl('#directory');
    setAdPriority(80);
    setAdActive(true);
    setShowAdForm(true);
  };

  const openEditAdForm = (ad: AdCampaign) => {
    setEditingAdId(ad.id);
    setAdTitleFr(ad.titleFr);
    setAdTitleAr(ad.titleAr || '');
    setAdTitleEn(ad.titleEn || '');
    setAdSubtitleFr(ad.subtitleFr || '');
    setAdAdvertiser(ad.advertiserName);
    setAdPlacement(ad.placement);
    setAdTargetCat(ad.targetCategory);
    setAdTargetWilaya(ad.targetWilaya);
    setAdImageUrl(ad.imageUrl || ASSET_IMAGES.europeanChair);
    setAdCtaFr(ad.ctaLabelFr || 'Découvrir');
    setAdCtaUrl(ad.ctaUrl || '#directory');
    setAdPriority(ad.priority);
    setAdActive(ad.active);
    setShowAdForm(true);
  };

  const handleSaveAd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveAdCampaign(
        {
          titleFr: adTitleFr,
          titleAr: adTitleAr,
          titleEn: adTitleEn,
          subtitleFr: adSubtitleFr,
          advertiserName: adAdvertiser,
          placement: adPlacement,
          targetCategory: adTargetCat,
          targetWilaya: adTargetWilaya,
          imageUrl: adImageUrl,
          ctaLabelFr: adCtaFr,
          ctaUrl: adCtaUrl,
          priority: adPriority,
          active: adActive,
        },
        editingAdId || undefined
      );
      setShowAdForm(false);
      await loadAllAdminData();
      onDataUpdated();
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAdStatus = async (ad: AdCampaign) => {
    setLoading(true);
    try {
      await saveAdCampaign({ ...ad, active: !ad.active }, ad.id);
      await loadAllAdminData();
      onDataUpdated();
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAd = async (adId: string) => {
    setLoading(true);
    try {
      await removeAdCampaign(adId);
      await loadAllAdminData();
      onDataUpdated();
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAdSetting = async (
    patch: Partial<Pick<SiteAdSettings, 'adsEnabled' | 'showHeroAd' | 'showDirectoryAd'>>
  ) => {
    const next: SiteAdSettings = {
      ...adSettings,
      ...patch,
    };
    setAdSettings(next);
    setLoading(true);
    try {
      await saveSiteAdSettings({
        adsEnabled: next.adsEnabled,
        showHeroAd: next.showHeroAd,
        showDirectoryAd: next.showDirectoryAd,
      });
      setStatusBanner(t.adSettingsSaved);
      onDataUpdated();
    } finally {
      setLoading(false);
    }
  };

  // Listing Form Handlers
  const openNewListingForm = () => {
    setEditingListingId(null);
    setLstCat('supplier');
    setLstName('');
    setLstWilaya('16');
    setLstCommune('');
    setLstAddress('');
    setLstPhone('');
    setLstWhatsapp('');
    setLstEmail('');
    setLstCoords('');
    setLstDescFr('');
    setLstDescAr('');
    setLstDescEn('');
    setLstProductsFr('');
    setLstCertifications('');
    setLstHasChairs(false);
    setLstChairs([]);
    setLstVerified(true);
    setLstFeatured(false);
    setLstStatus('published');
    setShowListingForm(true);
  };

  const openEditListingForm = (item: DirectoryListing) => {
    setEditingListingId(item.id);
    setLstCat(item.category);
    setLstName(item.name);
    setLstWilaya(item.wilayaCode);
    setLstCommune(item.commune || '');
    setLstAddress(item.address);
    setLstPhone(item.phone);
    setLstWhatsapp(item.whatsapp || '');
    setLstEmail(item.email || '');
    setLstCoords(item.coordinates || '');
    setLstDescFr(item.descriptionFr);
    setLstDescAr(item.descriptionAr || '');
    setLstDescEn(item.descriptionEn || '');
    setLstProductsFr((item.productsFr || []).join(', '));
    setLstCertifications(item.certifications || '');
    setLstHasChairs(item.hasDentalChairs);
    setLstChairs(item.chairs || []);
    setLstVerified(item.verified);
    setLstFeatured(item.featured);
    setLstStatus(item.status);
    setShowListingForm(true);
  };

  const handleAddChairSlot = () => {
    if (lstChairs.length >= 6) return;
    setLstHasChairs(true);
    setLstChairs([
      ...lstChairs,
      {
        modelName: '',
        brand: '',
        priceDzd: '',
        imageUrl: ASSET_IMAGES.europeanChair,
        warranty: '24 mois',
        origin: 'UE',
      },
    ]);
  };

  const handleUpdateChairSlot = (index: number, patch: Partial<DentalChair>) => {
    setLstChairs((prev) => prev.map((c, i) => (i === index ? { ...c, ...patch } : c)));
  };

  const handleRemoveChairSlot = (index: number) => {
    setLstChairs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const wilayaObj = ALGERIA_WILAYAS.find((w) => w.code === lstWilaya);
      await saveListing(
        {
          category: lstCat,
          name: lstName,
          wilayaCode: lstWilaya,
          wilayaName: wilayaObj?.nameFr || lstWilaya,
          commune: lstCommune,
          address: lstAddress,
          phone: lstPhone,
          whatsapp: lstWhatsapp,
          email: lstEmail,
          coordinates: lstCoords,
          descriptionFr: lstDescFr,
          descriptionAr: lstDescAr,
          descriptionEn: lstDescEn,
          productsFr: lstProductsFr
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          certifications: lstCertifications,
          hasDentalChairs: lstHasChairs || lstChairs.length > 0,
          chairs: lstChairs.filter((c) => c.modelName.trim().length > 0),
          verified: lstVerified,
          featured: lstFeatured,
          status: lstStatus,
        },
        editingListingId || undefined
      );
      setShowListingForm(false);
      await loadAllAdminData();
      onDataUpdated();
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteListing = async (id: string) => {
    setLoading(true);
    try {
      await removeListing(id);
      await loadAllAdminData();
      onDataUpdated();
    } finally {
      setLoading(false);
    }
  };

  const handleApproveSubmission = async (sub: PartnerSubmission) => {
    setLoading(true);
    try {
      await approveSubmissionAndPublish(sub);
      await loadAllAdminData();
      onDataUpdated();
    } finally {
      setLoading(false);
    }
  };

  const handleRejectSubmission = async (subId: string) => {
    setLoading(true);
    try {
      await updateSubmissionStatus(subId, 'rejected');
      await loadAllAdminData();
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
    setLoading(true);
    try {
      await addAdminUser(newAdminUid.trim(), newAdminEmail.trim(), newAdminName.trim());
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      await loadAllAdminData();
    } finally {
      setLoading(false);
    }
  };

  if (checkingRole || !authReady) {
    return (
      <section className="max-w-5xl mx-auto px-6 py-16 text-center text-sm text-slate-600">
        Vérification des accès administrateur...
      </section>
    );
  }

  if (!user || !isAdmin) {
    return (
      <section className="max-w-xl mx-auto px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5">
          <Shield className="w-10 h-10 text-teal-700 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-900">{t.adminTitle}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t.adminSignInPrompt}</p>

          {user && !isAdmin && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
              {t.adminUnauthorized} ({user.email})
            </div>
          )}

          {statusBanner && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              {statusBanner}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="px-5 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
            >
              {t.adminSignInGoogle}
            </button>
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                {t.adminSignOut}
              </button>
            )}
            <button
              type="button"
              onClick={onBackToDirectory}
              className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              {t.heroCtaExplore}
            </button>
          </div>
        </div>
      </section>
    );
  }

  const maxCatVal = Math.max(1, ...Object.values(stats.byCategory));
  const maxWilayaVal = Math.max(1, ...stats.topWilayas.map(([, v]) => v));

  return (
    <section className="max-w-[1280px] mx-auto px-6 py-10 space-y-8">
      {/* Top Admin Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.adminTitle}</h1>
          <p className="mt-1 text-sm text-slate-600">{t.adminSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {listings.length === 0 && (
            <button
              type="button"
              onClick={handleSeedCatalog}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Database className="w-4 h-4" />
              {t.adminSeedCatalog}
            </button>
          )}
          <span className="text-xs font-mono text-slate-600">{user.email}</span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.adminSignOut}
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="px-4 py-3 bg-teal-50 border border-teal-200 rounded-lg text-sm text-teal-900 flex items-center justify-between">
          <span>{statusBanner}</span>
          <button type="button" onClick={() => setStatusBanner('')} className="text-xs underline">
            OK
          </button>
        </div>
      )}

      {/* Segmented Workspace Navigation */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {(
          [
            { id: 'analytics', label: t.adminTabAnalytics, icon: BarChart3 },
            { id: 'ads', label: t.adminTabAds, icon: Megaphone },
            { id: 'listings', label: t.adminTabListings, icon: Building2 },
            { id: 'submissions', label: `${t.adminTabSubmissions} (${stats.pendingSubs})`, icon: Inbox },
            { id: 'settings', label: t.adminTabSettings, icon: Settings },
            ...(user.email === BOOTSTRAPPED_ADMIN_EMAIL
              ? [{ id: 'access' as const, label: t.adminTabAccess, icon: Shield }]
              : []),
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: t.statImpressions, value: stats.totalImpressions.toLocaleString() },
              { label: t.statAdClicks, value: stats.totalClicks.toLocaleString() },
              { label: t.statCtr, value: `${stats.ctr}%` },
              { label: t.statContactReveals, value: stats.contactReveals.toLocaleString() },
              { label: t.statPublishedListings, value: stats.publishedCount.toLocaleString() },
              { label: t.statPendingSubmissions, value: stats.pendingSubs.toLocaleString() },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs text-slate-500">{kpi.label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* By Category */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">{t.chartByCategory}</h3>
              <div className="space-y-3">
                {(
                  [
                    ['supplier', t.catSupplier],
                    ['furniture', t.catFurniture],
                    ['lab', t.catLab],
                    ['repair', t.catRepair],
                    ['waste', t.catWaste],
                    ['formation', t.catFormation],
                  ] as [ListingCategory, string][]
                ).map(([cat, label]) => {
                  const val = stats.byCategory[cat] || 0;
                  const pct = Math.round((val / maxCatVal) * 100);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-700">{label}</span>
                        <span className="font-mono text-slate-900 tabular-nums">{val}</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-700 rounded-full"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Wilayas */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">{t.chartByWilaya}</h3>
              {stats.topWilayas.length === 0 ? (
                <p className="text-xs text-slate-500">Aucune donnée par wilaya enregistrée.</p>
              ) : (
                <div className="space-y-3">
                  {stats.topWilayas.map(([code, val]) => {
                    const w = ALGERIA_WILAYAS.find((item) => item.code === code);
                    const pct = Math.round((val / maxWilayaVal) * 100);
                    return (
                      <div key={code} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-700">
                            {code} · {lang === 'ar' ? w?.nameAr : w?.nameFr || code}
                          </span>
                          <span className="font-mono text-slate-900 tabular-nums">{val}</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-slate-800 rounded-full"
                            style={{ width: `${Math.max(6, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Language Distribution */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">{t.chartByLanguage}</h3>
              <div className="space-y-3">
                {(
                  [
                    ['fr', 'Français (FR)'],
                    ['ar', 'العربية (AR)'],
                    ['en', 'English (EN)'],
                  ] as [Language, string][]
                ).map(([lCode, lLabel]) => {
                  const val = stats.langCounts[lCode] || 0;
                  const totalLang =
                    stats.langCounts.fr + stats.langCounts.ar + stats.langCounts.en || 1;
                  const pct = Math.round((val / totalLang) * 100);
                  return (
                    <div key={lCode} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-700">{lLabel}</span>
                        <span className="font-mono text-slate-900 tabular-nums">
                          {val} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-600 rounded-full"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ADS MANAGER */}
      {activeTab === 'ads' && (
        <div className="space-y-6">
          {/* Quick Global Ad Visibility Control */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{t.adSettingsTitle}</h3>
              <p className="text-xs text-slate-600 mt-0.5">{t.adSettingsSubtitle}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`text-xs font-medium px-2.5 py-1 rounded-md ${
                  adSettings.adsEnabled
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {adSettings.adsEnabled ? t.adVisibleBadge : t.adHiddenBadge}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={adSettings.adsEnabled}
                aria-label={t.adMasterToggleLabel}
                disabled={loading}
                onClick={() => handleToggleAdSetting({ adsEnabled: !adSettings.adsEnabled })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  adSettings.adsEnabled ? 'bg-teal-700' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    adSettings.adsEnabled
                      ? lang === 'ar'
                        ? '-translate-x-6'
                        : 'translate-x-6'
                      : lang === 'ar'
                      ? '-translate-x-1'
                      : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">{t.adminTabAds}</h2>
            <button
              type="button"
              onClick={openNewAdForm}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {t.adNewCampaign}
            </button>
          </div>

          {showAdForm && (
            <form
              onSubmit={handleSaveAd}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h3 className="text-base font-semibold text-slate-900">
                {editingAdId ? t.adEditCampaign : t.adNewCampaign}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Titre (FR) *
                  </label>
                  <input
                    required
                    value={adTitleFr}
                    onChange={(e) => setAdTitleFr(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    العنوان (AR)
                  </label>
                  <input
                    dir="rtl"
                    value={adTitleAr}
                    onChange={(e) => setAdTitleAr(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Title (EN)
                  </label>
                  <input
                    value={adTitleEn}
                    onChange={(e) => setAdTitleEn(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Annonceur *
                  </label>
                  <input
                    required
                    value={adAdvertiser}
                    onChange={(e) => setAdAdvertiser(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Sous-titre (FR)
                  </label>
                  <input
                    value={adSubtitleFr}
                    onChange={(e) => setAdSubtitleFr(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.adPlacement}
                  </label>
                  <select
                    value={adPlacement}
                    onChange={(e) => setAdPlacement(e.target.value as AdPlacement)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="hero_banner">Hero Banner</option>
                    <option value="directory_top">Directory Top</option>
                    <option value="featured_chair">Featured Chair</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Cible Filière
                  </label>
                  <select
                    value={adTargetCat}
                    onChange={(e) => setAdTargetCat(e.target.value as 'all' | ListingCategory)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="all">Toutes filières</option>
                    <option value="supplier">{t.catSupplier}</option>
                    <option value="furniture">{t.catFurniture}</option>
                    <option value="lab">{t.catLab}</option>
                    <option value="repair">{t.catRepair}</option>
                    <option value="waste">{t.catWaste}</option>
                    <option value="formation">{t.catFormation}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Cible Wilaya
                  </label>
                  <select
                    value={adTargetWilaya}
                    onChange={(e) => setAdTargetWilaya(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="all">58 Wilayas</option>
                    {ALGERIA_WILAYAS.map((w) => (
                      <option key={w.code} value={w.code}>
                        {w.code} — {w.nameFr}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Priorité (0-1000)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={1000}
                    value={adPriority}
                    onChange={(e) => setAdPriority(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Visuel prédéfini / URL image
                  </label>
                  <select
                    value={adImageUrl}
                    onChange={(e) => setAdImageUrl(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {IMAGE_PRESETS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Bouton CTA (FR)
                  </label>
                  <input
                    value={adCtaFr}
                    onChange={(e) => setAdCtaFr(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Lien / Ancre CTA
                  </label>
                  <input
                    value={adCtaUrl}
                    onChange={(e) => setAdCtaUrl(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adActive}
                  onChange={(e) => setAdActive(e.target.checked)}
                />
                <span>{t.adActive}</span>
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAdForm(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
                >
                  {t.saveBtn}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Campagne / Annonceur</th>
                  <th className="px-4 py-3 font-medium">{t.adPlacement}</th>
                  <th className="px-4 py-3 font-medium">Cible</th>
                  <th className="px-4 py-3 font-medium text-right">Impressions</th>
                  <th className="px-4 py-3 font-medium text-right">Clics</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-500">
                      Aucune campagne publicitaire enregistrée dans Firestore.
                    </td>
                  </tr>
                ) : (
                  ads.map((ad) => (
                    <tr key={ad.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900 line-clamp-1">{ad.titleFr}</p>
                        <p className="text-xs text-slate-500">{ad.advertiserName}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-slate-600">
                        {ad.placement}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {ad.targetCategory} · {ad.targetWilaya}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {ad.impressions}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {ad.clicks}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleAdStatus(ad)}
                          className={`text-xs font-medium px-2.5 py-1 rounded-md ${
                            ad.active
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ad.active ? t.adActive : t.adPaused}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditAdForm(ad)}
                          className="p-1.5 text-slate-500 hover:text-slate-900"
                          aria-label="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAd(ad.id)}
                          className="p-1.5 text-slate-500 hover:text-red-700"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DIRECTORY LISTINGS & DENTAL CHAIRS */}
      {activeTab === 'listings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">{t.adminTabListings}</h2>
            <button
              type="button"
              onClick={openNewListingForm}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
              {t.listingNew}
            </button>
          </div>

          {showListingForm && (
            <form
              onSubmit={handleSaveListing}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              <h3 className="text-base font-semibold text-slate-900">
                {editingListingId ? t.listingEdit : t.listingNew}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.fieldCategory} *
                  </label>
                  <select
                    value={lstCat}
                    onChange={(e) => setLstCat(e.target.value as ListingCategory)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="supplier">{t.catSupplier}</option>
                    <option value="furniture">{t.catFurniture}</option>
                    <option value="lab">{t.catLab}</option>
                    <option value="repair">{t.catRepair}</option>
                    <option value="waste">{t.catWaste}</option>
                    <option value="formation">{t.catFormation}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.fieldBusinessName} *
                  </label>
                  <input
                    required
                    value={lstName}
                    onChange={(e) => setLstName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.fieldWilaya} *
                  </label>
                  <select
                    value={lstWilaya}
                    onChange={(e) => setLstWilaya(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    {ALGERIA_WILAYAS.map((w) => (
                      <option key={w.code} value={w.code}>
                        {w.code} — {w.nameFr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.fieldAddress} *
                  </label>
                  <input
                    required
                    value={lstAddress}
                    onChange={(e) => setLstAddress(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.fieldPhone} *
                  </label>
                  <input
                    required
                    value={lstPhone}
                    onChange={(e) => setLstPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    WhatsApp / GPS (Lat, Lng)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="+213..."
                      value={lstWhatsapp}
                      onChange={(e) => setLstWhatsapp(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                    <input
                      placeholder="36.75, 3.05"
                      value={lstCoords}
                      onChange={(e) => setLstCoords(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Description (FR) *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={lstDescFr}
                    onChange={(e) => setLstDescFr(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    الوصف (AR)
                  </label>
                  <textarea
                    dir="rtl"
                    rows={2}
                    value={lstDescAr}
                    onChange={(e) => setLstDescAr(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Description (EN)
                  </label>
                  <textarea
                    rows={2}
                    value={lstDescEn}
                    onChange={(e) => setLstDescEn(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Produits / Services (séparés par des virgules)
                  </label>
                  <input
                    value={lstProductsFr}
                    onChange={(e) => setLstProductsFr(e.target.value)}
                    placeholder="Fauteuils dentaires, Autoclaves, Composites..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Agrément / Certifications
                  </label>
                  <input
                    value={lstCertifications}
                    onChange={(e) => setLstCertifications(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {/* Dental Chair Gallery Builder */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lstHasChairs}
                      onChange={(e) => setLstHasChairs(e.target.checked)}
                    />
                    <span>{t.fieldHasChairs}</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleAddChairSlot}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 rounded-lg hover:bg-teal-100"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter un fauteuil / visuel
                  </button>
                </div>

                {lstChairs.map((chair, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-6 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200 items-end"
                  >
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Modèle</label>
                      <input
                        value={chair.modelName}
                        onChange={(e) =>
                          handleUpdateChairSlot(idx, { modelName: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Marque</label>
                      <input
                        value={chair.brand}
                        onChange={(e) =>
                          handleUpdateChairSlot(idx, { brand: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Prix DZD</label>
                      <input
                        value={chair.priceDzd}
                        onChange={(e) =>
                          handleUpdateChairSlot(idx, { priceDzd: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Photo</label>
                      <select
                        value={chair.imageUrl}
                        onChange={(e) =>
                          handleUpdateChairSlot(idx, { imageUrl: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                      >
                        {IMAGE_PRESETS.map((p) => (
                          <option key={p.url} value={p.url}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Garantie</label>
                      <input
                        value={chair.warranty}
                        onChange={(e) =>
                          handleUpdateChairSlot(idx, { warranty: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveChairSlot(idx)}
                      className="px-3 py-1.5 text-xs text-red-700 hover:bg-red-50 rounded border border-red-200"
                    >
                      {t.deleteBtn}
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={lstVerified}
                      onChange={(e) => setLstVerified(e.target.checked)}
                    />
                    <span>{t.verifiedPartner}</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={lstFeatured}
                      onChange={(e) => setLstFeatured(e.target.checked)}
                    />
                    <span>{t.featuredPartner}</span>
                  </label>
                  <select
                    value={lstStatus}
                    onChange={(e) =>
                      setLstStatus(e.target.value as 'published' | 'draft' | 'archived')
                    }
                    className="px-2.5 py-1 border border-slate-300 rounded bg-white"
                  >
                    <option value="published">Publié</option>
                    <option value="draft">Brouillon</option>
                    <option value="archived">Archivé</option>
                  </select>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowListingForm(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                  >
                    {t.cancelBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
                  >
                    {t.saveBtn}
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Établissement</th>
                  <th className="px-4 py-3 font-medium">Wilaya</th>
                  <th className="px-4 py-3 font-medium">Filière</th>
                  <th className="px-4 py-3 font-medium">Fauteuils</th>
                  <th className="px-4 py-3 font-medium">Statut</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {listings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-500">
                      Aucune fiche dans Firestore. Utilisez le bouton « Initialiser le catalogue dans Firestore » ou ajoutez une fiche.
                    </td>
                  </tr>
                ) : (
                  listings.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{item.name}</p>
                        <p className="text-xs text-slate-500 font-mono">{item.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono tabular-nums">
                        {item.wilayaCode} {item.wilayaName}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{item.category}</td>
                      <td className="px-4 py-3 text-xs font-mono tabular-nums">
                        {item.hasDentalChairs ? `${item.chairs?.length || 1} unité(s)` : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span
                          className={`px-2 py-0.5 rounded font-medium ${
                            item.status === 'published'
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditListingForm(item)}
                          className="p-1.5 text-slate-500 hover:text-slate-900"
                          aria-label="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteListing(item.id)}
                          className="p-1.5 text-slate-500 hover:text-red-700"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PARTNER SUBMISSIONS */}
      {activeTab === 'submissions' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Entreprise</th>
                <th className="px-4 py-3 font-medium">Filière / Wilaya</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Activité</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium text-right">Décision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {submissions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-slate-500">
                    Aucune demande soumise pour le moment.
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{sub.businessName}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {sub.category} · {sub.wilayaCode}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono">
                      <div>{sub.phone}</div>
                      <div className="text-slate-500">{sub.address}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">
                      {sub.productsSummary}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">{sub.status}</td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      {sub.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApproveSubmission(sub)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-teal-700 rounded hover:bg-teal-800"
                          >
                            <Check className="w-3.5 h-3.5" />
                            {t.approveBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectSubmission(sub.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 rounded hover:bg-slate-100"
                          >
                            <X className="w-3.5 h-3.5" />
                            {t.rejectBtn}
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 5: SETTINGS (AD VISIBILITY) */}
      {activeTab === 'settings' && (
        <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-semibold text-slate-900">{t.adSettingsTitle}</h2>
            <p className="mt-1 text-sm text-slate-600">{t.adSettingsSubtitle}</p>
          </div>

          <div className="divide-y divide-slate-100">
            {[
              {
                key: 'adsEnabled' as const,
                label: t.adMasterToggleLabel,
                checked: adSettings.adsEnabled,
                disabled: loading,
              },
              {
                key: 'showHeroAd' as const,
                label: t.adHeroToggleLabel,
                checked: adSettings.showHeroAd,
                disabled: loading || !adSettings.adsEnabled,
              },
              {
                key: 'showDirectoryAd' as const,
                label: t.adDirectoryToggleLabel,
                checked: adSettings.showDirectoryAd,
                disabled: loading || !adSettings.adsEnabled,
              },
            ].map((item) => {
              const effectiveOn =
                item.key === 'adsEnabled' ? item.checked : adSettings.adsEnabled && item.checked;
              return (
                <div
                  key={item.key}
                  className="py-4 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-900">{item.label}</p>
                    <p className="text-xs text-slate-500">
                      {effectiveOn ? t.adVisibleBadge : t.adHiddenBadge}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.checked}
                    aria-label={item.label}
                    disabled={item.disabled}
                    onClick={() => handleToggleAdSetting({ [item.key]: !item.checked })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${
                      item.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    } ${effectiveOn ? 'bg-teal-700' : 'bg-slate-300'}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        item.checked
                          ? lang === 'ar'
                            ? '-translate-x-6'
                            : 'translate-x-6'
                          : lang === 'ar'
                          ? '-translate-x-1'
                          : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: ADMIN ACCESS */}
      {activeTab === 'access' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleAddAdmin}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h3 className="text-sm font-semibold text-slate-900">Ajouter un administrateur</h3>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Firebase UID *</label>
              <input
                required
                value={newAdminUid}
                onChange={(e) => setNewAdminUid(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Email Google *</label>
              <input
                required
                type="email"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">Nom complet</label>
              <input
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800"
            >
              {t.saveBtn}
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Administrateurs actifs</h3>
            <div className="py-2 border-b border-slate-100 text-xs flex justify-between">
              <span className="font-medium text-slate-900">{BOOTSTRAPPED_ADMIN_EMAIL}</span>
              <span className="font-mono text-teal-700">super_admin (principal)</span>
            </div>
            {adminUsers.map((adm) => (
              <div
                key={adm.uid}
                className="py-2 border-b border-slate-100 text-xs flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-slate-900">{adm.email}</p>
                  <p className="font-mono text-slate-500">{adm.uid}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await removeAdminUser(adm.uid);
                    await loadAllAdminData();
                  }}
                  className="text-red-700 hover:underline"
                >
                  {t.deleteBtn}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
