import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { SEED_ADS, SEED_LISTINGS } from '../data/seedCatalog';
import { ALGERIA_WILAYAS } from '../data/wilayas';
import {
  AdCampaign,
  AdminUserRecord,
  AnalyticsEventRecord,
  DirectoryListing,
  Language,
  ListingCategory,
  PartnerSubmission,
  SiteAdSettings,
} from '../types';

export const DEFAULT_AD_SETTINGS: SiteAdSettings = {
  adsEnabled: true,
  showHeroAd: true,
  showDirectoryAd: true,
};

const trimTo = (value: string | undefined, max: number): string =>
  (value ?? '').trim().slice(0, max);

const trimArray = (arr: string[] | undefined, maxItems: number, maxLen: number): string[] =>
  (arr ?? [])
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);

export async function checkIsAdminUser(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `admins/${uid}`);
  }
}

export async function fetchPublishedListings(): Promise<DirectoryListing[]> {
  const path = 'listings';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DirectoryListing, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchActiveAds(): Promise<AdCampaign[]> {
  const path = 'ads';
  try {
    const q = query(
      collection(db, path),
      where('active', '==', true),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AdCampaign, 'id'>) }))
      .sort((a, b) => (b.priority || 0) - (a.priority || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSiteAdSettings(): Promise<SiteAdSettings> {
  const path = 'site_settings/ads';
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'ads'));
    if (!snap.exists()) return DEFAULT_AD_SETTINGS;
    const data = snap.data() as Partial<SiteAdSettings>;
    return {
      adsEnabled: data.adsEnabled ?? true,
      showHeroAd: data.showHeroAd ?? true,
      showDirectoryAd: data.showDirectoryAd ?? true,
      updatedBy: data.updatedBy,
      updatedAt: data.updatedAt,
    };
  } catch {
    return DEFAULT_AD_SETTINGS;
  }
}

export async function saveSiteAdSettings(
  settings: Pick<SiteAdSettings, 'adsEnabled' | 'showHeroAd' | 'showDirectoryAd'>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required');
  const path = 'site_settings/ads';
  try {
    await setDoc(doc(db, 'site_settings', 'ads'), {
      adsEnabled: Boolean(settings.adsEnabled),
      showHeroAd: Boolean(settings.showHeroAd),
      showDirectoryAd: Boolean(settings.showDirectoryAd),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAllListingsForAdmin(): Promise<DirectoryListing[]> {
  const path = 'listings';
  try {
    const q = query(collection(db, path), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DirectoryListing, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAdsForAdmin(): Promise<AdCampaign[]> {
  const path = 'ads';
  try {
    const q = query(collection(db, path), limit(60));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AdCampaign, 'id'>) }))
      .sort((a, b) => (b.priority || 0) - (a.priority || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSubmissionsForAdmin(): Promise<PartnerSubmission[]> {
  const path = 'submissions';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PartnerSubmission, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAnalyticsForAdmin(): Promise<AnalyticsEventRecord[]> {
  const path = 'analytics_events';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(500));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnalyticsEventRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdminUserRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function recordAnalyticsEvent(params: {
  eventType: AnalyticsEventRecord['eventType'];
  targetId: string;
  category: 'all' | ListingCategory;
  wilayaCode: string;
  language: Language;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'analytics_events'), {
      eventType: params.eventType,
      targetId: trimTo(params.targetId || 'directory', 128),
      category: params.category,
      wilayaCode: trimTo(params.wilayaCode || 'all', 4),
      language: params.language,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking telemetry
  }
}

export async function submitPartnerRequest(input: {
  businessName: string;
  category: ListingCategory;
  wilayaCode: string;
  address: string;
  phone: string;
  email?: string;
  productsSummary: string;
  hasDentalChairs: boolean;
}): Promise<void> {
  const path = 'submissions';
  try {
    const payload: Record<string, unknown> = {
      businessName: trimTo(input.businessName, 140),
      category: input.category,
      wilayaCode: trimTo(input.wilayaCode, 2),
      address: trimTo(input.address, 240),
      phone: trimTo(input.phone, 40),
      productsSummary: trimTo(input.productsSummary, 600),
      hasDentalChairs: Boolean(input.hasDentalChairs),
      status: 'pending',
      createdAt: serverTimestamp(),
    };
    const emailTrimmed = trimTo(input.email, 120);
    if (emailTrimmed) {
      payload.email = emailTrimmed;
    }
    await addDoc(collection(db, path), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveListing(
  data: Omit<DirectoryListing, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'viewsCount' | 'contactClicksCount'>,
  existingId?: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required');

  const wilaya = ALGERIA_WILAYAS.find((w) => w.code === data.wilayaCode);
  const cleanPayload: Record<string, unknown> = {
    category: data.category,
    name: trimTo(data.name, 140),
    wilayaCode: data.wilayaCode,
    wilayaName: trimTo(data.wilayaName || wilaya?.nameFr || 'Alger', 60),
    address: trimTo(data.address, 240),
    phone: trimTo(data.phone, 40),
    descriptionFr: trimTo(data.descriptionFr, 1000),
    hasDentalChairs: Boolean(data.hasDentalChairs),
    verified: Boolean(data.verified),
    featured: Boolean(data.featured),
    status: data.status,
  };

  if (trimTo(data.commune, 80)) cleanPayload.commune = trimTo(data.commune, 80);
  if (trimTo(data.whatsapp, 40)) cleanPayload.whatsapp = trimTo(data.whatsapp, 40);
  if (trimTo(data.email, 120)) cleanPayload.email = trimTo(data.email, 120);
  if (trimTo(data.website, 200)) cleanPayload.website = trimTo(data.website, 200);
  if (trimTo(data.coordinates, 60)) cleanPayload.coordinates = trimTo(data.coordinates, 60);
  if (trimTo(data.descriptionAr, 1000)) cleanPayload.descriptionAr = trimTo(data.descriptionAr, 1000);
  if (trimTo(data.descriptionEn, 1000)) cleanPayload.descriptionEn = trimTo(data.descriptionEn, 1000);
  if (trimTo(data.certifications, 200)) cleanPayload.certifications = trimTo(data.certifications, 200);

  const productsFr = trimArray(data.productsFr, 15, 100);
  const productsAr = trimArray(data.productsAr, 15, 100);
  const productsEn = trimArray(data.productsEn, 15, 100);
  const serviceWilayas = trimArray(data.serviceWilayas, 58, 2);

  if (productsFr.length) cleanPayload.productsFr = productsFr;
  if (productsAr.length) cleanPayload.productsAr = productsAr;
  if (productsEn.length) cleanPayload.productsEn = productsEn;
  if (serviceWilayas.length) cleanPayload.serviceWilayas = serviceWilayas;

  if (data.chairs && data.chairs.length > 0) {
    cleanPayload.chairs = data.chairs.slice(0, 6).map((c) => ({
      modelName: trimTo(c.modelName, 120),
      brand: trimTo(c.brand, 100),
      priceDzd: trimTo(c.priceDzd, 60),
      imageUrl: trimTo(c.imageUrl, 500),
      warranty: trimTo(c.warranty, 80),
      origin: trimTo(c.origin, 80),
    }));
  }

  if (existingId && !existingId.startsWith('seed_')) {
    const path = `listings/${existingId}`;
    try {
      await updateDoc(doc(db, 'listings', existingId), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
      return existingId;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const newId = existingId && existingId.startsWith('seed_')
      ? existingId
      : `lst_${Date.now()}`;
    const path = `listings/${newId}`;
    try {
      await setDoc(doc(db, 'listings', newId), {
        ...cleanPayload,
        viewsCount: 0,
        contactClicksCount: 0,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return newId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function removeListing(listingId: string): Promise<void> {
  const path = `listings/${listingId}`;
  try {
    await deleteDoc(doc(db, 'listings', listingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAdCampaign(
  data: Omit<AdCampaign, 'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'impressions' | 'clicks'>,
  existingId?: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required');

  const cleanPayload: Record<string, unknown> = {
    titleFr: trimTo(data.titleFr, 120),
    advertiserName: trimTo(data.advertiserName, 120),
    placement: data.placement,
    targetCategory: data.targetCategory,
    targetWilaya: trimTo(data.targetWilaya || 'all', 4),
    active: Boolean(data.active),
    priority: Math.max(0, Math.min(1000, Number(data.priority) || 50)),
  };

  if (trimTo(data.titleAr, 120)) cleanPayload.titleAr = trimTo(data.titleAr, 120);
  if (trimTo(data.titleEn, 120)) cleanPayload.titleEn = trimTo(data.titleEn, 120);
  if (trimTo(data.subtitleFr, 240)) cleanPayload.subtitleFr = trimTo(data.subtitleFr, 240);
  if (trimTo(data.subtitleAr, 240)) cleanPayload.subtitleAr = trimTo(data.subtitleAr, 240);
  if (trimTo(data.subtitleEn, 240)) cleanPayload.subtitleEn = trimTo(data.subtitleEn, 240);
  if (trimTo(data.imageUrl, 500)) cleanPayload.imageUrl = trimTo(data.imageUrl, 500);
  if (trimTo(data.ctaLabelFr, 60)) cleanPayload.ctaLabelFr = trimTo(data.ctaLabelFr, 60);
  if (trimTo(data.ctaLabelAr, 60)) cleanPayload.ctaLabelAr = trimTo(data.ctaLabelAr, 60);
  if (trimTo(data.ctaLabelEn, 60)) cleanPayload.ctaLabelEn = trimTo(data.ctaLabelEn, 60);
  if (trimTo(data.ctaUrl, 300)) cleanPayload.ctaUrl = trimTo(data.ctaUrl, 300);
  if (trimTo(data.linkedListingId, 128)) cleanPayload.linkedListingId = trimTo(data.linkedListingId, 128);

  if (existingId && !existingId.startsWith('seed_')) {
    const path = `ads/${existingId}`;
    try {
      await updateDoc(doc(db, 'ads', existingId), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
      return existingId;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const newId = `ad_${Date.now()}`;
    const path = `ads/${newId}`;
    try {
      await setDoc(doc(db, 'ads', newId), {
        ...cleanPayload,
        impressions: 0,
        clicks: 0,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return newId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function removeAdCampaign(adId: string): Promise<void> {
  const path = `ads/${adId}`;
  try {
    await deleteDoc(doc(db, 'ads', adId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateSubmissionStatus(
  submissionId: string,
  status: 'approved' | 'rejected'
): Promise<void> {
  const path = `submissions/${submissionId}`;
  try {
    await updateDoc(doc(db, 'submissions', submissionId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function approveSubmissionAndPublish(sub: PartnerSubmission): Promise<void> {
  const wilaya = ALGERIA_WILAYAS.find((w) => w.code === sub.wilayaCode);
  await saveListing({
    category: sub.category,
    name: sub.businessName,
    wilayaCode: sub.wilayaCode,
    wilayaName: wilaya?.nameFr ?? sub.wilayaCode,
    address: sub.address,
    phone: sub.phone,
    email: sub.email,
    descriptionFr: sub.productsSummary,
    descriptionAr: sub.productsSummary,
    descriptionEn: sub.productsSummary,
    productsFr: sub.productsSummary
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10),
    hasDentalChairs: sub.hasDentalChairs,
    verified: true,
    featured: false,
    status: 'published',
  });
  await updateSubmissionStatus(sub.id, 'approved');
}

export async function addAdminUser(uid: string, email: string, displayName: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await setDoc(doc(db, 'admins', uid), {
      uid: trimTo(uid, 128),
      email: trimTo(email, 120),
      displayName: trimTo(displayName, 120),
      role: 'admin',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminUser(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialCatalogToFirestore(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Authentication required');

  const batch = writeBatch(db);
  SEED_LISTINGS.forEach((item, index) => {
    const id = `seed_listing_${index + 1}`;
    const ref = doc(db, 'listings', id);
    batch.set(ref, {
      ...item,
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  SEED_ADS.forEach((ad, index) => {
    const id = `seed_ad_${index + 1}`;
    const ref = doc(db, 'ads', id);
    batch.set(ref, {
      ...ad,
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'listings+ads/batch_seed');
  }
}
