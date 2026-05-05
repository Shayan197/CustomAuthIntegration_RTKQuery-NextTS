import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import React from 'react';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Providers from '@/app/providers';

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
});

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
});

export const metadata: Metadata = {
    title: 'Custom Auth Integration',
    description: 'Next.js authentication flow with Redux Toolkit Query and token refresh.',
};

const RootLayout = ({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) => {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
                <Providers>
                    {children}
                    <Toaster
                        position="bottom-right"
                        toastOptions={{
                            style: {
                                padding: '16px',
                                borderRadius: '12px',
                                background: '#333',
                                color: '#fff',
                                fontSize: '14px',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                            },
                            success: {
                                iconTheme: {
                                    primary: 'green',
                                    secondary: 'white',
                                },
                            },
                            error: {
                                iconTheme: {
                                    primary: 'red',
                                    secondary: 'white',
                                },
                            },
                        }}
                    />
                </Providers>
            </body>
        </html>
    );
};

export default RootLayout;
