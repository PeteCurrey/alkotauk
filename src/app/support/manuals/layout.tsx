import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Operating Manuals and Parts Diagrams',
  description: 'Factory user manuals, electrical wiring diagrams and exploded parts breakdowns by serial number, plus legacy build sheets on request.',
  canonical: '/support/manuals',
});

export default function ManualsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
