import React from 'react';
import { X, MapPin, Phone, Mail, Globe, MessageCircle, ExternalLink } from 'lucide-react';
import { DirectoryListing, Language } from '../types';
import { Translations } from '../data/i18n';
import { getWilayaLabel } from '../data/wilayas';
import { ResilientImage } from './ResilientImage';

interface ListingDetailModalProps {
  listing: DirectoryListing | null;
  lang: Language;
  t: Translations;
  onClose: () => void;
}

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  lang,
  t,
  onClose,
}) => {
  if (!listing) return null;

  const description =
    lang === 'ar'
      ? listing.descriptionAr || listing.descriptionFr
      : lang === 'en'
      ? listing.descriptionEn || listing.descriptionFr
      : listing.descriptionFr;

  const products =
    lang === 'ar'
      ? listing.productsAr?.length
        ? listing.productsAr
        : listing.productsFr || []
      : lang === 'en'
      ? listing.productsEn?.length
        ? listing.productsEn
        : listing.productsFr || []
      : listing.productsFr || [];

  const categoryLabel =
    listing.category === 'supplier'
      ? t.catSupplier
      : listing.category === 'lab'
      ? t.catLab
      : listing.category === 'repair'
      ? t.catRepair
      : listing.category === 'furniture'
      ? t.catFurniture
      : listing.category === 'formation'
      ? t.catFormation
      : t.catWaste;

  const mapsUrl = listing.coordinates
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.coordinates)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${listing.address}, ${listing.wilayaName}, Algeria`
      )}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={listing.name}
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-medium text-teal-800 tabular-nums">
                {getWilayaLabel(listing.wilayaCode, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{categoryLabel}</span>
              {listing.verified && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-slate-700">{t.verifiedPartner}</span>
                </>
              )}
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900">{listing.name}</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          <p className="text-base text-slate-700 leading-relaxed">{description}</p>

          {/* Coordinates & Contact Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-5 border-y border-slate-200">
            <div className="space-y-3 text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-teal-700 shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-slate-900">{listing.address}</p>
                  {listing.coordinates && (
                    <p className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                      GPS: {listing.coordinates}
                    </p>
                  )}
                </div>
              </div>

              {listing.certifications && (
                <p className="text-xs text-slate-600">
                  <span className="font-medium text-slate-800">{t.certificationLabel}: </span>
                  {listing.certifications}
                </p>
              )}

              {listing.serviceWilayas && listing.serviceWilayas.length > 0 && (
                <p className="text-xs text-slate-600">
                  <span className="font-medium text-slate-800">{t.coverageWilayas}: </span>
                  <span className="font-mono tabular-nums">
                    {listing.serviceWilayas.join(' · ')}
                  </span>
                </p>
              )}
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5 font-mono text-slate-900 tabular-nums">
                <Phone className="w-4 h-4 text-teal-700 shrink-0" />
                <span>{listing.phone}</span>
              </div>
              {listing.email && (
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <a href={`mailto:${listing.email}`} className="hover:underline">
                    {listing.email}
                  </a>
                </div>
              )}
              {listing.website && (
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                  <a
                    href={listing.website}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:underline truncate"
                  >
                    {listing.website}
                  </a>
                </div>
              )}

              <div className="pt-2 flex flex-wrap gap-2">
                <a
                  href={`tel:${listing.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {t.callNow}
                </a>
                {listing.whatsapp && (
                  <a
                    href={`https://wa.me/${listing.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    {t.whatsappBtn}
                  </a>
                )}
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t.openMap}
                </a>
              </div>
            </div>
          </div>

          {/* Products & Specialties */}
          {products.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                {t.productsAndServices}
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
                {products.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 py-1.5 border-b border-slate-100">
                    <span className="font-mono text-xs text-teal-700 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Dental Chairs & Technical Showcase Photos */}
          {listing.chairs && listing.chairs.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-4">
                {t.dentalChairsOffered}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {listing.chairs.map((chair, idx) => (
                  <div
                    key={idx}
                    className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50"
                  >
                    <div className="aspect-[4/3] bg-slate-100">
                      <ResilientImage
                        src={chair.imageUrl}
                        alt={chair.modelName}
                        fallbackTitle={chair.modelName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span>{chair.brand}</span>
                        <span className="font-mono font-semibold text-teal-800 tabular-nums">
                          {chair.priceDzd}
                        </span>
                      </div>
                      <h4 className="text-base font-semibold text-slate-900">
                        {chair.modelName}
                      </h4>
                      <p className="text-xs text-slate-600">
                        {t.originLabel}: {chair.origin} · {t.warrantyLabel}: {chair.warranty}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
