'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import React from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import Button from '@/components/auth/Button';
import H1 from '@/components/auth/H1';
import Icon from '@/components/auth/Icon';
import Input from '@/components/auth/Input';
import Redirect from '@/components/common/Redirect';
import RootError from '@/components/common/RootError';
import { setOTPFlow } from '@/redux/features/otpSlice';
import { useAppDispatch } from '@/redux/hooks';
import { useForgetPasswordMutation } from '@/redux/services/api/auth/auth';
import { authFlowStorage } from '@/utils/authStorage.util';
import { schema } from '@/utils/authValidations.util';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const forgetPasswordSchema = schema.pick({
    email: true,
});

type ForgetPasswordForm = z.infer<typeof forgetPasswordSchema>;

const ForgetPassword = (): React.JSX.Element => {
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<ForgetPasswordForm>({ resolver: zodResolver(forgetPasswordSchema) });

    const router = useRouter();
    const dispatch = useAppDispatch();

    const [ForgetPassword, { isLoading }] = useForgetPasswordMutation();

    const submit: SubmitHandler<ForgetPasswordForm> = async (data) => {
        try {
            const response = await ForgetPassword(data).unwrap();
            if (response) {
                toast.success(response.message ?? 'Verification code sent');
                authFlowStorage.setOtpContext(data.email, 'forget');
                authFlowStorage.clearPasswordResetEmail();
                dispatch(setOTPFlow('forget'));
                router.push('/otp-verify');
            }
        } catch (error: unknown) {
            setError('root', {
                message: getApiErrorMessage(error),
            });
        }
    };
    return (
        <div className="font-sans flex justify-center items-center bg-gray-100 min-h-screen">
            <form
                onSubmit={handleSubmit(submit)}
                className="w-8/12 max-w-2xl shadow py-10 px-[clamp(12px,5vw,52px)] bg-white rounded-2xl flex flex-col"
            >
                <H1 name="Forgot Password" />
                <p className="text-center">
                    Enter your email to get a <span className="font-medium">6-digit</span>
                </p>
                <p className="text-center font-medium mb-6">verification code</p>
                <Icon />
                <Input
                    label="Enter your email"
                    name="email"
                    type="email"
                    placeholder="Enter Email"
                    register={register}
                    error={errors.email?.message}
                    autoComplete="email"
                />
                <Button
                    isSubmitting={isSubmitting || isLoading}
                    loading="Sending.."
                    text="Send OTP"
                />
                <RootError error={errors.root} />
                <Redirect text="Instead login with email?" linkText="Login" linkTo="/login" />
            </form>
        </div>
    );
};

export default ForgetPassword;
