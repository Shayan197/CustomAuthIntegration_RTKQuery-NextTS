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
import { setOTPFlow } from '@/redux/features/otpSlice';
import { useAppDispatch } from '@/redux/hooks';
import { useLoginMutation } from '@/redux/services/api/auth/auth';
import { authFlowStorage, authTokenStorage } from '@/utils/authStorage.util';
import { schema } from '@/utils/authValidations.util';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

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

    const [loginRequest, { isLoading }] = useLoginMutation();

    const submit: SubmitHandler<LoginForm> = async (data) => {
        try {
            const response = await loginRequest(data).unwrap();
            const tokens = response.data;

            if (!tokens?.accessToken || !tokens.refreshToken) {
                setError('root', {
                    message: 'Login failed because the server did not return valid tokens.',
                });
                return;
            }

            toast.success(response.message ?? 'Logged in successfully');
            authFlowStorage.clearOtpContext();
            authFlowStorage.clearPasswordResetEmail();
            authTokenStorage.setTokens(tokens);
            dispatch(login(tokens));
            router.replace('/homepage');
        } catch (error: unknown) {
            const message = getApiErrorMessage(error);
            if (message.includes('User is not verified')) {
                authFlowStorage.setOtpContext(data.email, 'signup');
                dispatch(setOTPFlow('signup'));
                toast.error(message);
                router.push('/otp-verify');
                return;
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
                    autoComplete="email"
                />
                <Input
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="Enter Password"
                    register={register}
                    error={errors.password?.message}
                    autoComplete="current-password"
                />
                <Button
                    isSubmitting={isSubmitting || isLoading}
                    loading="Logging in..."
                    text="Login"
                />
                <RootError error={errors.root} />
                <Redirect text="Don't have an account?" linkText="Signup" linkTo="/signup" />
                <Redirect
                    text="Forgot your password?"
                    linkText="Forget password"
                    linkTo="/forget-password"
                />
            </form>
        </div>
    );
};

export default Login;
