'use client';

import { ThemeProvider } from 'next-themes';
import { ReactNode, useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/redux';
import { login } from '@/redux/features/authSlice';
import { useAppDispatch } from '@/redux/hooks';

type ProvidersProps = {
    children: ReactNode;
};

// =======================
// Rehydration Component
// =======================
const Rehydration = ({ children }: { children: ReactNode }) => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        try {
            const accessToken = localStorage.getItem('accessToken');
            const refreshToken = localStorage.getItem('refreshToken');

            if (accessToken && refreshToken) {
                // ✅ redux ko sync karo localStorage ke saath
                dispatch(login({ accessToken, refreshToken }));
            }
        } catch (err) {
            console.error('Rehydration error:', err);
        }
    }, [dispatch]);

    return <>{children}</>;
};

// =======================
// Main Providers Wrapper
// =======================
const Providers = ({ children }: ProvidersProps) => {
    return (
        <Provider store={store}>
            {/*attribute="data-theme" ensures next-themes toggles `data-theme` on <html>
            defaultTheme="dark" ensures first-time users see dark.
            enableSystem={false} -> do not auto-follow OS. Set true if you want system preference.*/}
            <ThemeProvider attribute="data-theme" defaultTheme="" enableSystem={false}>
                <Rehydration>{children}</Rehydration>
            </ThemeProvider>
        </Provider>
    );
};

export default Providers;
