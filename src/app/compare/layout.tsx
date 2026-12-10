import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/compare' },
  title: 'Compare Equipment | Alkota UK',
  robots: {
    index: false,
    follow: false,
  },
};

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
