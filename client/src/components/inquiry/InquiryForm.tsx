import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { GENERAL_INQUIRY_SLUG, type ContactMethod, type InquiryCreated, type InquiryInput } from '@/lib/api-types';
import { validateInquiry, type FieldErrors } from '@/lib/validation';
import { services } from '@/data/services';
import { serviceGroups } from '@/data/services';
import { Button } from '@/components/ui/Button';
import { site, telHref, mailto } from '@/config/site';
import { useLanguage } from '@/i18n';
import { serviceName } from '@/i18n/services';
import { cn } from '@/lib/utils';

const CONTACT_OPTIONS: Array<{ value: ContactMethod; labelKey: string; hintKey?: string }> = [
  { value: 'phone', labelKey: 'form.methodPhone' },
  { value: 'whatsapp', labelKey: 'form.methodWhatsapp', hintKey: site.whatsapp.enabled ? undefined : 'form.comingSoon' },
  { value: 'email', labelKey: 'form.methodEmail' },
];

export interface InquiryFormProps {
  /** Service preselected when the form opens. */
  initialService?: string;
  /** Page the inquiry was started from (sent to the server for context). */
  sourcePage?: string;
  /** Called after a successful submission. */
  onSuccess?: () => void;
  className?: string;
}

type Phase = 'idle' | 'sending' | 'done';

/**
 * Inquiry form. Mirrors the server's validation rules for instant feedback and
 * keeps working end-to-end only when the API is reachable — failures surface a
 * call/email fallback instead of a dead end.
 */
export function InquiryForm({ initialService, sourcePage, onSuccess, className }: InquiryFormProps) {
  const { t, language } = useLanguage();
  const [phase, setPhase] = useState<Phase>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [duplicate, setDuplicate] = useState(false);
  const [form, setForm] = useState<InquiryInput>({
    name: '',
    phone: '',
    email: '',
    service: initialService ?? GENERAL_INQUIRY_SLUG,
    quantity: '',
    description: '',
    contactMethod: 'phone',
  });

  const set = <K extends keyof InquiryInput>(key: K, value: InquiryInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setOfflineFallback(false);

    const errors = validateInquiry(form);
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;

    setPhase('sending');
    try {
      const { data } = await api<{ data: InquiryCreated }>('/inquiries', {
        method: 'POST',
        body: { ...form, sourcePage: sourcePage ?? window.location.pathname },
      });
      setDuplicate(data.duplicate);
      setPhase('done');
      onSuccess?.();
    } catch (error) {
      setPhase('idle');
      if (error instanceof ApiError) {
        if (error.fields) setFieldErrors(error.fields as FieldErrors);
        if (error.isNetwork || error.status === 503) {
          setOfflineFallback(true);
        } else {
          setServerError(error.message);
        }
      } else {
        setServerError('Something went wrong. Please try again.');
      }
    }
  }

  if (phase === 'done') {
    return (
      <div className={cn('border border-ink/15 bg-paper-2 p-8 text-center', className)}>
        <CheckCircle2 className="mx-auto size-12 text-success" strokeWidth={1.5} />
        <h3 className="display-sm mt-5">{t(duplicate ? 'form.successDuplicateTitle' : 'form.successTitle')}</h3>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-mute">
          {t(duplicate ? 'form.successDuplicateBody' : 'form.successBody')}
        </p>
        <p className="mt-6 text-sm text-mute">
          {t('form.successFaster')}{' '}
          <a href={telHref()} className="link-underline font-semibold text-ink">
            {t('common.callNow')} {site.phone.display}
          </a>{' '}
          {t('form.orEmail', 'or')}{' '}
          <a href={mailto()} className="link-underline font-semibold text-ink">
            {t('common.emailUs')}
          </a>
          .
        </p>
      </div>
    );
  }

  const inputClass = (hasError?: string) =>
    cn(
      'h-12 w-full rounded-sm border bg-paper px-4 text-[15px] text-ink transition-colors placeholder:text-mute-2',
      hasError ? 'border-danger' : 'border-ink/25 focus:border-ink',
    );

  return (
    <form onSubmit={handleSubmit} noValidate className={cn('space-y-5', className)}>
      {/* Honeypot — humans never see or fill this field. */}
      <div className="hidden" aria-hidden="true">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-name" className="eyebrow mb-2 block text-ink">
            {t('form.name')}
          </label>
          <input
            id="inq-name"
            type="text"
            autoComplete="name"
            placeholder={t('form.namePlaceholder')}
            value={form.name}
            onChange={(event) => set('name', event.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            className={inputClass(fieldErrors.name)}
          />
          {fieldErrors.name && <p className="mt-1.5 text-sm text-danger">{t('form.errName')}</p>}
        </div>
        <div>
          <label htmlFor="inq-phone" className="eyebrow mb-2 block text-ink">
            {t('form.phone')}
          </label>
          <input
            id="inq-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder={t('form.phonePlaceholder')}
            value={form.phone}
            onChange={(event) => set('phone', event.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
            className={inputClass(fieldErrors.phone)}
          />
          {fieldErrors.phone && (
            <p className="mt-1.5 text-sm text-danger">
              {t(form.phone.trim() ? 'form.errPhone' : 'form.errPhoneEmpty')}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="inq-email" className="eyebrow mb-2 block text-ink">
            {t('form.email')}
          </label>
          <input
            id="inq-email"
            type="email"
            autoComplete="email"
            placeholder={t('form.emailPlaceholder')}
            value={form.email}
            onChange={(event) => set('email', event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            className={inputClass(fieldErrors.email)}
          />
          {fieldErrors.email && <p className="mt-1.5 text-sm text-danger">{t('form.errEmail')}</p>}
        </div>
        <div>
          <label htmlFor="inq-quantity" className="eyebrow mb-2 block text-ink">
            {t('form.quantity')}
          </label>
          <input
            id="inq-quantity"
            type="text"
            placeholder={t('form.quantityPlaceholder')}
            value={form.quantity}
            onChange={(event) => set('quantity', event.target.value)}
            aria-invalid={Boolean(fieldErrors.quantity)}
            className={inputClass(fieldErrors.quantity)}
          />
          {fieldErrors.quantity && <p className="mt-1.5 text-sm text-danger">{fieldErrors.quantity}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="inq-service" className="eyebrow mb-2 block text-ink">
          {t('form.service')}
        </label>
        <select
          id="inq-service"
          value={form.service}
          onChange={(event) => set('service', event.target.value)}
          aria-invalid={Boolean(fieldErrors.service)}
          className={cn(inputClass(fieldErrors.service), 'appearance-none pr-10')}
        >
          <option value={GENERAL_INQUIRY_SLUG}>{t('form.serviceNone')}</option>
          {serviceGroups.map((group) => (
            <optgroup key={group.slug} label={group.name}>
              {services
                .filter((service) => service.group === group.slug)
                .map((service) => (
                  <option key={service.slug} value={service.slug}>
                    {serviceName(language, service.slug, service.name)}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        {fieldErrors.service && <p className="mt-1.5 text-sm text-danger">{t('form.errService')}</p>}
      </div>

      <div>
        <label htmlFor="inq-description" className="eyebrow mb-2 block text-ink">
          {t('form.description')}
        </label>
        <textarea
          id="inq-description"
          rows={4}
          placeholder={t('form.descriptionPlaceholder')}
          value={form.description}
          onChange={(event) => set('description', event.target.value)}
          aria-invalid={Boolean(fieldErrors.description)}
          className={cn(inputClass(fieldErrors.description), 'h-auto resize-y py-3')}
        />
        {fieldErrors.description && <p className="mt-1.5 text-sm text-danger">{t('form.errDescription')}</p>}
      </div>

      <fieldset>
        <legend className="eyebrow mb-2 text-ink">{t('form.contactMethod')}</legend>
        <div className="grid grid-cols-3 gap-2 sm:max-w-md">
          {CONTACT_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={cn(
                'flex cursor-pointer items-center justify-center gap-2 rounded-sm border px-3 py-2.5 text-center text-sm font-semibold transition-colors',
                option.hintKey && 'cursor-not-allowed opacity-50',
                form.contactMethod === option.value
                  ? 'border-ink bg-ink text-paper'
                  : 'border-ink/25 text-ink hover:border-ink',
              )}
            >
              <input
                type="radio"
                name="contactMethod"
                value={option.value}
                checked={form.contactMethod === option.value}
                onChange={() => set('contactMethod', option.value)}
                disabled={Boolean(option.hintKey)}
                className="sr-only"
              />
              {t(option.labelKey)}
              {option.hintKey && (
                <span className="block w-full text-[0.625rem] font-normal opacity-75">{t(option.hintKey)}</span>
              )}
            </label>
          ))}
        </div>
        {fieldErrors.contactMethod && <p className="mt-1.5 text-sm text-danger">{t('form.errContactMethod')}</p>}
      </fieldset>

      {serverError && (
        <p className="rounded-sm border border-danger/40 bg-danger/8 px-4 py-3 text-sm text-danger">{serverError}</p>
      )}

      {offlineFallback && (
        <div className="rounded-sm border border-warning/50 bg-warning/10 px-4 py-3 text-sm">
          <p className="font-semibold">{t('form.offlineTitle')}</p>
          <p className="mt-1 text-mute">
            {t('form.offlineBody')}{' '}
            <a href={telHref()} className="link-underline font-semibold text-ink">
              {t('common.callNow')} {site.phone.display}
            </a>{' '}
            /{' '}
            <a href={mailto()} className="link-underline font-semibold text-ink">
              {site.email.primary}
            </a>
          </p>
        </div>
      )}

      <Button type="submit" size="lg" disabled={phase === 'sending'} className="w-full sm:w-auto">
        {phase === 'sending' ? t('form.sending') : t('form.submit')}
        <Send className="size-4" strokeWidth={1.75} />
      </Button>

      <p className="text-xs leading-relaxed text-mute">{t('form.privacyNote')}</p>
    </form>
  );
}
