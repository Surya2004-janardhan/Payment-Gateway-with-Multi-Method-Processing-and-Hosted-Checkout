import axios from "axios";

const API_BASE_URL = "http://backend:8000/api/v1";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor to include API key
apiClient.interceptors.request.use((config) => {
  const apiKey = localStorage.getItem("apiKey");
  if (apiKey) {
    config.headers["Authorization"] = `Bearer ${apiKey}`;
  }
  return config;
});

// Add response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only auto-redirect on 401 if NOT on login page
    if (
      error.response?.status === 401 &&
      !window.location.pathname.includes("/login")
    ) {
      localStorage.removeItem("apiKey");
      localStorage.removeItem("merchant");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const testApi = {
  getMerchant: async () => {
    const response = await apiClient.get("/test/merchant");
    return response.data;
  },
};

export const ordersApi = {
  createOrder: async (orderData) => {
    const response = await apiClient.post("/orders", orderData);
    return response.data;
  },
  getOrders: async () => {
    const response = await apiClient.get("/orders");
    return response.data.data || [];
  },
  getOrder: async (orderId) => {
    const response = await apiClient.get(`/orders/${orderId}`);
    return response.data;
  },
  getOrderPublic: async (orderId) => {
    const response = await axios.get(
      `${API_BASE_URL}/orders/${orderId}/public`
    );
    return response.data;
  },
};

export const paymentsApi = {
  createPayment: async (paymentData) => {
    const response = await apiClient.post("/payments", paymentData);
    return response.data;
  },
  getPayment: async (paymentId) => {
    const response = await apiClient.get(`/payments/${paymentId}`);
    return response.data;
  },
  createPaymentPublic: async (paymentData) => {
    const response = await axios.post(
      `${API_BASE_URL}/payments/public`,
      paymentData
    );
    return response.data;
  },
};

export default apiClient;
