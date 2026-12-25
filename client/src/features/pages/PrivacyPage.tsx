import { setConsent, useConsent } from '@/lib/analytics';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Container, Section } from '@/components/ui/Section';
import { PageHeader } from '@/components/layout/PageHeader';
import { site } from '@/config/site';
import { usePageMeta } from '@/lib/seo';
import { useLanguage } from '@/i18n';

function ConsentControls() {
  const consent = useConsent();

  return (
    <div className="mt-8 border border-ink/15 bg-paper-2 p-6">
      <p className="eyebrow text-mute">Your choice</p>
      {consent === null ? (
        <p className="mt-3 text-sm leading-relaxed text-mute">
          You have not made a choice yet. Analytics stay off until you accept the consent banner.
        </p>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-mute">
          Analytics is currently <strong className="text-ink">{consent === 'granted' ? 'on' : 'off'}</strong> for this
          browser.
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <Button size="sm" onClick={() => setConsent('granted')} disabled={consent === 'granted'}>
          Allow analytics
        </Button>
        <Button size="sm" variant="outline" onClick={() => setConsent('denied')} disabled={consent === 'denied'}>
          Keep analytics off
        </Button>
        <button
          type="button"
          onClick={() => {
            try {
              window.localStorage.removeItem('pioneer.analytics.consent');
              window.location.reload();
            } catch {
              /* ignore */
            }
          }}
          className={buttonStyles({ variant: 'ghost', size: 'sm' })}
        >
          Reset choice
        </button>
      </div>
    </div>
  );
}

export default function PrivacyPage() {
  const { t } = useLanguage();

  usePageMeta({
    title: 'Privacy Notice',
    description:
      'How Pioneer Enterprises handles inquiry details and consent-based, cookie-free website analytics.',
    path: '/privacy',
  });

  return (
    <>
      <PageHeader
        eyebrow={t('nav.privacy', 'Privacy')}
        title={
          <>
            {t('privacy.title1')} <span className="accent-serif">{t('privacy.titleAccent')}</span>
          </>
        }
        description={t('privacy.description')}
      />

      <Section>
        <Container className="max-w-3xl">
          <div className="space-y-10">
            <section>
              <h2 className="display-sm">Inquiry details</h2>
              <p className="mt-4 leading-relaxed text-mute">
                When you send an inquiry we store the name, phone number, optional email, service, quantity and the
                message you write. We use this information for one purpose only: responding to your inquiry and
                providing the service you asked about. We never sell it or share it with anyone outside Pioneer
                Enterprises.
              </p>
            </section>

            <section>
              <h2 className="display-sm">Website analytics</h2>
              <p className="mt-4 leading-relaxed text-mute">
                This site uses simple, first-party analytics to understand which services people look at. Analytics is{' '}
                <strong className="text-ink">off by default</strong> and stays off until you press “Accept” on the
                consent banner. There are no third-party trackers and no advertising cookies.
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-mute">
                <li>
                  A single anonymous session cookie (no personal data, no fingerprinting) groups your page views
                  together for one visit.
                </li>
                <li>We record the page URL, the type of interaction (for example, opening the quote form) and the time.</li>
                <li>We do not record your name, IP address, precise location or browsing history from other sites.</li>
              </ul>
              <ConsentControls />
            </section>

            <section>
              <h2 className="display-sm">Your control</h2>
              <p className="mt-4 leading-relaxed text-mute">
                You can change your analytics choice at any time using the controls above. If you want your inquiry
                details removed, call {site.phone.display} or email {site.email.primary} and we will delete them.
              </p>
            </section>

            <section>
              <h2 className="display-sm">Contact</h2>
              <p className="mt-4 leading-relaxed text-mute">
                Questions about this notice? Email {site.email.primary} or call {site.phone.display}.
              </p>
            </section>
          </div>
        </Container>
      </Section>
    </>
  );
}
