import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Machine Configurator',
  description: 'Answer a short set of questions on temperature, flow, pressure and duty cycle, and get a shortlist of Alkota machines that match the work.',
  canonical: '/configurator',
});

export default function ConfiguratorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
