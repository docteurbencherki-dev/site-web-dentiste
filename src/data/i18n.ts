import { Language } from '../types';

export interface Translations {
  brand: string;
  navSuppliers: string;
  navLabs: string;
  navRepair: string;
  navWaste: string;
  navFurniture: string;
  navFormations: string;
  navChairs: string;
  navAdmin: string;
  ctaSubmit: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaExplore: string;
  heroCtaChairs: string;
  kpiWilayas: string;
  kpiCategories: string;
  kpiChairs: string;
  kpiVerified: string;
  filterSearchPlaceholder: string;
  filterAllWilayas: string;
  filterAllCategories: string;
  filterChairsOnly: string;
  filterReset: string;
  catSupplier: string;
  catLab: string;
  catRepair: string;
  catWaste: string;
  catFurniture: string;
  catFormation: string;
  chairsGalleryTitle: string;
  chairsGallerySubtitle: string;
  chairsAvailableLabel: string;
  viewDetails: string;
  revealCoordinates: string;
  callNow: string;
  whatsappBtn: string;
  openMap: string;
  productsAndServices: string;
  dentalChairsOffered: string;
  warrantyLabel: string;
  originLabel: string;
  coverageWilayas: string;
  certificationLabel: string;
  verifiedPartner: string;
  featuredPartner: string;
  sponsoredLabel: string;
  noResultsTitle: string;
  noResultsDesc: string;
  submitModalTitle: string;
  submitModalDesc: string;
  fieldBusinessName: string;
  fieldCategory: string;
  fieldWilaya: string;
  fieldAddress: string;
  fieldPhone: string;
  fieldEmail: string;
  fieldProducts: string;
  fieldHasChairs: string;
  submitBtn: string;
  submitSuccess: string;
  cancelBtn: string;
  closeBtn: string;
  adminTitle: string;
  adminSubtitle: string;
  adminSignInPrompt: string;
  adminSignInGoogle: string;
  adminSignOut: string;
  adminUnauthorized: string;
  adminTabAnalytics: string;
  adminTabAds: string;
  adminTabListings: string;
  adminTabSubmissions: string;
  adminTabAccess: string;
  adminTabSettings: string;
  adminSeedCatalog: string;
  adminSeedingDone: string;
  statImpressions: string;
  statAdClicks: string;
  statCtr: string;
  statContactReveals: string;
  statPublishedListings: string;
  statPendingSubmissions: string;
  chartByCategory: string;
  chartByWilaya: string;
  chartByLanguage: string;
  adNewCampaign: string;
  adEditCampaign: string;
  adPlacement: string;
  adActive: string;
  adPaused: string;
  adSettingsTitle: string;
  adSettingsSubtitle: string;
  adMasterToggleLabel: string;
  adHeroToggleLabel: string;
  adDirectoryToggleLabel: string;
  adVisibleBadge: string;
  adHiddenBadge: string;
  adSettingsSaved: string;
  listingNew: string;
  listingEdit: string;
  saveBtn: string;
  deleteBtn: string;
  approveBtn: string;
  rejectBtn: string;
  footerNote: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fr: {
    brand: 'OdontoDZ',
    navSuppliers: 'Fournisseurs',
    navLabs: 'Laboratoires',
    navRepair: 'Maintenance',
    navWaste: 'Déchets DASRI',
    navFurniture: 'Mobilier dentaire',
    navFormations: 'Formations',
    navChairs: 'Les fauteuils',
    navAdmin: 'Administration',
    ctaSubmit: 'Référencer',
    heroKicker: 'Portail professionnel des chirurgiens-dentistes · 58 Wilayas',
    heroTitle: 'Tout l’écosystème dentaire algérien, réuni par wilaya.',
    heroSubtitle:
      'Trouvez instantanément les fournisseurs d’équipements et de consommables avec galeries de fauteuils dentaires, les laboratoires de prothèse CAD/CAM, les techniciens de maintenance et les centres agréés DASRI.',
    heroCtaExplore: 'Explorer l’annuaire',
    heroCtaChairs: 'Voir les fauteuils dentaires',
    kpiWilayas: '58 Wilayas couvertes',
    kpiCategories: '4 Filières spécialisées',
    kpiChairs: 'Fauteuils avec fiches photos',
    kpiVerified: 'Coordonnées vérifiées',
    filterSearchPlaceholder: 'Rechercher un fournisseur, fauteuil, zircone, autoclave, wilaya...',
    filterAllWilayas: 'Toutes les wilayas (01 – 58)',
    filterAllCategories: 'Tout l’annuaire',
    filterChairsOnly: 'Avec fauteuils dentaires',
    filterReset: 'Réinitialiser',
    catSupplier: 'Fournisseurs',
    catLab: 'Laboratoires',
    catRepair: 'Maintenance',
    catWaste: 'Déchets DASRI',
    catFurniture: 'Mobilier dentaire',
    catFormation: 'Formations & Conférences',
    chairsGalleryTitle: 'Showroom Fauteuils Dentaires',
    chairsGallerySubtitle:
      'Comparez les unités de soins disponibles chez nos fournisseurs algériens avec photos, garanties et fiches techniques.',
    chairsAvailableLabel: 'fauteuil(s) en showroom',
    viewDetails: 'Fiche complète',
    revealCoordinates: 'Afficher les coordonnées',
    callNow: 'Appeler',
    whatsappBtn: 'WhatsApp',
    openMap: 'Localiser GPS',
    productsAndServices: 'Produits & Spécialités',
    dentalChairsOffered: 'Fauteuils dentaires disponibles',
    warrantyLabel: 'Garantie',
    originLabel: 'Origine',
    coverageWilayas: 'Wilayas d’intervention',
    certificationLabel: 'Agrément / Norme',
    verifiedPartner: 'Vérifié',
    featuredPartner: 'Partenaire en vedette',
    sponsoredLabel: 'Annonce sponsorisée',
    noResultsTitle: 'Aucun établissement trouvé pour ces critères',
    noResultsDesc: 'Essayez d’élargir la wilaya sélectionnée ou de réinitialiser les filtres.',
    submitModalTitle: 'Référencer votre établissement',
    submitModalDesc:
      'Fournisseurs, laboratoires de prothèse, techniciens biomédicaux ou centres DASRI : soumettez vos coordonnées pour validation.',
    fieldBusinessName: 'Raison sociale / Nom du laboratoire ou société',
    fieldCategory: 'Catégorie d’activité',
    fieldWilaya: 'Wilaya',
    fieldAddress: 'Adresse complète',
    fieldPhone: 'Téléphone professionnel',
    fieldEmail: 'Email professionnel (optionnel)',
    fieldProducts: 'Produits vendus, spécialités ou types d’intervention',
    fieldHasChairs: 'Nous commercialisons des fauteuils dentaires (avec photos)',
    submitBtn: 'Envoyer la demande',
    submitSuccess: 'Demande enregistrée. Notre équipe la publiera après vérification.',
    cancelBtn: 'Annuler',
    closeBtn: 'Fermer',
    adminTitle: 'Console d’Administration & Régie Publicitaire',
    adminSubtitle:
      'Pilotez les annonces sponsorisées, analysez l’audience des dentistes par wilaya et gérez les fiches de l’annuaire.',
    adminSignInPrompt: 'Connectez-vous avec votre compte Google administrateur pour accéder à la gestion des annonces, des fiches et des statistiques en direct.',
    adminSignInGoogle: 'Connexion Google Administrateur',
    adminSignOut: 'Déconnexion',
    adminUnauthorized: 'Ce compte n’est pas autorisé à administrer la plateforme.',
    adminTabAnalytics: 'Statistiques',
    adminTabAds: 'Publicités',
    adminTabListings: 'Annuaire & Fauteuils',
    adminTabSubmissions: 'Demandes reçues',
    adminTabAccess: 'Accès Admin',
    adminTabSettings: 'Paramètres',
    adminSeedCatalog: 'Initialiser le catalogue dans Firestore',
    adminSeedingDone: 'Catalogue initial synchronisé dans Firestore.',
    statImpressions: 'Impressions totales',
    statAdClicks: 'Clics publicitaires',
    statCtr: 'Taux de clic (CTR)',
    statContactReveals: 'Appels & Coordonnées',
    statPublishedListings: 'Fiches publiées',
    statPendingSubmissions: 'Demandes en attente',
    chartByCategory: 'Consultations par filière',
    chartByWilaya: 'Activité par wilaya',
    chartByLanguage: 'Répartition linguistique',
    adNewCampaign: 'Nouvelle campagne publicitaire',
    adEditCampaign: 'Modifier la campagne',
    adPlacement: 'Emplacement',
    adActive: 'Active',
    adPaused: 'En pause',
    adSettingsTitle: 'Affichage des annonces sur le site',
    adSettingsSubtitle:
      'Activez ou masquez instantanément les annonces sponsorisées pour les visiteurs.',
    adMasterToggleLabel: 'Afficher les annonces sponsorisées',
    adHeroToggleLabel: 'Annonce sur la page d’accueil',
    adDirectoryToggleLabel: 'Bannière annonce dans l’annuaire',
    adVisibleBadge: 'Affichée',
    adHiddenBadge: 'Masquée',
    adSettingsSaved: 'Paramètres d’affichage des annonces mis à jour.',
    listingNew: 'Nouvelle fiche partenaire',
    listingEdit: 'Modifier la fiche',
    saveBtn: 'Enregistrer',
    deleteBtn: 'Supprimer',
    approveBtn: 'Approuver & Publier',
    rejectBtn: 'Refuser',
    footerNote: 'OdontoDZ — Plateforme B2B dédiée aux médecins dentistes en Algérie.',
  },
  ar: {
    brand: 'OdontoDZ',
    navSuppliers: 'الموردون',
    navLabs: 'المخابر',
    navRepair: 'الصيانة',
    navWaste: 'النفايات الطبية',
    navFurniture: 'أثاث العيادات',
    navFormations: 'التكوينات',
    navChairs: 'كراسي الأسنان',
    navAdmin: 'لوحة التحكم',
    ctaSubmit: 'أضف نشاطك',
    heroKicker: 'المنصة المهنية لأطباء الأسنان · 58 ولاية',
    heroTitle: 'كل ما يحتاجه طبيب الأسنان في الجزائر، مصنّفاً حسب الولاية.',
    heroSubtitle:
      'اعثر فوراً على موردي المستلزمات والعتاد مع صور كراسي الأسنان المتوفرة، مخابر التركيبات الرقمية CAD/CAM، تقنيي تصليح التجهيزات، ومراكز جمع ومعالجة النفايات الطبية DASRI.',
    heroCtaExplore: 'تصفح الدليل',
    heroCtaChairs: 'عرض كراسي الأسنان',
    kpiWilayas: 'تغطية 58 ولاية',
    kpiCategories: '4 قطاعات متخصصة',
    kpiChairs: 'معرض صور كراسي الأسنان',
    kpiVerified: 'عناوين وإحداثيات موثقة',
    filterSearchPlaceholder: 'ابحث عن مورد، كرسي أسنان، زيركون، أوتوكلاف، ولاية...',
    filterAllWilayas: 'جميع الولايات (01 – 58)',
    filterAllCategories: 'كامل الدليل',
    filterChairsOnly: 'يوفر كراسي أسنان',
    filterReset: 'إعادة ضبط',
    catSupplier: 'الموردون',
    catLab: 'مخابر الأسنان',
    catRepair: 'التصليح والصيانة',
    catWaste: 'النفايات الطبية',
    catFurniture: 'أثاث العيادات',
    catFormation: 'التكوينات والمحاضرات',
    chairsGalleryTitle: 'معرض كراسي الأسنان المتوفرة',
    chairsGallerySubtitle:
      'قارن وحدات علاج الأسنان المتوفرة لدى الموردين في الجزائر بالصور، الأسعار التقريبية، والضمان.',
    chairsAvailableLabel: 'كراسي أسنان بالمعرض',
    viewDetails: 'التفاصيل الكاملة',
    revealCoordinates: 'إظهار رقم الهاتف والموقع',
    callNow: 'اتصال مباشر',
    whatsappBtn: 'واتساب',
    openMap: 'الموقع على الخريطة',
    productsAndServices: 'المنتجات والتخصصات',
    dentalChairsOffered: 'كراسي الأسنان المتوفرة بالصور',
    warrantyLabel: 'الضمان',
    originLabel: 'المنشأ',
    coverageWilayas: 'ولايات التدخل والتغطية',
    certificationLabel: 'الاعتماد / المعيار',
    verifiedPartner: 'موثّق',
    featuredPartner: 'شريك مميز',
    sponsoredLabel: 'إعلان ممول',
    noResultsTitle: 'لا توجد نتائج مطابقة لبحثك',
    noResultsDesc: 'جرّب توسيع الولاية المختارة أو إعادة ضبط الفلاتر.',
    submitModalTitle: 'تسجيل مؤسسة في الدليل',
    submitModalDesc:
      'للموردين، مخابر الأسنان، تقنيي الصيانة، ومراكز النفايات الطبية: أرسلوا معلوماتكم للمراجعة والنشر.',
    fieldBusinessName: 'اسم الشركة أو المخبر أو المركز',
    fieldCategory: 'مجال النشاط',
    fieldWilaya: 'الولاية',
    fieldAddress: 'العنوان الكامل',
    fieldPhone: 'رقم الهاتف المهني',
    fieldEmail: 'البريد الإلكتروني (اختياري)',
    fieldProducts: 'المنتجات المباعة أو التخصصات أو خدمات الصيانة',
    fieldHasChairs: 'نوفر كراسي أسنان للبيع (مع الصور)',
    submitBtn: 'إرسال الطلب',
    submitSuccess: 'تم تسجيل طلبك بنجاح وسيتم نشره بعد المراجعة.',
    cancelBtn: 'إلغاء',
    closeBtn: 'إغلاق',
    adminTitle: 'لوحة التحكم وإدارة الإعلانات والإحصائيات',
    adminSubtitle:
      'إدارة الحملات الإعلانية الممولة، متابعة إحصائيات تفاعل أطباء الأسنان حسب الولاية، وتحديث بيانات الدليل.',
    adminSignInPrompt: 'سجّل الدخول بحساب Google للمشرف للوصول إلى إدارة الإعلانات، الدليل، والإحصائيات المباشرة.',
    adminSignInGoogle: 'تسجيل الدخول كمشرف عبر Google',
    adminSignOut: 'تسجيل الخروج',
    adminUnauthorized: 'هذا الحساب غير مخوّل لإدارة المنصة.',
    adminTabAnalytics: 'الإحصائيات',
    adminTabAds: 'الإعلانات',
    adminTabListings: 'الدليل والكراسي',
    adminTabSubmissions: 'طلبات التسجيل',
    adminTabAccess: 'صلاحيات الإدارة',
    adminTabSettings: 'الإعدادات',
    adminSeedCatalog: 'مزامنة البيانات الأولية في Firestore',
    adminSeedingDone: 'تمت مزامنة الدليل والإعلانات الأولية في Firestore.',
    statImpressions: 'إجمالي المشاهدات',
    statAdClicks: 'نقرات الإعلانات',
    statCtr: 'نسبة النقر (CTR)',
    statContactReveals: 'كشف الأرقام والاتصالات',
    statPublishedListings: 'الجهات المنشورة',
    statPendingSubmissions: 'طلبات قيد المراجعة',
    chartByCategory: 'التصفح حسب التخصص',
    chartByWilaya: 'النشاط حسب الولاية',
    chartByLanguage: 'توزيع اللغات',
    adNewCampaign: 'حملة إعلانية جديدة',
    adEditCampaign: 'تعديل الإعلان',
    adPlacement: 'موقع الظهور',
    adActive: 'نشط',
    adPaused: 'متوقف',
    adSettingsTitle: 'إعدادات ظهور الإعلانات على الموقع',
    adSettingsSubtitle:
      'تفعيل أو إخفاء الإعلانات الممولة (Annonces) عن الزوار في الصفحة الرئيسية والدليل.',
    adMasterToggleLabel: 'تفعيل الإعلانات الممولة على الموقع',
    adHeroToggleLabel: 'إعلان الصفحة الرئيسية',
    adDirectoryToggleLabel: 'بانر الإعلان في صفحات الدليل',
    adVisibleBadge: 'مفعّل وظاهر',
    adHiddenBadge: 'مخفي',
    adSettingsSaved: 'تم حفظ إعدادات ظهور الإعلانات.',
    listingNew: 'إضافة جهة جديدة',
    listingEdit: 'تعديل البيانات',
    saveBtn: 'حفظ التغييرات',
    deleteBtn: 'حذف',
    approveBtn: 'قبول ونشر',
    rejectBtn: 'رفض',
    footerNote: 'OdontoDZ — منصة مهنية مخصصة لأطباء الأسنان في الجزائر.',
  },
  en: {
    brand: 'OdontoDZ',
    navSuppliers: 'Suppliers',
    navLabs: 'Dental Labs',
    navRepair: 'Repair Techs',
    navWaste: 'Medical Waste',
    navFurniture: 'Dental Furniture',
    navFormations: 'Trainings',
    navChairs: 'Dental Chairs',
    navAdmin: 'Admin Console',
    ctaSubmit: 'List Business',
    heroKicker: 'Professional Portal for Dental Surgeons · 58 Wilayas',
    heroTitle: 'Algeria’s complete dental ecosystem, organized by wilaya.',
    heroSubtitle:
      'Instantly locate dental supply distributors with dental chair galleries, CAD/CAM prosthesis laboratories, equipment repair technicians, and certified DASRI medical waste centers.',
    heroCtaExplore: 'Browse Directory',
    heroCtaChairs: 'View Dental Chairs',
    kpiWilayas: 'All 58 Wilayas covered',
    kpiCategories: '4 Specialized sectors',
    kpiChairs: 'Dental chairs with photos',
    kpiVerified: 'Verified coordinates',
    filterSearchPlaceholder: 'Search supplier, dental chair, zirconia, autoclave, wilaya...',
    filterAllWilayas: 'All Wilayas (01 – 58)',
    filterAllCategories: 'All Categories',
    filterChairsOnly: 'Dental chairs available',
    filterReset: 'Reset',
    catSupplier: 'Suppliers',
    catLab: 'Dental Labs',
    catRepair: 'Equipment Repair',
    catWaste: 'Medical Waste',
    catFurniture: 'Dental Furniture',
    catFormation: 'Trainings & Lectures',
    chairsGalleryTitle: 'Dental Chair Showroom',
    chairsGallerySubtitle:
      'Compare treatment units stocked by verified Algerian distributors with photos, warranties, and specifications.',
    chairsAvailableLabel: 'chair unit(s) in stock',
    viewDetails: 'Full Profile',
    revealCoordinates: 'Show Contact & Coordinates',
    callNow: 'Call',
    whatsappBtn: 'WhatsApp',
    openMap: 'GPS Location',
    productsAndServices: 'Products & Specialties',
    dentalChairsOffered: 'Available Dental Chairs',
    warrantyLabel: 'Warranty',
    originLabel: 'Origin',
    coverageWilayas: 'Service Coverage Wilayas',
    certificationLabel: 'Certification / License',
    verifiedPartner: 'Verified',
    featuredPartner: 'Featured Partner',
    sponsoredLabel: 'Sponsored Placement',
    noResultsTitle: 'No matching directory entries found',
    noResultsDesc: 'Try broadening your wilaya selection or resetting active filters.',
    submitModalTitle: 'Submit Your Dental Business',
    submitModalDesc:
      'Suppliers, dental laboratories, biomedical repair technicians, or DASRI waste centers: submit your details for verification.',
    fieldBusinessName: 'Company / Laboratory / Center Name',
    fieldCategory: 'Activity Category',
    fieldWilaya: 'Wilaya',
    fieldAddress: 'Full Street Address',
    fieldPhone: 'Business Phone',
    fieldEmail: 'Business Email (optional)',
    fieldProducts: 'Products sold, specialties, or repair capabilities',
    fieldHasChairs: 'We sell dental chairs (with showcase photos)',
    submitBtn: 'Submit Application',
    submitSuccess: 'Application recorded. Our team will review and publish it shortly.',
    cancelBtn: 'Cancel',
    closeBtn: 'Close',
    adminTitle: 'Administration & Ad Operations Console',
    adminSubtitle:
      'Manage sponsored campaigns, analyze dentist traffic across wilayas, and maintain verified directory listings.',
    adminSignInPrompt: 'Sign in with your authorized Google Administrator account to manage ads, listings, and live analytics.',
    adminSignInGoogle: 'Sign in with Google Admin',
    adminSignOut: 'Sign Out',
    adminUnauthorized: 'This account is not authorized to administer the platform.',
    adminTabAnalytics: 'Analytics',
    adminTabAds: 'Ad Campaigns',
    adminTabListings: 'Listings & Chairs',
    adminTabSubmissions: 'Submissions',
    adminTabAccess: 'Admin Access',
    adminTabSettings: 'Settings',
    adminSeedCatalog: 'Sync Initial Catalog to Firestore',
    adminSeedingDone: 'Initial catalog and campaigns synced to Firestore.',
    statImpressions: 'Total Impressions',
    statAdClicks: 'Sponsored Clicks',
    statCtr: 'Click-Through Rate',
    statContactReveals: 'Contact Reveals',
    statPublishedListings: 'Published Listings',
    statPendingSubmissions: 'Pending Requests',
    chartByCategory: 'Traffic by Category',
    chartByWilaya: 'Activity by Wilaya',
    chartByLanguage: 'Language Distribution',
    adNewCampaign: 'New Ad Campaign',
    adEditCampaign: 'Edit Campaign',
    adPlacement: 'Placement Slot',
    adActive: 'Active',
    adPaused: 'Paused',
    adSettingsTitle: 'Site Announcement Visibility',
    adSettingsSubtitle:
      'Instantly enable or hide sponsored announcements across the homepage and directory.',
    adMasterToggleLabel: 'Show sponsored announcements',
    adHeroToggleLabel: 'Homepage hero announcement',
    adDirectoryToggleLabel: 'Directory top announcement banner',
    adVisibleBadge: 'Visible',
    adHiddenBadge: 'Hidden',
    adSettingsSaved: 'Announcement visibility settings saved.',
    listingNew: 'Add Directory Listing',
    listingEdit: 'Edit Listing',
    saveBtn: 'Save Changes',
    deleteBtn: 'Delete',
    approveBtn: 'Approve & Publish',
    rejectBtn: 'Reject',
    footerNote: 'OdontoDZ — B2B Dental Ecosystem Platform for Algeria.',
  },
};
