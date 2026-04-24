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
import { useUpdateMeMutation } from '@/redux/services/api/auth/auth';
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
        formState: { errors, isSubmitting },
    } = useForm<EditProfileForm>({ resolver: zodResolver(editProfileSchema) });

    const [setUpdate, { isLoading }] = useUpdateMeMutation();

    const router = useRouter();

    const submit: SubmitHandler<EditProfileForm> = async (data) => {
        try {
            const response = await setUpdate(data).unwrap();
            if (response) {
                toast.success(response.message);
                setTimeout(() => {
                    router.push('/homepage');
                }, 2000);
            }
        } catch (error: any) {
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
                />
                <Input
                    label="First Name"
                    name="firstName"
                    type="text"
                    placeholder="Enter First Name"
                    register={register}
                    error={errors.firstName?.message}
                />
                <Input
                    label="Last Name"
                    name="lastName"
                    type="text"
                    placeholder="Enter Last Name"
                    register={register}
                    error={errors.lastName?.message}
                />
                <Button isSubmitting={isSubmitting || isLoading} loading="Updating.." text="Edit" />
                <RootError error={errors.root} />
            </form>
        </div>
    );
};

export default EditProfile;
