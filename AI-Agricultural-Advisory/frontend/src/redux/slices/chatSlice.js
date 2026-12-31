import { createSlice } from "@reduxjs/toolkit";


const initialState = {

    sessions: [],

    currentSession: null,

    messages: [],

    loading: false,

    error: null,

};


const chatSlice = createSlice({

    name: "chat",

    initialState,

    reducers: {

        setSessions: (state, action) => {

            state.sessions = action.payload;

        },

        setCurrentSession: (state, action) => {

            state.currentSession = action.payload;

        },

        addMessage: (state, action) => {

            state.messages.push(action.payload);

        },

        clearMessages: (state) => {

            state.messages = [];

        },

        setChatLoading: (state, action) => {

            state.loading = action.payload;

        },

        setChatError: (state, action) => {

            state.error = action.payload;

        },

    },

});


export const {
    setSessions,
    setCurrentSession,
    addMessage,
    clearMessages,
    setChatLoading,
    setChatError,
} = chatSlice.actions;


export default chatSlice.reducer;