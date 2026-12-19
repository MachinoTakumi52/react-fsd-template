import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AboutPage } from "@pages/about-page";
import { FormValidationPage } from "@pages/form-validation-page";
import { HomePage } from "@pages/home-page";
import { LoginPage } from "@pages/login-page";
import { NotFoundPage } from "@pages/not-found-page";

export const AppRoutes = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route
        path="/form-validation"
        element={isLoggedIn ? <FormValidationPage /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/login"
        element={isLoggedIn ? <Navigate to="/form-validation" replace /> : <LoginPage onLoginSuccess={() => setIsLoggedIn(true)} />}
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
