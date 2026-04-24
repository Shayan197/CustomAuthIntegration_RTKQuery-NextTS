'use client';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import UserIcon from '@/assets/svg/components/usericon';
import { logout } from '@/redux/features/authSlice';
import { useAppDispatch } from '@/redux/hooks';
import { useGetMeQuery } from '@/redux/services/api/auth/auth';
import { authApi } from '@/redux/services/api/auth/auth';

const Homepage = (): React.JSX.Element => {
    const [isHide, setHide] = useState(false);
    const router = useRouter();
    const dispatch = useAppDispatch();

    const { data, error, isLoading } = useGetMeQuery();

    const handleLogout = () => {
        dispatch(logout());
        dispatch(authApi.util.resetApiState());
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');

        router.push('/login');
    };

    return (
        <div className="font-sans h-screen flex flex-col">
            <div className="fixed right-10 top-10">
                <div
                    onClick={() => setHide((prev) => !prev)}
                    className="cursor-pointer border rounded-full p-2 animate-pulse"
                >
                    <UserIcon size={24} />
                </div>
                {isHide && (
                    <div className={`absolute right-5 bg-gray-200 rounded-lg py-4 mt-2`}>
                        <p
                            onClick={() => router.push('/editprofile')}
                            className="homeDropdownStyle"
                        >
                            Settings
                        </p>
                        <p
                            onClick={() => router.push('/updatepassword')}
                            className="homeDropdownStyle"
                        >
                            Update Password
                        </p>
                        <p onClick={handleLogout} className="homeDropdownStyle text-red-400">
                            Logout
                        </p>
                    </div>
                )}
            </div>
            <h1 className="text-center text-3xl font-semibold mt-2">
                WELCOME {`${data?.data?.firstName ?? ''} ${data?.data?.lastName ?? ''}`}
            </h1>
            {error ? (
                <div className="text-center text-4xl">There is an Error</div>
            ) : isLoading ? (
                <div className="text-center text-4xl">Loading...</div>
            ) : data ? (
                <div className="flex-1 flex flex-col justify-center items-center">
                    <p>Status : {data.data?.isActive ? 'isActive' : 'not Active'}</p>
                    <p>First Name : {data.data?.firstName}</p>
                    <p>Last Name : {data.data?.lastName}</p>
                    <p>User Email : {data.data?.email}</p>
                    <p>User ID : {data.data?.id}</p>
                    <p>Gender : {data.data?.gender}</p>
                    <p>Created At : {data.data?.createdAt}</p>
                    <p>Updated At : {data.data?.updatedAt}</p>
                </div>
            ) : null}
        </div>
    );
};

export default Homepage;
