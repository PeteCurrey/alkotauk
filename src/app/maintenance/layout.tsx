import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'System Maintenance',
  description: 'The Alkota UK site is briefly offline for maintenance. Call the UK desk if you need a machine, a part or a service visit in the meantime.',
  noIndex: true,
});

export default function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
