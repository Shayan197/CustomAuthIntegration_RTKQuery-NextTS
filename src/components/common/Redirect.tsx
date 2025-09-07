'use client';
import { useRouter } from 'next/navigation';
import React from 'react';

type RootErrors = {
    text: string;
    linkText: string;
    linkTo: string;
};

const Redirect = ({ text, linkText, linkTo }: RootErrors): React.JSX.Element => {
    const router = useRouter();

    return (
        <p>
            {text}{' '}
            <span
                onClick={() => router.push(linkTo)}
                className="text-customJamni font-semibold cursor-pointer underline"
            >
                {linkText}
            </span>
        </p>
    );
};

export default Redirect;
