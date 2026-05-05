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
import { useGetMeQuery, useUpdateMeMutation } from '@/redux/services/api/auth/auth';
import { schema } from '@/utils/authValidations.util';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const editProfileSchema = schema.pick({
    email: true,
    firstName: true,
    lastName: true,
});

type EditProfileForm = z.infer<typeof editProfileSchema>;

const EditProfile = (): React.JSX.Element => {
    const {
        register,
        handleSubmit,
        setError,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<EditProfileForm>({ resolver: zodResolver(editProfileSchema) });

    const { data: profile, isLoading: isProfileLoading } = useGetMeQuery();
    const [updateProfile, { isLoading }] = useUpdateMeMutation();

    const router = useRouter();

    useEffect(() => {
        if (!profile?.data) return;

        setValue('email', profile.data.email);
        setValue('firstName', profile.data.firstName);
        setValue('lastName', profile.data.lastName);
    }, [profile, setValue]);

    const submit: SubmitHandler<EditProfileForm> = async (data) => {
        try {
            const response = await updateProfile(data).unwrap();
            if (response) {
                toast.success(response.message ?? 'Profile updated successfully');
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
                <H1 name="Edit Profile" />
                <Icon />
                <Input
                    label="Email"
                    name="email"
                    type="email"
                    placeholder="Enter Email"
                    register={register}
                    error={errors.email?.message}
                    autoComplete="email"
                />
                <Input
                    label="First Name"
                    name="firstName"
                    type="text"
                    placeholder="Enter First Name"
                    register={register}
                    error={errors.firstName?.message}
                    autoComplete="given-name"
                />
                <Input
                    label="Last Name"
                    name="lastName"
                    type="text"
                    placeholder="Enter Last Name"
                    register={register}
                    error={errors.lastName?.message}
                    autoComplete="family-name"
                />
                <Button
                    isSubmitting={isSubmitting || isLoading || isProfileLoading}
                    loading="Updating..."
                    text="Save changes"
                />
                <RootError error={errors.root} />
            </form>
        </div>
    );
};

export default EditProfile;
