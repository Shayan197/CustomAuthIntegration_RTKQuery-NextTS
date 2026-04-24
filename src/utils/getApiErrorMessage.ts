export const getApiErrorMessage = (error: any, fallback = 'Check your Internet Connection') => {
    return (
        error?.data?.error?.email ||
        error?.data?.error?.password ||
        error?.data?.error?.otp ||
        error?.data?.error?.newPassword ||
        error?.data?.error?.confirmPassword ||
        error?.data?.error?.oldPassword ||
        error?.data?.error?.message ||
        error.message ||
        fallback
    );
};
