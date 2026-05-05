'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import UserIcon from '@/assets/svg/components/usericon';
import { logout } from '@/redux/features/authSlice';
import { useAppDispatch } from '@/redux/hooks';
import { authApi, useGetMeQuery } from '@/redux/services/api/auth/auth';
import { authFlowStorage, authTokenStorage } from '@/utils/authStorage.util';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const Homepage = (): React.JSX.Element => {
    const [isMenuOpen, setMenuOpen] = useState(false);
    const router = useRouter();
    const dispatch = useAppDispatch();

    const { data, error, isLoading } = useGetMeQuery();
    const user = data?.data;

    const handleLogout = () => {
        dispatch(logout());
        dispatch(authApi.util.resetApiState());
        authTokenStorage.clearTokens();
        authFlowStorage.clearOtpContext();
        authFlowStorage.clearPasswordResetEmail();

        router.replace('/login');
    };

    return (
        <div className="font-sans h-screen flex flex-col">
            <div className="fixed right-10 top-10">
                <button
                    type="button"
                    aria-label="Open profile menu"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="cursor-pointer border rounded-full p-2 animate-pulse"
                >
                    <UserIcon size={24} />
                </button>
                {isMenuOpen && (
                    <div className="absolute right-5 bg-gray-200 rounded-lg py-4 mt-2">
                        <button
                            type="button"
                            onClick={() => router.push('/editprofile')}
                            className="homeDropdownStyle block w-full text-left"
                        >
                            Settings
                        </button>
                        <button
                            type="button"
                            onClick={() => router.push('/updatepassword')}
                            className="homeDropdownStyle block w-full text-left"
                        >
                            Update Password
                        </button>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="homeDropdownStyle block w-full text-left text-red-500"
                        >
                            Logout
                        </button>
                    </div>
                )}
            </div>
            <h1 className="text-center text-3xl font-semibold mt-2">
                Welcome {`${user?.firstName ?? ''} ${user?.lastName ?? ''}`}
            </h1>
            {error ? (
                <div className="text-center text-2xl mt-12">{getApiErrorMessage(error)}</div>
            ) : isLoading ? (
                <div className="text-center text-4xl">Loading...</div>
            ) : user ? (
                <div className="flex-1 flex flex-col justify-center items-center">
                    <p>Status: {user.isActive ? 'Active' : 'Inactive'}</p>
                    <p>First Name: {user.firstName}</p>
                    <p>Last Name: {user.lastName}</p>
                    <p>User Email: {user.email}</p>
                    <p>User ID: {user.id}</p>
                    <p>Gender: {user.gender}</p>
                    <p>Created At: {user.createdAt}</p>
                    <p>Updated At: {user.updatedAt}</p>
                </div>
            ) : null}
        </div>
    );
};

export default Homepage;
