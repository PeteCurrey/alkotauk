import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Aqueous Parts Washers',
  description: 'Heated aqueous parts washers that remove solvent disposal and worker exposure from the workshop, and give technicians their bench time back.',
  canonical: '/parts-washers',
});

export default function PartsWashersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
