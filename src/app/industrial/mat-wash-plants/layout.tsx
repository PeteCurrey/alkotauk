import { generateSeo } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateSeo({
  title: 'Access Mat Wash Plants',
  description: 'High-volume access mat wash plants engineered for oil and gas, renewables and utilities, built to hold biosecurity compliance on sensitive sites.',
  canonical: '/industrial/mat-wash-plants',
});

export default function MatWashPlantsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
