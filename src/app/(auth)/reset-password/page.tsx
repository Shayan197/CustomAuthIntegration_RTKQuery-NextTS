'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import Button from '@/components/auth/Button';
import H1 from '@/components/auth/H1';
import Icon from '@/components/auth/Icon';
import Input from '@/components/auth/Input';
import RootError from '@/components/common/RootError';
import { useForgetPasswordResetMutation } from '@/redux/services/api/auth/auth';
import { authFlowStorage } from '@/utils/authStorage.util';
import { schema } from '@/utils/authValidations.util';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const resetSchema = schema
    .pick({
        email: true,
        newPassword: true,
        confirmPassword: true,
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: 'Confirm password does not match with new password',
        path: ['confirmPassword'],
    });

type ResetForm = z.infer<typeof resetSchema>;

const Reset = (): React.JSX.Element => {
    const {
        register,
        handleSubmit,
        setError,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<ResetForm>({
        resolver: zodResolver(resetSchema),
        defaultValues: {
            email: '',
        },
    });

    const router = useRouter();
    const [resetPassword, { isLoading }] = useForgetPasswordResetMutation();

    useEffect(() => {
        const timer = window.setTimeout(() => {
            const email = authFlowStorage.getPasswordResetEmail();

            if (!email) {
                router.replace('/forget-password');
                return;
            }

            setValue('email', email, { shouldValidate: true });
        }, 0);

        return () => window.clearTimeout(timer);
    }, [router, setValue]);

    const submit: SubmitHandler<ResetForm> = async (data) => {
        try {
            const response = await resetPassword(data).unwrap();
            toast.success(response.message ?? 'Password reset successfully');
            authFlowStorage.clearPasswordResetEmail();
            router.replace('/login');
        } catch (error: unknown) {
            setError('root', {
                message: getApiErrorMessage(error),
            });
        }
    };

    return (
        <div className="font-sans flex justify-center items-center min-h-screen">
            <form
                onSubmit={handleSubmit(submit)}
                className="w-8/12 max-w-2xl shadow py-10 px-[clamp(12px,5vw,52px)] rounded-2xl flex flex-col"
            >
                <H1 name="Reset Password" />
                <Icon />
                <Input
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="Enter email"
                    register={register}
                    error={errors.email?.message}
                    readOnly
                    autoComplete="email"
                />
                <Input
                    label="New Password"
                    name="newPassword"
                    type="password"
                    placeholder="New Password"
                    register={register}
                    error={errors.newPassword?.message}
                    autoComplete="new-password"
                />
                <Input
                    label="Confirm Password"
                    name="confirmPassword"
                    type="password"
                    placeholder="Confirm Password"
                    register={register}
                    error={errors.confirmPassword?.message}
                    autoComplete="new-password"
                />
                <Button
                    isSubmitting={isSubmitting || isLoading}
                    loading="Updating..."
                    text="Reset"
                />
                <RootError error={errors.root} />
            </form>
        </div>
    );
};

export default Reset;
