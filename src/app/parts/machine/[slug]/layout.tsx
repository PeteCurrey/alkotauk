import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Parts by Machine',
  description: 'Every genuine part listed against the machine it fits, with assemblies, schematics and procurement straight from the Alkota UK parts desk.',
});

export default function PartsByMachineLayout({ children }: { children: React.ReactNode }) {
  return children;
}
