import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { Language, ListingCategory } from '../types';
import { Translations } from '../data/i18n';
import { ALGERIA_WILAYAS } from '../data/wilayas';
import { submitPartnerRequest } from '../services/firestoreService';

interface PartnerSubmitModalProps {
  open: boolean;
  lang: Language;
  t: Translations;
  onClose: () => void;
}

export const PartnerSubmitModal: React.FC<PartnerSubmitModalProps> = ({
  open,
  lang,
  t,
  onClose,
}) => {
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState<ListingCategory>('supplier');
  const [wilayaCode, setWilayaCode] = useState('16');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [productsSummary, setProductsSummary] = useState('');
  const [hasDentalChairs, setHasDentalChairs] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      await submitPartnerRequest({
        businessName,
        category,
        wilayaCode,
        address,
        phone,
        email,
        productsSummary,
        hasDentalChairs,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setBusinessName('');
    setAddress('');
    setPhone('');
    setEmail('');
    setProductsSummary('');
    setHasDentalChairs(false);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.submitModalTitle}
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
        <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900">{t.submitModalTitle}</h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={t.closeBtn}
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-teal-700 mx-auto" />
            <p className="text-base font-medium text-slate-900">{t.submitSuccess}</p>
            <button
              type="button"
              onClick={resetAndClose}
              className="px-5 py-2.5 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              {t.closeBtn}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <p className="text-sm text-slate-600">{t.submitModalDesc}</p>

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.fieldBusinessName}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={140}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {t.fieldCategory}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ListingCategory)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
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
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {t.fieldWilaya}
                </label>
                <select
                  value={wilayaCode}
                  onChange={(e) => setWilayaCode(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                >
                  {ALGERIA_WILAYAS.map((w) => (
                    <option key={w.code} value={w.code}>
                      {w.code} — {lang === 'ar' ? w.nameAr : lang === 'en' ? w.nameEn : w.nameFr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.fieldAddress}
              </label>
              <input
                type="text"
                required
                minLength={4}
                maxLength={240}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {t.fieldPhone}
                </label>
                <input
                  type="tel"
                  required
                  minLength={6}
                  maxLength={40}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {t.fieldEmail}
                </label>
                <input
                  type="email"
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.fieldProducts}
              </label>
              <textarea
                required
                rows={3}
                minLength={4}
                maxLength={600}
                value={productsSummary}
                onChange={(e) => setProductsSummary(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={hasDentalChairs}
                onChange={(e) => setHasDentalChairs(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
              />
              <span>{t.fieldHasChairs}</span>
            </label>

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50 rounded-lg transition-colors"
              >
                {submitting ? '...' : t.submitBtn}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
