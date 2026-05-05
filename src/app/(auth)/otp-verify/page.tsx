'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import Button from '@/components/auth/Button';
import H1 from '@/components/auth/H1';
import Icon from '@/components/auth/Icon';
import OtpInput from '@/components/auth/Otp';
import RootError from '@/components/common/RootError';
import { RootState } from '@/redux';
import { login } from '@/redux/features/authSlice';
import { clearOTPFlow } from '@/redux/features/otpSlice';
import { useAppSelector, useAppDispatch } from '@/redux/hooks';
import {
    useForgetPasswordMutation,
    useForgetPasswordOtpVerifyMutation,
    useOtpResendMutation,
    useOtpVerifyMutation,
} from '@/redux/services/api/auth/auth';
import type { OtpFlow } from '@/types/auth';
import { maskEmail, formatTime } from '@/utils/auth.util';
import { authFlowStorage, authTokenStorage } from '@/utils/authStorage.util';
import { schema } from '@/utils/authValidations.util';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const OTP_LENGTH = 6;
const MAX_RESEND_ATTEMPTS = 3;

const otpVerifySchema = schema.pick({
    otp: true,
});

type OtpVerifyForm = z.infer<typeof otpVerifySchema>;

type OtpContext = {
    email: string;
    flow: OtpFlow;
};

const getResendCooldown = (attempt: number) => {
    if (attempt === 1) return 10;
    if (attempt === 2) return 60 * 60;
    return 24 * 60 * 60;
};

const OtpVerify = (): React.JSX.Element => {
    const [otp, setOtp] = useState(Array<string>(OTP_LENGTH).fill(''));
    const [otpContext, setOtpContext] = useState<OtpContext | null>(null);
    const [resendAttempts, setResendAttempts] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);

    const router = useRouter();
    const fallbackFlow = useAppSelector((state: RootState) => state.otp.flow);
    const fallbackFlowRef = useRef(fallbackFlow);
    const dispatch = useAppDispatch();
    const inputsRef = useRef<HTMLInputElement[]>([]);

    const {
        register,
        handleSubmit,
        setValue,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<OtpVerifyForm>({
        resolver: zodResolver(otpVerifySchema),
    });

    const [verifySignupOtp, { isLoading: isVerifySignupLoading }] = useOtpVerifyMutation();
    const [resendSignupOtp, { isLoading: isSignupResendLoading }] = useOtpResendMutation();
    const [requestPasswordOtp, { isLoading: isPasswordResendLoading }] =
        useForgetPasswordMutation();
    const [verifyPasswordOtp, { isLoading: isVerifyPasswordLoading }] =
        useForgetPasswordOtpVerifyMutation();

    const isResending = isSignupResendLoading || isPasswordResendLoading;
    const isVerifying = isVerifySignupLoading || isVerifyPasswordLoading;
    const canResend = timeLeft === 0 && resendAttempts < MAX_RESEND_ATTEMPTS;
    const maskedEmail = useMemo(() => maskEmail(otpContext?.email ?? ''), [otpContext?.email]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const email = authFlowStorage.getOtpEmail();
            const activeFlow = authFlowStorage.getOtpFlow() ?? fallbackFlowRef.current;

            if (!email || !activeFlow) {
                router.replace('/login');
                return;
            }

            setOtpContext({ email, flow: activeFlow });
        }, 0);

        return () => window.clearTimeout(timer);
    }, [router]);

    useEffect(() => {
        setValue('otp', otp.join(''), { shouldValidate: otp.every(Boolean) });
    }, [otp, setValue]);

    useEffect(() => {
        if (timeLeft === 0) return undefined;

        const interval = window.setInterval(() => {
            setTimeLeft((prev) => Math.max(prev - 1, 0));
        }, 1000);

        return () => window.clearInterval(interval);
    }, [timeLeft]);

    const handleChange = (value: string, idx: number) => {
        const digit = value.replace(/\D/g, '').slice(-1);
        const nextOtp = [...otp];
        nextOtp[idx] = digit;
        setOtp(nextOtp);

        if (digit && idx < OTP_LENGTH - 1) {
            inputsRef.current[idx + 1]?.focus();
        }
    };

    const handleResend = async () => {
        if (!otpContext || !canResend) return;

        try {
            const response =
                otpContext.flow === 'forget'
                    ? await requestPasswordOtp({ email: otpContext.email }).unwrap()
                    : await resendSignupOtp({ email: otpContext.email }).unwrap();

            toast.success(response.message ?? 'Verification code sent');
            const nextAttempt = resendAttempts + 1;
            setResendAttempts(nextAttempt);
            setTimeLeft(getResendCooldown(nextAttempt));
        } catch (error: unknown) {
            setError('root', {
                message: getApiErrorMessage(error),
            });
        }
    };

    const submit: SubmitHandler<OtpVerifyForm> = async (data) => {
        if (!otpContext) {
            setError('root', { message: 'Email not found. Please restart the process.' });
            return;
        }

        const payload = {
            otp: Number(data.otp),
            email: otpContext.email,
        };

        if (otpContext.flow === 'signup') {
            try {
                const response = await verifySignupOtp(payload).unwrap();
                const tokens = response.data;

                if (!tokens?.accessToken || !tokens.refreshToken) {
                    setError('root', {
                        message: 'Verification succeeded, but login tokens were missing.',
                    });
                    return;
                }

                toast.success(response.message ?? 'Account verified successfully');
                authFlowStorage.clearOtpContext();
                authTokenStorage.setTokens(tokens);
                dispatch(clearOTPFlow());
                dispatch(login(tokens));
                router.replace('/homepage');
            } catch (error: unknown) {
                setError('root', {
                    message: getApiErrorMessage(error),
                });
            }
            return;
        }

        try {
            const response = await verifyPasswordOtp(payload).unwrap();

            toast.success(response.message ?? 'OTP verified successfully');
            authFlowStorage.setPasswordResetEmail(otpContext.email);
            authFlowStorage.clearOtpContext();
            dispatch(clearOTPFlow());
            router.push('/reset-password');
        } catch (error: unknown) {
            setError('root', {
                message: getApiErrorMessage(error),
            });
        }
    };

    if (!otpContext) {
        return (
            <div className="font-sans flex justify-center items-center bg-gray-100 min-h-screen">
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div className="font-sans flex justify-center items-center bg-gray-100 min-h-screen">
            <form
                onSubmit={handleSubmit(submit)}
                className="w-8/12 max-w-2xl shadow py-10 px-[clamp(12px,5vw,52px)] bg-white rounded-2xl flex flex-col"
            >
                <H1 name="OTP Verification" />
                <p className="text-center">Enter the 6-digit code sent to</p>
                <p className="text-center font-semibold mb-6">{maskedEmail}</p>
                <Icon />
                <div className="flex gap-4 justify-center">
                    {otp.map((digit, idx) => (
                        <OtpInput
                            key={idx}
                            value={digit}
                            idx={idx}
                            handleChange={handleChange}
                            inputsRef={inputsRef}
                            error={errors.otp?.message}
                        />
                    ))}
                </div>

                <input type="hidden" {...register('otp')} />
                <p className="text-center mt-6">
                    Didn&apos;t receive code?{' '}
                    <button
                        type="button"
                        disabled={!canResend || isResending}
                        onClick={handleResend}
                        className={
                            !canResend || isResending
                                ? 'text-customJamni/50 font-semibold underline'
                                : 'text-customJamni font-semibold cursor-pointer underline'
                        }
                    >
                        {canResend ? 'Resend Code' : `Resend in ${formatTime(timeLeft)}`}
                    </button>
                </p>
                <div className="h-6">
                    {errors.otp && (
                        <span className="mt-1 text-red-400 text-xs">{errors.otp.message}</span>
                    )}
                </div>
                <Button
                    isSubmitting={isSubmitting || isVerifying || isResending}
                    loading={isResending ? 'Sending...' : 'Confirming...'}
                    text="Confirm"
                />
                <RootError error={errors.root} />
            </form>
        </div>
    );
};

export default OtpVerify;
