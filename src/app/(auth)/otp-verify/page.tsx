'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import React, { useRef, useEffect, useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import Button from '@/components/auth/Button';
import H1 from '@/components/auth/H1';
import Icon from '@/components/auth/Icon';
import OtpInput from '@/components/auth/Otp';
import RootError from '@/components/common/RootError';
import { login } from '@/redux/features/authSlice';
import { useAppSelector, useAppDispatch } from '@/redux/hooks';
import {
    useOtpResendMutation,
    useOtpVerifyMutation,
    useForgetPasswordOtpVerifyMutation,
} from '@/redux/services/api/auth/auth';
import { RootState } from '@/redux/store';
import { maskEmail, formatTime } from '@/utils/auth.util';
import { schema } from '@/utils/authValidations.util';

const otpVerifySchema = schema.pick({
    otp: true,
});

type OtpVerifyForm = z.infer<typeof otpVerifySchema>;

const OtpVerify = (): React.JSX.Element => {
    //otp array
    const [otp, setOtp] = React.useState(['', '', '', '', '', '']);
    //Mask origional email like this Abc***23@gmail.com
    const [newEmail, setNewEmail] = useState<string>('');
    // Counts how many time resend button is clicked then decides time for disabling Resend Button
    const [countResendFailed, setCountResendFailed] = useState<number>(0);
    // Make Resend button enable or disable according to time
    const [canResend, setCanResend] = useState(true);
    // Time (in seconds) left before the resend button becomes active again.
    const [timeLeft, setTimeLeft] = useState(0);

    const router = useRouter();

    const flow = useAppSelector((state: RootState) => state.otp.flow);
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

    const handleChange = (value: string, idx: number) => {
        const newOtp = [...otp];
        newOtp[idx] = value.slice(-1); //here setValue useEffect call
        setOtp(newOtp);
        if (value && idx < 5) inputsRef.current[idx + 1]?.focus();
    };

    // keep hidden input updated and joins otp(Array) state value eg:["1","2","3",..] -> ["123.."]
    useEffect(() => {
        setValue('otp', otp.join(''));
    }, [otp, setValue]);

    //always remember email and set it on screen like Abc***23@gmail.com until successed(navigate to next screen)
    useEffect(() => {
        const otpEmail = localStorage.getItem('otpEmail');
        if (otpEmail) {
            setNewEmail(maskEmail(otpEmail));
        }
    }, []);

    //sets value in setTimeLeft eg:(10s or 1hr or 1day) state according to countResendFailed state eg:(setCountFaild = 1,2 or 3)
    useEffect(() => {
        if (countResendFailed === 0) return;

        let duration = 0;
        if (countResendFailed === 1) duration = 10;
        else if (countResendFailed === 2) duration = 60 * 60;
        else if (countResendFailed >= 3) duration = 24 * 60 * 60;

        setCanResend(false); //Disable resend button
        setTimeLeft(duration);

        const interval = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setCanResend(true); //Enable resend button
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [countResendFailed]);
    //mutations
    const [OtpVerify, { isLoading }] = useOtpVerifyMutation();
    const [otpResend, { isLoading: isOtpResendLoading }] = useOtpResendMutation();
    const [ForgetPassword, { isLoading: isForgetPasswordLoading }] =
        useForgetPasswordOtpVerifyMutation();
    //resend handler
    const handleResend = async () => {
        try {
            const response = await otpResend({ email: localStorage.getItem('otpEmail') }).unwrap();
            if (response) {
                toast.success('otp resent sccessfully');
                setCountResendFailed((prev) => prev + 1);
            }
        } catch (error: any) {
            setError('root', {
                message: error.data?.error?.message || error.data?.error?.email,
            });
        }
    };
    //submit handler
    const submit: SubmitHandler<OtpVerifyForm> = async (data) => {
        const email = localStorage.getItem('otpEmail');
        if (!email) {
            setError('root', { message: 'Email not found. Please restart the process.' });
            return;
        }
        const payload = {
            otp: Number(data.otp),
            email,
        };
        if (flow === 'signup') {
            try {
                const response = await OtpVerify(payload).unwrap();
                if (response) {
                    toast.success(response.message);
                    localStorage.removeItem('otpEmail');
                    localStorage.setItem('accessToken', response.data?.accessToken);
                    localStorage.setItem('refreshToken', response.data?.refreshToken);
                    dispatch(
                        login({
                            accessToken: response.data?.accessToken,
                            refreshToken: response.data?.refreshToken,
                        }),
                    );
                    setTimeout(() => {
                        router.push('/homepage');
                    }, 2000);
                }
            } catch (error: any) {
                const message =
                    error.data?.error?.email ||
                    error.data?.error?.otp ||
                    error.data?.error?.message ||
                    'Check your Internet Connection';
                setError('root', {
                    message,
                });
            }
        } else if (flow === 'forget') {
            try {
                const response = await ForgetPassword(payload).unwrap();
                if (response) {
                    toast.success(response.message);
                    localStorage.removeItem('otpEmail');
                    setTimeout(() => {
                        router.push('/reset-password');
                    }, 2000);
                }
            } catch (error: any) {
                const message =
                    error.data?.error?.email ||
                    error.data?.error?.otp ||
                    error.data?.error?.message ||
                    'Check your Internet Connection';
                setError('root', {
                    message,
                });
            }
        }
    };

    return (
        <div className="font-sans flex justify-center items-center bg-gray-100 min-h-screen">
            <form
                onSubmit={handleSubmit(submit)}
                className="w-8/12 max-w-2xl shadow py-10 px-[clamp(12px,5vw,52px)] bg-white rounded-2xl flex flex-col"
            >
                <H1 name="OTP Verification" />
                <p className="text-center">Enter 6 digit otp we have just sent to</p>
                <p className="text-center font-semibold mb-6">{newEmail}</p>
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

                {/* hidden input for RHF */}
                <input type="hidden" {...register('otp')} />
                <p className="text-center mt-6">
                    Didn&apos;t receive code?{' '}
                    <button
                        type="button"
                        disabled={!canResend || isOtpResendLoading || countResendFailed >= 3}
                        onClick={handleResend}
                        className={
                            !canResend || isOtpResendLoading || countResendFailed >= 3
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
                    isSubmitting={
                        isSubmitting || isLoading || isOtpResendLoading || isForgetPasswordLoading
                    }
                    loading={isOtpResendLoading ? 'Confirm' : 'Confirming...'}
                    text="Confirm"
                />
                <RootError error={errors.root} />
            </form>
        </div>
    );
};

export default OtpVerify;
