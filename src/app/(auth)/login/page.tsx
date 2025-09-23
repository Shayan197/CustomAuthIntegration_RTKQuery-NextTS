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
import { login } from '@/redux/features/authSlice';
import { useAppDispatch } from '@/redux/hooks';
import { useLoginMutation } from '@/redux/services/api/auth/auth';
import { schema } from '@/utils/authValidations.util';

const loginSchema = schema.pick({
    email: true,
    password: true,
});

type LoginForm = z.infer<typeof loginSchema>;

const Login = (): React.JSX.Element => {
    const router = useRouter();
    const dispatch = useAppDispatch();

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

    const [Login, { isLoading }] = useLoginMutation();

    const submit: SubmitHandler<LoginForm> = async (data) => {
        try {
            const response = await Login(data).unwrap();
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
                // console.log('Login Success:::::::::::::::::', response);

                setTimeout(() => {
                    router.push('/homepage');
                }, 2000);
            }
        } catch (error: any) {
            // console.log('LoginError:::::::::::::::::', error);
            const message =
                error.data?.error?.email ||
                error.data?.error?.password ||
                error.data?.error?.message ||
                'Check your Internet Connection';
            if (message.includes('User is not verified')) {
                localStorage.setItem('otpEmail', data.email);
                toast.error(message);
                setTimeout(() => {
                    router.push('/otp-verify');
                }, 2000);
            }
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
                <H1 name="Login" />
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
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Enter Password"
                    register={register}
                    error={errors.password?.message}
                />
                <Button
                    isSubmitting={isSubmitting || isLoading}
                    loading="Looging in.."
                    text="Login"
                />
                <RootError error={errors.root} />
                <Redirect text="Don't have an account?" linkText="Signup" linkTo="/signup" />
                <Redirect
                    text="Forget your password?"
                    linkText="forget password"
                    linkTo="/forget-password"
                />
            </form>
        </div>
    );
};

export default Login;
