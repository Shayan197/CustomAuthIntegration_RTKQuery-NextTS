import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '@/services/api/baseQuery';

export const authApi = createApi({
    reducerPath: 'authApi',
    baseQuery: baseQueryWithReauth,
    tagTypes: ['UserProfile'],
    endpoints: (builder) => ({
        signup: builder.mutation({
            query: (signupData) => ({
                url: '/signup',
                method: 'POST',
                body: signupData,
            }),
        }),

        otpVerify: builder.mutation({
            query: ({ otp, email }) => ({
                url: '/otp-verify',
                method: 'POST',
                body: { otp, email },
            }),
        }),

        otpResend: builder.mutation({
            query: ({ email }) => ({
                url: '/otp-resend',
                method: 'POST',
                body: { email },
            }),
        }),

        login: builder.mutation({
            query: (credentials) => ({
                url: '/login',
                method: 'POST',
                body: credentials,
            }),
        }),

        getMe: builder.query<any, void>({
            query: () => '/me',
            providesTags: ['UserProfile'],
        }),

        updateMe: builder.mutation({
            query: (updateData) => ({
                url: '/me',
                method: 'PATCH',
                body: updateData,
            }),
            invalidatesTags: ['UserProfile'],
        }),

        updatePassword: builder.mutation({
            query: (passwordData) => ({
                url: '/password/update',
                method: 'POST',
                body: passwordData,
            }),
        }),

        forgetPassword: builder.mutation({
            query: ({ email }) => ({
                url: '/password/forgot',
                method: 'POST',
                body: { email },
            }),
        }),

        forgetPasswordOtpVerify: builder.mutation({
            query: ({ email, otp }) => ({
                url: '/password/otp-verify',
                method: 'POST',
                body: { email, otp },
            }),
        }),
        forgetPasswordReset: builder.mutation({
            query: (passwordData) => ({
                url: '/password/reset',
                method: 'POST',
                body: passwordData,
            }),
        }),
    }),
});

export const {
    useSignupMutation,
    useOtpVerifyMutation,
    useOtpResendMutation,
    useLoginMutation,
    useGetMeQuery,
    useUpdateMeMutation,
    useUpdatePasswordMutation,
    useForgetPasswordMutation,
    useForgetPasswordOtpVerifyMutation,
    useForgetPasswordResetMutation,
    useLazyGetMeQuery,
    usePrefetch,
} = authApi;
