import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'Doctor Tracker', description: 'Secure admin portal to manage doctors and patients' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
