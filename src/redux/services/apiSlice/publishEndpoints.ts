// ===========================================================
//                          PUBLIC_ENDPOINTS
// ===========================================================
// These are the endpoints that do not require authentication.
// So the Authorization token bearer header will not be added for these endpoints.
// Customize this list according to your API requirements.
const PUBLIC_ENDPOINTS = [
    'login',
    'signup',
    'otpVerify',
    'otpResend',
    'forgetPassword',
    'forgetPasswordOtpVerify',
    'forgetPasswordReset',
];

export default PUBLIC_ENDPOINTS;
