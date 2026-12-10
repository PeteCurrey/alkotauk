import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Containerised Wash Systems',
  description: 'Self-contained containerised wash hubs for high-security infrastructure projects and remote sites. Portable, secure and ready to deploy.',
  canonical: '/industrial/containerised',
});

export default function ContainerisedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
