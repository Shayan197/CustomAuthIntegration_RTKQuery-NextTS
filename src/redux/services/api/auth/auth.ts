import { apiSlice, ResponseType } from '@/redux/services/apiSlice/apiSlice';
import type {
    AuthTokens,
    EmailRequest,
    LoginRequest,
    OtpVerifyRequest,
    ResetPasswordRequest,
    SignupRequest,
    UpdatePasswordRequest,
    UpdateProfileRequest,
    UserProfile,
} from '@/types/auth';

type MessageResponse = ResponseType<null>;
type AuthResponse = ResponseType<AuthTokens>;
type UserProfileResponse = ResponseType<UserProfile>;

export const authApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        signup: builder.mutation<MessageResponse, SignupRequest>({
            query: (credentials) => ({
                url: '/signup',
                method: 'POST',
                body: credentials,
            }),
        }),

        otpVerify: builder.mutation<AuthResponse, OtpVerifyRequest>({
            query: ({ otp, email }) => ({
                url: '/otp-verify',
                method: 'POST',
                body: { otp, email },
            }),
        }),

        otpResend: builder.mutation<MessageResponse, EmailRequest>({
            query: ({ email }) => ({
                url: '/otp-resend',
                method: 'POST',
                body: { email },
            }),
        }),

        login: builder.mutation<AuthResponse, LoginRequest>({
            query: (credentials) => ({
                url: '/login',
                method: 'POST',
                body: credentials,
            }),
        }),

        getMe: builder.query<UserProfileResponse, void>({
            query: () => '/me',
            providesTags: ['UserProfile'],
        }),

        updateMe: builder.mutation<UserProfileResponse, UpdateProfileRequest>({
            query: (updateData) => ({
                url: '/me',
                method: 'PATCH',
                body: updateData,
            }),
            invalidatesTags: ['UserProfile'],
        }),

        updatePassword: builder.mutation<MessageResponse, UpdatePasswordRequest>({
            query: (passwordData) => ({
                url: '/password/update',
                method: 'POST',
                body: passwordData,
            }),
        }),

        forgetPassword: builder.mutation<MessageResponse, EmailRequest>({
            query: ({ email }) => ({
                url: '/password/forgot',
                method: 'POST',
                body: { email },
            }),
        }),

        forgetPasswordOtpVerify: builder.mutation<MessageResponse, OtpVerifyRequest>({
            query: ({ email, otp }) => ({
                url: '/password/otp-verify',
                method: 'POST',
                body: { email, otp },
            }),
        }),
        forgetPasswordReset: builder.mutation<MessageResponse, ResetPasswordRequest>({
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
