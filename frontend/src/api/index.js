import axios from "axios";

const apiClient = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

// Подставляем access-токен в каждый запрос
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Автообновление токена при 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) {
        localStorage.clear();
        return Promise.reject(error);
      }
      try {
        const res = await axios.post("/api/auth/refresh", { refreshToken });
        localStorage.setItem("accessToken",  res.data.accessToken);
        localStorage.setItem("refreshToken", res.data.refreshToken);
        original.headers.Authorization = `Bearer ${res.data.accessToken}`;
        return apiClient(original);
      } catch {
        localStorage.clear();
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (d)  => apiClient.post("/auth/register", d),
  login:    (d)  => apiClient.post("/auth/login", d),
  refresh:  (rt) => apiClient.post("/auth/refresh", { refreshToken: rt }),
  me:       ()   => apiClient.get("/auth/me"),
};

export const productsApi = {
  getAll:  ()       => apiClient.get("/products"),
  getById: (id)     => apiClient.get(`/products/${id}`),
  create:  (d)      => apiClient.post("/products", d),
  update:  (id, d)  => apiClient.put(`/products/${id}`, d),
  remove:  (id)     => apiClient.delete(`/products/${id}`),
};

export const usersApi = {
  getAll:  ()       => apiClient.get("/users"),
  getById: (id)     => apiClient.get(`/users/${id}`),
  update:  (id, d)  => apiClient.put(`/users/${id}`, d),
  block:   (id)     => apiClient.delete(`/users/${id}`),
};
