import { Container, Section } from '@/components/ui/Section';
import { PageHeader } from '@/components/layout/PageHeader';
import { imageCredits } from '@/data/images';
import { site } from '@/config/site';
import { usePageMeta } from '@/lib/seo';

/**
 * Human-readable list of every stock photograph used on the site, with its
 * author and source page. Mirrors docs/IMAGE-CREDITS.md.
 */
export default function ImageCreditsPage() {
  usePageMeta({
    title: 'Image Credits',
    description: 'Sources and licenses for the illustrative photographs used on the Pioneer Enterprises website.',
    path: '/image-credits',
  });

  return (
    <>
      <PageHeader
        eyebrow="Credits"
        title={
          <>
            Image <span className="accent-serif">credits</span>
          </>
        }
        description="Every photograph on this site is licensed stock used as an illustrative example of a service — not a photo of a completed customer job."
      />

      <Section>
        <Container>
          <p className="max-w-2xl leading-relaxed text-mute">
            Until Pioneer Enterprises supplies photographs of its own completed work, the imagery on this site consists
            of licensed Unsplash photographs chosen to represent each service. Photographs are by their respective
            authors under the Unsplash License. Questions? Email {site.email.primary}.
          </p>

          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/30 text-left">
                  <th scope="col" className="eyebrow py-3 pr-4 text-mute">Used for</th>
                  <th scope="col" className="eyebrow py-3 pr-4 text-mute">Photographer</th>
                  <th scope="col" className="eyebrow py-3 text-mute">Source</th>
                </tr>
              </thead>
              <tbody>
                {imageCredits.map((credit) => (
                  <tr key={credit.id} className="border-b border-ink/10 align-top">
                    <td className="py-3 pr-4 font-medium text-ink">{credit.alt}</td>
                    <td className="py-3 pr-4">
                      <a href={credit.authorUrl} target="_blank" rel="noopener noreferrer" className="link-underline text-ink">
                        {credit.author}
                      </a>
                    </td>
                    <td className="py-3">
                      <a href={credit.photoUrl} target="_blank" rel="noopener noreferrer" className="link-underline text-mute">
                        Unsplash ({credit.license})
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </Section>
    </>
  );
}
