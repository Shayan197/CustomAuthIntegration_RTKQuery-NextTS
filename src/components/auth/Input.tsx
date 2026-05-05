import React from 'react';
import type { FieldValues, Path, UseFormRegister } from 'react-hook-form';

type InputProps<T extends FieldValues> = {
    label: string;
    name: Path<T>;
    type?: React.HTMLInputTypeAttribute;
    placeholder?: string;
    register: UseFormRegister<T>;
    error?: string;
    readOnly?: boolean;
    autoComplete?: string;
};

const Input = <T extends FieldValues>({
    label,
    name,
    type = 'text',
    placeholder,
    register,
    error,
    readOnly = false,
    autoComplete,
}: InputProps<T>): React.JSX.Element => {
    return (
        <div className="flex flex-col gap-1 mb-6 relative">
            <label className="font-medium">{label}</label>
            <input
                {...register(name)}
                type={type}
                placeholder={placeholder}
                readOnly={readOnly}
                autoComplete={autoComplete}
                className={`outline-none px-4 py-2 border rounded-lg ${
                    error ? 'border-red-500' : 'border-gray-300'
                } ${readOnly ? 'bg-gray-100 text-gray-600' : 'bg-white'}`}
            />
            {error && <p className="absolute top-full mt-1 text-red-500 text-sm">{error}</p>}
        </div>
    );
};

export default Input;
