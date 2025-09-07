import React from 'react';

type InputProps = {
    label: string;
    name: string;
    type?: string;
    placeholder?: string;
    register: any;
    error?: string;
};

const Input = ({
    label,
    name,
    type = 'text',
    placeholder,
    register,
    error,
}: InputProps): React.JSX.Element => {
    return (
        <div className="flex flex-col gap-1 mb-6 relative">
            <label className="font-medium">{label}</label>
            <input
                {...register(name)}
                type={type}
                placeholder={placeholder}
                className={`outline-none px-4 py-2 border rounded-lg ${
                    error ? 'border-red-500' : 'border-gray-300'
                }`}
            />
            {error && <p className="absolute top-full mt-1 text-red-500 text-sm">{error}</p>}
        </div>
    );
};

export default Input;
