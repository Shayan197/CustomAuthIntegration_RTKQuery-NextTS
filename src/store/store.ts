import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '@/services/api/authApi';
import counterReducer from '@/store/slices/counterSlice';
import otpSlice from '@/store/slices/otpSlice';

const store = configureStore({
    reducer: {
        counter: counterReducer,
        otp: otpSlice,
        [authApi.reducerPath]: authApi.reducer,
    },
    middleware: (getDefaultMiddleware) => {
        return getDefaultMiddleware().concat(authApi.middleware);
    },
});

export default store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
