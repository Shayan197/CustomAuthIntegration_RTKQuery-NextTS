'use client';

import Link from 'next/link';
import React from 'react';

type RedirectProps = {
    text: string;
    linkText: string;
    linkTo: string;
};

const Redirect = ({ text, linkText, linkTo }: RedirectProps): React.JSX.Element => {
    return (
        <p>
            {text}{' '}
            <Link href={linkTo} className="text-customJamni font-semibold underline">
                {linkText}
            </Link>
        </p>
    );
};

export default Redirect;
