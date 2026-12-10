import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Industrial Project Brief',
  description: 'Set out your site, sector and washdown requirement, and the Alkota UK engineering desk comes back with a scoped industrial proposal.',
  canonical: '/industrial/brief',
});

export default function IndustrialBriefLayout({ children }: { children: React.ReactNode }) {
  return children;
}
