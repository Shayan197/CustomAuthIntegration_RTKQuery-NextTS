import React from 'react';
import type { FieldValues, Path, UseFormRegister } from 'react-hook-form';

type GenderProps<T extends FieldValues> = {
    label: string;
    name: Path<T>;
    register: UseFormRegister<T>;
    error?: string;
};

const Gender = <T extends FieldValues>({
    label,
    name,
    register,
    error,
}: GenderProps<T>): React.JSX.Element => {
    return (
        <div className="flex flex-col gap-1 mb-4 relative">
            <label className="font-medium">{label}</label>
            <div className="flex justify-around">
                <label className="flex items-center gap-2">
                    <input type="radio" value="male" {...register(name)} />
                    Male
                </label>
                <label className="flex items-center gap-2">
                    <input type="radio" value="female" {...register(name)} />
                    Female
                </label>
                <label className="flex items-center gap-2">
                    <input type="radio" value="other" {...register(name)} />
                    Other
                </label>
            </div>
            {error && <p className="absolute top-full text-red-500 text-sm">{error}</p>}
        </div>
    );
};

export default Gender;
