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

    const [udatePassword, { isLoading }] = useUpdatePasswordMutation();

    const submit: SubmitHandler<UpdatePasswordForm> = async (data) => {
        try {
            const response = await udatePassword(data).unwrap();
            if (response) {
                toast.success(response.message);
                router.push('/homepage');
            }
        } catch (error: any) {
            setError('root', {
                message:
                    error.data?.error?.oldPassword ||
                    error.data?.error?.message ||
                    'Check your internet Connection',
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
                />
                <Input
                    label="New Password"
                    name="newPassword"
                    type="password"
                    placeholder="New Password"
                    register={register}
                    error={errors.newPassword?.message}
                />
                <Input
                    label="Confirm Password"
                    name="confirmPassword"
                    type="text"
                    placeholder="Confirm Passeord"
                    register={register}
                    error={errors.confirmPassword?.message}
                />
                <Button
                    isSubmitting={isSubmitting || isLoading}
                    loading="Updating.."
                    text="Update"
                />
                <RootError error={errors.root} />
            </form>
        </div>
    );
};

export default UpdatedPassword;
