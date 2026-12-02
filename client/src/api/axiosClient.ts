import axios from "axios";

const axiosClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL || "https://cookbook-expy.onrender.com/",
  timeout: 15000,
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosClient.interceptors.response.use(
  (res) => {
    const payload = res.data;
    if (payload && !payload.success) {
      return Promise.reject({
        status: res.status,
        message: payload.message || "Thao tác thất bại.",
      });
    }

    return payload?.data !== undefined ? payload.data : payload;
  },
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message || "Có lỗi xảy ra, vui lòng thử lại.";

    if (status === 401) {
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth:logout"));
    }

    return Promise.reject({ status, message });
  },
);

export default axiosClient;
