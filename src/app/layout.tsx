import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Vishnu PV — Video Editor & Digital Marketer', description: 'Vishnu PV — video editing, cinematic production and digital marketing portfolio.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
