import api from "./api";



export const getUserProfile = async () => {

    const response = await api.get(
        "/api/v1/user/profile"
    );

    return response.data;
};



export const updateUserProfile = async (data) => {

    const response = await api.put(
        "/api/v1/user/profile",
        data
    );

    return response.data;
};



export const logoutUser = async () => {
  const response = await api.post(
    "/api/v1/auth/logout"
  );

  return response.data;
};