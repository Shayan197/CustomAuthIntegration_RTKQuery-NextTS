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
import RootError from '@/components/common/RootError';
import { useUpdatePasswordMutation } from '@/redux/services/api/auth/auth';
import { schema } from '@/utils/authValidations.util';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const updatePasswordSchema = schema
    .pick({
        oldPassword: true,
        newPassword: true,
        confirmPassword: true,
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: 'Confirm password does not match with new password',
        path: ['confirmPassword'],
    });

type UpdatePasswordForm = z.infer<typeof updatePasswordSchema>;

const UpdatedPassword = (): React.JSX.Element => {
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<UpdatePasswordForm>({ resolver: zodResolver(updatePasswordSchema) });

    const router = useRouter();

    const [updatePassword, { isLoading }] = useUpdatePasswordMutation();

    const submit: SubmitHandler<UpdatePasswordForm> = async (data) => {
        try {
            const response = await updatePassword(data).unwrap();
            if (response) {
                toast.success(response.message ?? 'Password updated successfully');
                router.replace('/homepage');
            }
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
                <H1 name="Update Password" />
                <Icon />
                <Input
                    label="Old Password"
                    name="oldPassword"
                    type="password"
                    placeholder="Enter Old Password"
                    register={register}
                    error={errors.oldPassword?.message}
                    autoComplete="current-password"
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
                    text="Update"
                />
                <RootError error={errors.root} />
            </form>
        </div>
    );
};

export default UpdatedPassword;
