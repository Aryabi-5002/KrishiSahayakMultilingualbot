import api from "./api";



export const registerUser = async (data) => {

    const response = await api.post(
        "/api/v1/user/register",
        data
    );

    return response.data;
};


export const loginUser = async (data) => {

    const response = await api.post(
        "/api/v1/user/login",
        data
    );

    return response.data;
};


export const sendOTP = async (data) => {

    const response = await api.post(
        "/api/v1/auth/verification/send-otp",
        data
    );

    return response.data;
};


export const verifyOTP = async (otp) => {

    const response = await api.post(
        "/api/v1/auth/verification/verify",
        {otp:otp}
    );

    return response.data;
};


export const forgotPassword = async (phone) => {
  const response = await api.post(
    "/api/v1/auth/forgot-password",
    {
      phone,
    }
  );

  return response.data;
};

export const verifyResetOTP = async (phone, otp) => {
  const response = await api.post(
    "/api/v1/auth/forgot-password/verify-otp",
    {
      phone,
      otp,
    }
  );

  return response.data;
};

export const resetPassword = async (userId, newPassword) => {
  const response = await api.post(
    "/api/v1/auth/reset-password",
    {
      user_id: userId,
      new_password: newPassword,
    }
  );

  return response.data;
};

