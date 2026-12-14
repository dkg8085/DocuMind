import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { StoreProvider } from '@/store/StoreProvider';
import { ToastProvider } from '@/components/ToastProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'DocuMind AI — Chat with your documents',
  description: 'Find clear, source-backed answers in your documents.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <StoreProvider>
          <ToastProvider>{children}</ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
