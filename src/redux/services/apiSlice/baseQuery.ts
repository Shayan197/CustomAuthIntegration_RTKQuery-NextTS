import {
    fetchBaseQuery,
    BaseQueryFn,
    FetchArgs,
    FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { BASE_URL } from '@/constants/config';
import PUBLIC_ENDPOINTS from '@/redux/services/apiSlice/publishEndpoints';
import { tokenManager } from '@/redux/services/apiSlice/tokenManager';
import { RootState } from '@/redux/store';
import handleResponseTransformation from '@/utils/responseTranformer';

const baseQuery = fetchBaseQuery({
    baseUrl: BASE_URL,
    prepareHeaders: (headers, { getState, endpoint }) => {
        const state = getState() as RootState;
        // const token = localStorage.getItem('accessToken');
        const token = state.auth.accessToken; //Read token from the redux store
        if (token && !PUBLIC_ENDPOINTS.includes(endpoint)) {
            headers.set('Authorization', `Bearer ${token}`);
        }
        return headers;
    },
});

export const baseQueryWithReauth: BaseQueryFn<
    string | FetchArgs,
    unknown,
    FetchBaseQueryError
> = async (args, api, extraOptions) => {
    let result = await baseQuery(args, api, extraOptions);

    // Skip processing for public endpoints and non-401 errors
    if (result.error && result.error?.status === 401 && !PUBLIC_ENDPOINTS.includes(api.endpoint)) {
        try {
            const refreshToken = await tokenManager.refreshToken(api);
            // We are not performing the logout functionality here.
            // It will be performed in the Screen After showing the error message to user.
            // If the token refreshed successfully, the new results will be returned, else result with previous error returned
            if (refreshToken) {
                result = await baseQuery(args, api, extraOptions);
            }
        } catch (error) {
            console.error('TokenManager raised the error:', error);
        }
    }
    return handleResponseTransformation(result);
};
