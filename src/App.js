import "./App.css";
import React from "react";
import {BrowserRouter, Routes, Route} from "react-router-dom";
import HomePage from "./pages/HomePage";
import AuthPage from "./pages/user/AuthPage";  // Add this import
import ProfilePage from "./pages/user/ProfilePage";  // Add this import
import CustomThemeProvider from "./theme/CustomThemeProvider";
import ResetPwd from "./pages/user/ResetPwd";  // Add this import
import VerifyEmail from "./pages/user/VerifyEmail";
import PublicLayout from "./layout/PublicLayout";
import AdminAuthPage from './pages/admin/AuthPage';
import AdminDashboard from "./pages/admin/AdminDashboard";
// ...

import DetailPage from "./pages/user/DetailPage";
import ProtectedRoute from "./components/ProtectedRoute";
import CheckoutPage from "./pages/user/CheckoutPage";
import SearchResultsPage from "./pages/user/SearchResultsPage";
import { CartProvider } from "./context/CartContext";
import WishlistPage from "./pages/user/WishlistPage";

function App() {
  return (
    <BrowserRouter>
      <CustomThemeProvider>
        <CartProvider>
          <Routes>
            <Route path="/" element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="phone/:id" element={<DetailPage />} />
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="search" element={<SearchResultsPage />} />
              <Route path="auth" element={<AuthPage />} />
              <Route
                path="profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route path="reset-password" element={<ResetPwd />} />
              <Route path="verify-email" element={<VerifyEmail />} />
              <Route path="admin" element={<AdminAuthPage/>}/>
              <Route path="/admin/dashboard" element={<AdminDashboard/>}/>
            </Route>
          </Routes>
        </CartProvider>
      </CustomThemeProvider>
    </BrowserRouter>
  );
}

export default App;
