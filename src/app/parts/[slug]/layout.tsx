import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Part Detail',
  description: 'Part detail with machine fitment, UK stock position and direct access to technical fitment advice from the Alkota UK engineering desk.',
});

export default function PartDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
