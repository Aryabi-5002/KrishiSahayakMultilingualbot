"use client";

import { useEffect } from "react";

import {
    useSelector,
    useDispatch,
} from "react-redux";

import { useRouter } from "next/navigation";

import {
    initializeAuth,
} from "../../redux/slices/authSlice";


export default function ProtectedRoute({
    children,
}) {

    const router = useRouter();

    const dispatch = useDispatch();


    const {
        isAuthenticated,
    } = useSelector(
        (state) => state.auth
    );


    useEffect(() => {

        dispatch(initializeAuth());

    }, [dispatch]);


    useEffect(() => {

        const token =
            localStorage.getItem(
                "access_token"
            );


        if (!token) {

            router.replace("/login");

        }

    }, [router, isAuthenticated]);


    const token =
        typeof window !== "undefined"
            ? localStorage.getItem(
                "access_token"
            )
            : null;


    if (!token) {

        return null;

    }


    return children;

}