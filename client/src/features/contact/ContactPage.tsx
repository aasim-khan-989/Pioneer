import { useLocation } from 'react-router-dom';
import { Clock, Mail, Phone, Printer } from 'lucide-react';
import { Container, Section } from '@/components/ui/Section';
import { PageHeader } from '@/components/layout/PageHeader';
import { InquiryForm } from '@/components/inquiry/InquiryForm';
import { site, telHref, mailto, ROUTES } from '@/config/site';
import { localBusinessSchema, breadcrumbSchema } from '@/lib/schema';
import { usePageMeta } from '@/lib/seo';
import { useLanguage } from '@/i18n';
import { GENERAL_INQUIRY_SLUG } from '@/lib/api-types';

const CONTACT_CARDS: Array<{
  icon: typeof Phone;
  label: string;
  value: string;
  href?: string;
  note?: string;
}> = [
  {
    icon: Phone,
    label: 'Phone',
    value: site.phone.display,
    href: telHref(),
    note: 'Call us with your requirement — we answer during working hours.',
  },
  {
    icon: Mail,
    label: 'Email',
    value: site.email.primary,
    href: mailto('Printing inquiry'),
    note: `Alternate: ${site.email.alternate}`,
  },
  {
    icon: Printer,
    label: 'GSTIN',
    value: site.gstin,
    note: 'For GST invoices and B2B orders.',
  },
];

export default function ContactPage() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const preselected = params.get('service') ?? undefined;
  const { t } = useLanguage();

  usePageMeta({
    title: 'Contact Us',
    description: `Get a quote from Pioneer Enterprises. Call ${site.phone.display} or send an inquiry for printing, signage, laser cutting and more.`,
    path: '/contact',
    jsonLd: [localBusinessSchema(), breadcrumbSchema(ROUTES.map((r) => ({ name: r.label, path: r.path })))],
  });

  return (
    <>
      <PageHeader
        eyebrow={t('contact.eyebrow')}
        title={
          <>
            {t('contact.title1')} <span className="accent-serif">{t('contact.titleAccent')}</span>
          </>
        }
        description={t('contact.description')}
      />

      <Section>
        <Container>
          <div className="grid gap-px overflow-hidden rounded-md border border-ink/15 bg-ink/15 lg:grid-cols-3">
            {CONTACT_CARDS.map(({ icon: Icon, label, value, href, note }) => {
              const body = (
                <>
                  <Icon className="size-5 text-accent-2" strokeWidth={1.75} />
                  <h2 className="eyebrow mt-4 text-mute">{label}</h2>
                  <p className="mt-2 font-display text-lg font-bold break-words text-ink">{value}</p>
                  {note && <p className="mt-2 text-sm leading-relaxed text-mute">{note}</p>}
                </>
              );
              return (
                <div key={label} className="bg-paper p-7">
                  {href ? (
                    <a href={href} className="block transition-opacity hover:opacity-80">
                      {body}
                    </a>
                  ) : (
                    body
                  )}
                </div>
              );
            })}
          </div>

          {(site.address || site.hours) && (
            <div className="mt-6 grid gap-px overflow-hidden rounded-md border border-ink/15 bg-ink/15 sm:grid-cols-2">
              {site.address && (
                <div className="bg-paper p-7">
                  <p className="eyebrow text-mute">Address</p>
                  <p className="mt-2 leading-relaxed text-ink">{site.address}</p>
                </div>
              )}
              {site.hours && (
                <div className="bg-paper p-7">
                  <p className="eyebrow flex items-center gap-2 text-mute">
                    <Clock className="size-4" strokeWidth={1.75} /> Working hours
                  </p>
                  <p className="mt-2 leading-relaxed text-ink">{site.hours}</p>
                </div>
              )}
            </div>
          )}
        </Container>
      </Section>

      <Section theme="paper-2">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="eyebrow text-mute">Inquiry form</p>
              <h2 className="display-md mt-3">
                Get a <span className="accent-serif">quote</span>
              </h2>
              <p className="mt-4 leading-relaxed text-mute">
                Tell us about the job — service, size, quantity, deadline — and we will respond with what it takes and
                what it costs. Fields marked * are required.
              </p>
              <div className="mt-8 space-y-4 border-l-2 border-accent pl-5">
                <p className="text-sm leading-relaxed text-mute">
                  <strong className="text-ink">Prefer talking?</strong> Call{' '}
                  <a href={telHref()} className="link-underline font-semibold text-ink">
                    {site.phone.display}
                  </a>{' '}
                  during working hours.
                </p>
                <p className="text-sm leading-relaxed text-mute">
                  <strong className="text-ink">Sending artwork?</strong> Email it to{' '}
                  <a href={mailto('Artwork files')} className="link-underline font-semibold text-ink">
                    {site.email.primary}
                  </a>{' '}
                  after submitting the inquiry — mention your name so we can match it.
                </p>
              </div>
            </div>
            <div className="border border-ink/15 bg-paper p-6 sm:p-9">
              <InquiryForm
                key={preselected ?? GENERAL_INQUIRY_SLUG}
                initialService={preselected}
                sourcePage="/contact"
              />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
