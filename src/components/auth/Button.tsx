import React from 'react';
type Button = {
    isSubmitting: boolean;
    loading: string;
    text: string;
};

const Button = ({ isSubmitting, loading, text }: Button): React.JSX.Element => {
    return (
        <button
            disabled={isSubmitting}
            type="submit"
            className={
                isSubmitting
                    ? 'bg-customJamni/70 text-white py-2 mt-2 rounded-lg'
                    : 'bg-customJamni text-white py-2 mt-2 rounded-lg cursor-pointer hover:scale-[1.01] duration-100'
            }
        >
            {isSubmitting ? loading : text}
        </button>
    );
};

export default Button;
