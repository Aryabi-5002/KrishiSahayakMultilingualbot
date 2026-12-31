import { createSlice } from "@reduxjs/toolkit";


const initialState = {

    loading: false,

    success: false,

    error: null,

};


const feedbackSlice = createSlice({

    name: "feedback",

    initialState,

    reducers: {

        setFeedbackLoading: (state, action) => {

            state.loading = action.payload;

        },

        setFeedbackSuccess: (state, action) => {

            state.success = action.payload;

        },

        setFeedbackError: (state, action) => {

            state.error = action.payload;

        },

    },

});


export const {
    setFeedbackLoading,
    setFeedbackSuccess,
    setFeedbackError,
} = feedbackSlice.actions;


export default feedbackSlice.reducer;