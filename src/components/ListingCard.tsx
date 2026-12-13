import React, { useState } from 'react';
import { MapPin, Phone, MessageCircle, ExternalLink, Eye } from 'lucide-react';
import { DirectoryListing, Language } from '../types';
import { Translations } from '../data/i18n';
import { getWilayaLabel } from '../data/wilayas';
import { ResilientImage } from './ResilientImage';
import { ASSET_IMAGES } from '../data/seedCatalog';

interface ListingCardProps {
  listing: DirectoryListing;
  lang: Language;
  t: Translations;
  onSelect: (listing: DirectoryListing) => void;
  onRevealContact: (listing: DirectoryListing) => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({
  listing,
  lang,
  t,
  onSelect,
  onRevealContact,
}) => {
  const [contactVisible, setContactVisible] = useState(false);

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

  const primaryImage =
    listing.chairs?.[0]?.imageUrl ||
    (listing.category === 'lab'
      ? ASSET_IMAGES.dentalLab
      : listing.category === 'repair'
      ? ASSET_IMAGES.repairBench
      : listing.category === 'waste'
      ? ASSET_IMAGES.wasteCenter
      : listing.category === 'furniture'
      ? ASSET_IMAGES.heroChair
      : listing.category === 'formation'
      ? ASSET_IMAGES.dentalLab
      : ASSET_IMAGES.heroChair);

  const mapsUrl = listing.coordinates
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.coordinates)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${listing.address}, ${listing.wilayaName}, Algeria`
      )}`;

  const handleReveal = () => {
    if (!contactVisible) {
      setContactVisible(true);
      onRevealContact(listing);
    }
  };

  return (
    <article className="w-full min-w-0 bg-[#E8F4F2] border-2 border-teal-700/45 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:border-teal-700">
      <div className="relative aspect-[4/3] bg-slate-100 border-b border-teal-700/20 overflow-hidden">
        <ResilientImage
          src={primaryImage}
          alt={listing.name}
          fallbackTitle={listing.name}
          className="w-full h-full object-cover"
        />
        {listing.hasDentalChairs && listing.chairs && listing.chairs.length > 0 && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent px-4 py-3 text-white">
            <p className="text-xs font-medium tracking-wide tabular-nums">
              {listing.chairs.length} {t.chairsAvailableLabel} · {listing.chairs[0].modelName}
            </p>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6 flex-1 flex flex-col min-w-0">
        {/* Clean unboxed inline metadata with typographic separators */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span className="font-mono font-medium text-teal-800 tabular-nums">
            {getWilayaLabel(listing.wilayaCode, lang)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{categoryLabel}</span>
          {listing.verified && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-slate-700 font-medium">{t.verifiedPartner}</span>
            </>
          )}
        </div>

        <h3 className="mt-2 text-lg font-semibold text-slate-900 leading-snug">
          {listing.name}
        </h3>

        <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {description}
        </p>

        <div className="mt-4 pt-4 border-t border-teal-700/15 text-xs text-slate-700 space-y-2">
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span className="line-clamp-2">{listing.address}</span>
          </div>

          {products.length > 0 && (
            <p className="text-slate-500 line-clamp-2">
              <span className="font-medium text-slate-700">{t.productsAndServices}: </span>
              {products.join(' · ')}
            </p>
          )}
        </div>

        {contactVisible && (
          <div className="mt-4 pt-3 border-t border-teal-700/15 space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-slate-900 tabular-nums">
              <span>{listing.phone}</span>
              {listing.coordinates && (
                <span className="text-slate-500 text-[11px]">{listing.coordinates}</span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`tel:${listing.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="w-3.5 h-3.5" />
                {t.callNow}
              </a>
              {listing.whatsapp && (
                <a
                  href={`https://wa.me/${listing.whatsapp.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-teal-700/25 rounded-lg hover:bg-teal-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  {t.whatsappBtn}
                </a>
              )}
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-teal-700/25 rounded-lg hover:bg-teal-50 transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {t.openMap}
              </a>
            </div>
          </div>
        )}

        <div className="mt-auto pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {!contactVisible ? (
            <button
              type="button"
              onClick={handleReveal}
              className="w-full sm:w-auto px-3.5 py-2.5 sm:py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors text-center whitespace-nowrap shrink-0"
            >
              {t.revealCoordinates}
            </button>
          ) : (
            <span className="text-xs text-slate-600 font-mono tabular-nums break-all">
              {listing.email || listing.commune || ''}
            </span>
          )}

          <button
            type="button"
            onClick={() => onSelect(listing)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 text-xs font-medium text-slate-900 bg-white border border-teal-700/25 hover:bg-teal-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            {t.viewDetails}
          </button>
        </div>
      </div>
    </article>
  );
};
