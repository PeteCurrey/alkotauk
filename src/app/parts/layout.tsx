import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Alkota Parts and Spares',
  description: 'Genuine Alkota parts with exploded schematics, serial number lookup and same-day dispatch from UK stock. Full support for legacy models.',
  canonical: '/parts-attachments',
});

export default function PartsHubLayout({ children }: { children: React.ReactNode }) {
  return children;
}
