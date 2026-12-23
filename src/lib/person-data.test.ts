import { describe, expect, it } from 'vitest';
import { journalSitemapImage, journalStructuredImage } from './person-data';

describe('journal representative images', () => {
  const generic = { image: '/images/exp.png', thumbnail: '/images/company_logo/logo-ctc.svg' };
  const real = { image: '/images/company_logo/comafi.webp', thumbnail: '/images/company_logo/comafi-logo.jpg' };

  it('uses the company logo in structured data when the entry image is the generic placeholder', () => {
    expect(journalStructuredImage(generic)).toBe('/images/company_logo/logo-ctc.svg');
    expect(journalStructuredImage(real)).toBe('/images/company_logo/comafi.webp');
  });

  it('omits the placeholder and SVG logos from the image sitemap', () => {
    expect(journalSitemapImage(generic)).toBeUndefined();
    expect(journalSitemapImage(real)).toBe('/images/company_logo/comafi.webp');
    expect(journalSitemapImage({ image: '/images/exp.png', thumbnail: '/images/company_logo/path.jpg' })).toBe(
      '/images/company_logo/path.jpg',
    );
  });
});
