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
import { useForgetPasswordMutation } from '@/redux/services//api/auth/auth';
import { schema } from '@/utils/authValidations.util';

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
                toast.success(response.message);
                localStorage.setItem('otpEmail', data.email);
                dispatch(setOTPFlow('forget'));
                setTimeout(() => {
                    router.push('/otp-verify');
                }, 2000);
                // console.log('FORGETPASSWORDSUCCESS:::::::::', response);
            }
        } catch (error: any) {
            const message =
                error.data?.error?.message ||
                error.data?.error?.email ||
                'Check your internet connection';
            setError('root', {
                message,
            });
        }
    };
    return (
        <div className="font-sans flex justify-center items-center bg-gray-100 min-h-screen">
            <form
                onSubmit={handleSubmit(submit)}
                className="w-8/12 max-w-2xl shadow py-10 px-[clamp(12px,5vw,52px)] bg-white rounded-2xl flex flex-col"
            >
                <H1 name="Forget Password" />
                <p className="text-center">
                    Enter you email to get <span className="font-medium">6-digit</span>
                </p>
                <p className="text-center font-medium mb-6">Verificatin Code</p>
                <Icon />
                <Input
                    label="Enter your email"
                    name="email"
                    type="email"
                    placeholder="Enter Email"
                    register={register}
                    error={errors.email?.message}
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
