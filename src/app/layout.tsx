import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VSY Box Cricket - Book Your 360° Cricket Experience',
  description: 'Premium indoor box cricket with 360° nets, pro lighting, and instant booking. Book your slot today at VSY Box Cricket.',
  keywords: 'box cricket, indoor cricket, cricket nets, sports arena, cricket booking, Hyderabad cricket',
  openGraph: {
    title: 'VSY Box Cricket - Book Your 360° Cricket Experience',
    description: 'Premium indoor box cricket with 360° nets, pro lighting, and instant booking.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#070B1C] text-[#F4F6FF]">
        {children}
        <div className="grain-overlay" />
      </body>
    </html>
  );
}
