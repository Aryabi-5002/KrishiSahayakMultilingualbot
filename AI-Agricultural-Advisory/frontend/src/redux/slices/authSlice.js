import { createSlice } from "@reduxjs/toolkit";


const initialState = {

    accessToken: null,

    tokenType: "bearer",

    isAuthenticated: false,

    loading: false,

    error: null,

};


const authSlice = createSlice({

    name: "auth",

    initialState,

    reducers: {

        setCredentials: (state, action) => {

            const {
                access_token,
                token_type,
            } = action.payload;


            state.accessToken = access_token;

            state.tokenType = token_type || "bearer";

            state.isAuthenticated = true;

            state.loading = false;

            state.error = null;


            // Persist token
            if (typeof window !== "undefined") {

                localStorage.setItem(
                    "access_token",
                    access_token
                );

                localStorage.setItem(
                    "token_type",
                    token_type || "bearer"
                );

            }

        },


        logout: (state) => {

            state.accessToken = null;

            state.tokenType = "bearer";

            state.isAuthenticated = false;

            state.loading = false;

            state.error = null;


            if (typeof window !== "undefined") {

                localStorage.removeItem("access_token");

                localStorage.removeItem("token_type");

            }

        },


        setLoading: (state, action) => {

            state.loading = action.payload;

        },


        setError: (state, action) => {

            state.error = action.payload;

        },


        initializeAuth: (state) => {

            if (typeof window !== "undefined") {

                const token =
                    localStorage.getItem("access_token");

                const tokenType =
                    localStorage.getItem("token_type");


                if (token) {

                    state.accessToken = token;

                    state.tokenType =
                        tokenType || "bearer";

                    state.isAuthenticated = true;

                }

            }

        },

    },

});


export const {
    setCredentials,
    logout,
    setLoading,
    setError,
    initializeAuth,
} = authSlice.actions;


export default authSlice.reducer;