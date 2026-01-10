import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import CheckoutPage from "./pages/CheckoutPage";
import PaymentStatusPage from "./pages/PaymentStatusPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/checkout/:orderId" element={<CheckoutPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route
          path="/payment-status/:paymentId"
          element={<PaymentStatusPage />}
        />
        <Route path="/" element={<CheckoutPage />} />
      </Routes>
    </Router>
  );
}

export default App;
