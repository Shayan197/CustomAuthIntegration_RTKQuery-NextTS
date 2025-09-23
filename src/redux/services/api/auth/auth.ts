import { apiSlice, ResponseType } from '@/redux/services/apiSlice/apiSlice';
export const authApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        signup: builder.mutation({
            query: (credentials) => ({
                url: '/signup',
                method: 'POST',
                body: credentials,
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

        getMe: builder.query<ResponseType, void>({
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
    overrideExisting: true,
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
