import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api/v1";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor to include API key and secret
apiClient.interceptors.request.use((config) => {
  const apiKey = localStorage.getItem("apiKey");
  const apiSecret = localStorage.getItem("apiSecret");
  console.log(
    "[Interceptor] Request to:",
    config.url,
    "| Auth:",
    apiKey ? "YES" : "NO"
  );
  if (apiKey && apiSecret) {
    config.headers["X-Api-Key"] = apiKey;
    config.headers["X-Api-Secret"] = apiSecret;
  }
  return config;
});

// Add response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => {
    console.log(
      "[Interceptor] Response from:",
      response.config.url,
      "| Status:",
      response.status
    );
    return response;
  },
  (error) => {
    console.error(
      "[Interceptor] Error on:",
      error.config?.url,
      "| Status:",
      error.response?.status
    );
    // Only auto-redirect on 401 if NOT on login page
    if (
      error.response?.status === 401 &&
      !window.location.pathname.includes("/login")
    ) {
      console.log("[Interceptor] 401 Unauthorized - Redirecting to login");
      localStorage.removeItem("apiKey");
      localStorage.removeItem("merchantData");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (email, password) => {
    console.log("[API] POST /auth/login - Logging in with email:", email);
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email,
      password,
    });
    console.log("[API] POST /auth/login - Response:", response.data);
    return response.data;
  },
};

export const testApi = {
  getMerchant: async () => {
    console.log("[API] GET /test/merchant - Getting merchant details");
    const response = await apiClient.get("/test/merchant");
    console.log("[API] GET /test/merchant - Response:", response.data);
    return response.data;
  },
};

export const ordersApi = {
  createOrder: async (orderData) => {
    console.log("[API] POST /orders - Creating order with data:", orderData);
    const response = await apiClient.post("/orders", orderData);
    console.log("[API] POST /orders - Order created:", response.data);
    return response.data;
  },
  getOrders: async () => {
    console.log("[API] GET /orders - Fetching all orders");
    const response = await apiClient.get("/orders");
    console.log(
      "[API] GET /orders - Response received:",
      response.data.total,
      "orders"
    );
    return response.data.data || [];
  },
  getOrder: async (orderId) => {
    console.log("[API] GET /orders/:id - Fetching order:", orderId);
    const response = await apiClient.get(`/orders/${orderId}`);
    console.log("[API] GET /orders/:id - Response:", response.data);
    return response.data;
  },
  getOrderPublic: async (orderId) => {
    console.log(
      "[API] GET /orders/:id/public - Fetching public order:",
      orderId
    );
    const response = await axios.get(
      `${API_BASE_URL}/orders/${orderId}/public`
    );
    console.log("[API] GET /orders/:id/public - Response:", response.data);
    return response.data;
  },
};

export const paymentsApi = {
  getPayments: async () => {
    console.log("[API] GET /payments - Fetching all payments");
    const response = await apiClient.get("/payments");
    console.log(
      "[API] GET /payments - Response received:",
      response.data.total,
      "payments"
    );
    return response.data.data || [];
  },
  createPayment: async (paymentData) => {
    console.log(
      "[API] POST /payments - Creating payment with data:",
      paymentData
    );
    const response = await apiClient.post("/payments", paymentData);
    console.log("[API] POST /payments - Payment created:", response.data);
    return response.data;
  },
  getPayment: async (paymentId) => {
    console.log("[API] GET /payments/:id - Fetching payment:", paymentId);
    const response = await apiClient.get(`/payments/${paymentId}`);
    console.log("[API] GET /payments/:id - Response:", response.data);
    return response.data;
  },
  createPaymentPublic: async (paymentData) => {
    console.log(
      "[API] POST /payments/public - Creating public payment:",
      paymentData
    );
    const response = await axios.post(
      `${API_BASE_URL}/payments/public`,
      paymentData
    );
    console.log("[API] POST /payments/public - Response:", response.data);
    return response.data;
  },
};

export default apiClient;
