import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Request a Part',
  description: 'Send a parts request to the Alkota UK engineering desk. Give a serial number or a description and the desk identifies the right component.',
  canonical: '/parts/request',
});

export default function PartsRequestLayout({ children }: { children: React.ReactNode }) {
  return children;
}
