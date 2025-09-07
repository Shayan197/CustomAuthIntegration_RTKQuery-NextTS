import { fetchBaseQuery } from '@reduxjs/toolkit/query';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';

const baseQuery = fetchBaseQuery({
    baseUrl: 'http://localhost:3035/api/auth',
    prepareHeaders: (headers) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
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

    if (result.error && result.error.status === 401) {
        console.log('Access Token Expired, trying refresh..');

        const refreshResult: any = await baseQuery(
            {
                url: '/token-refresh',
                method: 'POST',
                body: { refreshToken: localStorage.getItem('refreshToken') },
            },
            api,
            extraOptions,
        );
        if (refreshResult.data) {
            localStorage.setItem('accessToken', refreshResult.data?.accessToken);
            localStorage.setItem('refreshToken', refreshResult.data?.refreshToken);

            result = await baseQuery(args, api, extraOptions);
        } else {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            window.location.href = '/login';
        }
    }
    return result;
};
