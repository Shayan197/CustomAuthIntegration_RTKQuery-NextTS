'use client';

import { useTheme } from 'next-themes';
import React, { useEffect, useState } from 'react';
import { MoonIcon, SunIcon } from '@/assets/svg/index';

export const ThemeToggle = (): React.JSX.Element => {
    const { setTheme, resolvedTheme } = useTheme();
    // Prevent hydration error
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setIsMounted(true), 0);
        return () => clearTimeout(t);
    }, []);

    if (!isMounted) {
        // Do NOT render theme-dependent UI before mount
        return <></>;
    }

    const toggleTheme = () => {
        const next = resolvedTheme === 'dark' ? 'light' : 'dark';
        setTheme(next);
    };

    return (
        <div onClick={toggleTheme} className="absolute right-9 top-24 cursor-pointer z-10">
            {resolvedTheme === 'dark' ? (
                <SunIcon color="white" size={32} />
            ) : (
                <MoonIcon color="black" size={32} fill="black" />
            )}
        </div>
    );
};
