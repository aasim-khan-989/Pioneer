import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { InquiryForm } from './InquiryForm';
import { GENERAL_INQUIRY_SLUG } from '@/lib/api-types';
import { getService } from '@/data/services';
import { track } from '@/lib/analytics';
import { site } from '@/config/site';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '@/i18n';
import { serviceName } from '@/i18n/services';

interface InquiryContextValue {
  /** Opens the inquiry dialog, optionally with a service preselected. */
  openInquiry: (serviceSlug?: string) => void;
}

const InquiryContext = createContext<InquiryContextValue | null>(null);

/** Hook used by every "Get a Quote" CTA on the site. */
export function useInquiry(): InquiryContextValue {
  const context = useContext(InquiryContext);
  if (!context) throw new Error('useInquiry must be used inside <InquiryProvider>');
  return context;
}

interface InquiryProviderProps {
  children: ReactNode;
}

/**
 * Site-wide inquiry dialog. CTAs call `openInquiry('flex-printing')` and the
 * form opens with that service preselected.
 */
export function InquiryProvider({ children }: InquiryProviderProps) {
  const [open, setOpen] = useState(false);
  const [service, setService] = useState<string>(GENERAL_INQUIRY_SLUG);
  const location = useLocation();
  const { t, language } = useLanguage();

  const openInquiry = useCallback((serviceSlug?: string) => {
    setService(serviceSlug ?? GENERAL_INQUIRY_SLUG);
    setOpen(true);
    track('quote_open', { service: serviceSlug ?? GENERAL_INQUIRY_SLUG });
  }, []);

  const value = useMemo(() => ({ openInquiry }), [openInquiry]);

  const catalogService = getService(service);
  const serviceLabel = catalogService
    ? serviceName(language, catalogService.slug, catalogService.name)
    : t('dialog.generalTitle');

  return (
    <InquiryContext.Provider value={value}>
      {children}
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy="inquiry-dialog-title">
        <div className="p-6 sm:p-10">
          <p className="eyebrow text-mute">{t('dialog.eyebrow')}</p>
          <h2 id="inquiry-dialog-title" className="display-md mt-2">
            {service === GENERAL_INQUIRY_SLUG ? t('dialog.generalTitle') : serviceLabel}
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-mute">
            {t('dialog.generalBody')} {site.phone.display}
          </p>
          <InquiryForm
            key={service}
            initialService={service}
            sourcePage={location.pathname}
            className="mt-8"
            onSuccess={() => track('inquiry_submit', { service })}
          />
        </div>
      </Dialog>
    </InquiryContext.Provider>
  );
}
