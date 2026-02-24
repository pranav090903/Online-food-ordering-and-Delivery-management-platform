import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import { ToastContainer } from 'react-toastify';

import Login from './pages/Login';
import Register from './pages/Register';
import CustomerDashboard from './pages/customer/Dashboard';
import RestaurantDashboard from './pages/restaurant/Dashboard';
import DeliveryDashboard from './pages/delivery/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import SupportDashboard from './pages/support/Dashboard';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" />;
    if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" />;
    return children;
};

const RoleBasedHome = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" />;

    const routes = {
        customer: '/customer',
        restaurant_owner: '/restaurant',
        delivery_partner: '/delivery',
        admin: '/admin',
        support: '/support'
    };

    return <Navigate to={routes[user.role] || '/customer'} />;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="app-container">
                    <Navbar />
                    <ToastContainer position="top-right" autoClose={3000} />
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        <Route path="/customer/*" element={
                            <ProtectedRoute allowedRoles={['customer']}>
                                <CustomerDashboard />
                            </ProtectedRoute>
                        } />

                        <Route path="/restaurant/*" element={
                            <ProtectedRoute allowedRoles={['restaurant_owner']}>
                                <RestaurantDashboard />
                            </ProtectedRoute>
                        } />

                        <Route path="/delivery/*" element={
                            <ProtectedRoute allowedRoles={['delivery_partner']}>
                                <DeliveryDashboard />
                            </ProtectedRoute>
                        } />

                        <Route path="/admin/*" element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        } />

                        <Route path="/support/*" element={
                            <ProtectedRoute allowedRoles={['support']}>
                                <SupportDashboard />
                            </ProtectedRoute>
                        } />

                        <Route path="/" element={<RoleBasedHome />} />
                    </Routes>
                </div>
            </AuthProvider>
        </Router>
    );
}

export default App;
