import axiosClient from "./axiosClient";

interface RegisterAPIBody {
  name: string;
  email: string;
  password: string;
}

interface LoginAPIBody {
  email: string;
  password: string;
}

interface AuthData {
  token: string;
  user: {
    _id: string;
    name: string;
    email: string;
    role: "admin" | "user";
  };
}

export const AUTH_API = {
  register: (data: RegisterAPIBody) =>
    axiosClient.post<unknown, AuthData>("/auth/register", data),
  login: (data: LoginAPIBody) =>
    axiosClient.post<unknown, AuthData>("/auth/login", data),
};
