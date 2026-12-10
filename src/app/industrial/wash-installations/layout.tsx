import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Fixed Wash Installations',
  description: 'Custom-engineered multi-bay wash installations for Tier 1 facilities, with centralised pressure generation and site-wide biosecurity control.',
  canonical: '/industrial/wash-installations',
});

export default function WashInstallationsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
