import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type OTPFlow = 'login' | 'signup' | 'forget' | null;

interface OtpState {
    flow: OTPFlow;
}

const initialState: OtpState = {
    flow: null,
};

const otpSlice = createSlice({
    name: 'otp',
    initialState,
    reducers: {
        setOTPFlow: (state, action: PayloadAction<OTPFlow>) => {
            state.flow = action.payload;
        },
        clearOTPFlow: (state) => {
            state.flow = null;
        },
    },
});

export const { setOTPFlow, clearOTPFlow } = otpSlice.actions;
export default otpSlice.reducer;
