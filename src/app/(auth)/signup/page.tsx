'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import React from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import Button from '@/components/auth/Button';
import Gender from '@/components/auth/Gender';
import H1 from '@/components/auth/H1';
import Icon from '@/components/auth/Icon';
import Input from '@/components/auth/Input';
import Redirect from '@/components/common/Redirect';
import RootError from '@/components/common/RootError';
import { setOTPFlow } from '@/redux/features/otpSlice';
import { useAppDispatch } from '@/redux/hooks';
import { useSignupMutation } from '@/redux/services/api/auth/auth';
import { authFlowStorage } from '@/utils/authStorage.util';
import { schema } from '@/utils/authValidations.util';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const signupSchema = schema
    .pick({
        firstName: true,
        lastName: true,
        gender: true,
        email: true,
        password: true,
        confirmPassword: true,
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Confirm password does not match with new password',
        path: ['confirmPassword'],
    });

type SignupForm = z.infer<typeof signupSchema>;

const Signup = (): React.JSX.Element => {
    const [signup, { isLoading }] = useSignupMutation();
    const router = useRouter();
    const dispatch = useAppDispatch();

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });

    const submit: SubmitHandler<SignupForm> = async (data) => {
        try {
            const response = await signup(data).unwrap();
            if (response) {
                toast.success(response.message ?? 'Signup successful');
                authFlowStorage.setOtpContext(data.email, 'signup');
                dispatch(setOTPFlow('signup'));
                router.push('/otp-verify');
            }
        } catch (error: unknown) {
            toast.error(getApiErrorMessage(error));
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
                <H1 name="Signup Form" />
                <Icon />
                <Input
                    label="First Name"
                    name="firstName"
                    type="text"
                    placeholder="First Name"
                    register={register}
                    error={errors.firstName?.message}
                    autoComplete="given-name"
                />
                <Input
                    label="Last Name"
                    name="lastName"
                    type="text"
                    placeholder="Last Name"
                    register={register}
                    error={errors.lastName?.message}
                    autoComplete="family-name"
                />
                <Gender
                    label="Gender"
                    name="gender"
                    register={register}
                    error={errors.gender?.message}
                />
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
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Enter Password"
                    register={register}
                    error={errors.password?.message}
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
                    loading="Registering..."
                    text="Create account"
                />
                <RootError error={errors.root} />
                <Redirect text="Have an account ?" linkText="Login" linkTo="/login" />
            </form>
        </div>
    );
};

export default Signup;
