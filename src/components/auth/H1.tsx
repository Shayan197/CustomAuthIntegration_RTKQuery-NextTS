import React from 'react';
type Head = {
    name: string;
};

const H1 = ({ name }: Head): React.JSX.Element => {
    return <h1 className="text-2xl font-semibold text-center mb-4">{name}</h1>;
};

export default H1;
