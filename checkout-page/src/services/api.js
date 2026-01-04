import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api/v1";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export const ordersApi = {
  getOrderPublic: async (orderId) => {
    const response = await apiClient.get(`/orders/${orderId}/public`);
    return response.data;
  },
};

export const paymentsApi = {
  createPaymentPublic: async (paymentData) => {
    const response = await apiClient.post("/payments/public", paymentData);
    return response.data;
  },
  getPaymentPublic: async (paymentId) => {
    const response = await apiClient.get(`/payments/${paymentId}/public`);
    return response.data;
  },
};

export default apiClient;
