import React, { createContext, useState, useContext, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Admin from './pages/Admin';
import Login from './components/Login';
import Checkout from './components/Checkout';
import Orders from './pages/Orders';
import Profile from './pages/Profile';
import CartPage from './pages/CartPage';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(() => {
        const savedCart = localStorage.getItem('kikis_cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });
    
    const [isCartOpen, setIsCartOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem('kikis_cart', JSON.stringify(cart));
    }, [cart]);

    const addToCart = (item) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { ...item, quantity: 1 }];
        });
        // No auto-open: user can open cart via the nav bar icon
    };

    const removeFromCart = (id) => {
        setCart(prev => prev.filter(i => i.id !== id));
    };

    const updateQuantity = (id, quantity) => {
        if (quantity < 1) {
            removeFromCart(id);
            return;
        }
        setCart(prev => prev.map(i => i.id === id ? { ...i, quantity } : i));
    };

    const clearCart = () => setCart([]);

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, total, isCartOpen, setIsCartOpen }}>
            {children}
        </CartContext.Provider>
    );
};

// Admin Auth Context
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('kikis_admin');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('kikis_admin', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('kikis_admin');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

// Customer Auth Context
export const CustomerAuthContext = createContext();

export const CustomerAuthProvider = ({ children }) => {
    const [customer, setCustomer] = useState(() => {
        const savedCustomer = localStorage.getItem('kikis_customer');
        return savedCustomer ? JSON.parse(savedCustomer) : null;
    });

    const loginCustomerUser = (userData) => {
        setCustomer(userData);
        localStorage.setItem('kikis_customer', JSON.stringify(userData));
    };

    const logoutCustomerUser = () => {
        setCustomer(null);
        localStorage.removeItem('kikis_customer');
    };

    return (
        <CustomerAuthContext.Provider value={{ customer, loginCustomerUser, logoutCustomerUser }}>
            {children}
        </CustomerAuthContext.Provider>
    );
};

const ProtectedRoute = ({ children }) => {
    const { user } = useContext(AuthContext);
    if (!user) return <Navigate to="/admin/login" replace />;
    return children;
};

const CustomerProtectedRoute = ({ children }) => {
    const { customer } = useContext(CustomerAuthContext);
    if (!customer) return <Navigate to="/login" replace />;
    return children;
};

import CustomerLogin from './components/CustomerLogin';
import MobileNav from './components/MobileNav';
import FloatingCartButton from './components/FloatingCartButton';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';
import { LoaderProvider } from './components/GlobalLoader';

const CustomerLayout = ({ children }) => {
    return (
        <>
            {children}
            <MobileNav />
            <FloatingCartButton />
        </>
    );
};

const App = () => {
    return (
        <ErrorBoundary>
            <ToastProvider>
                <LoaderProvider>
                    <AuthProvider>
                        <CustomerAuthProvider>
                            <CartProvider>
                                <BrowserRouter>
                                    <Routes>
                                        <Route path="/" element={<Navigate to="/menu" replace />} />
                                        <Route path="/login" element={<CustomerLogin />} />
                                        <Route 
                                            path="/menu" 
                                            element={
                                                <CustomerProtectedRoute>
                                                    <CustomerLayout>
                                                        <Home />
                                                    </CustomerLayout>
                                                </CustomerProtectedRoute>
                                            } 
                                        />
                                        <Route 
                                            path="/checkout" 
                                            element={
                                                <CustomerProtectedRoute>
                                                    <CustomerLayout>
                                                        <Checkout />
                                                    </CustomerLayout>
                                                </CustomerProtectedRoute>
                                            } 
                                        />
                                        <Route 
                                            path="/orders" 
                                            element={
                                                <CustomerProtectedRoute>
                                                    <CustomerLayout>
                                                        <Orders />
                                                    </CustomerLayout>
                                                </CustomerProtectedRoute>
                                            } 
                                        />
                                        <Route 
                                            path="/profile" 
                                            element={
                                                <CustomerProtectedRoute>
                                                    <CustomerLayout>
                                                        <Profile />
                                                    </CustomerLayout>
                                                </CustomerProtectedRoute>
                                            } 
                                        />
                                        <Route 
                                            path="/cart" 
                                            element={
                                                <CustomerProtectedRoute>
                                                    <CustomerLayout>
                                                        <CartPage />
                                                    </CustomerLayout>
                                                </CustomerProtectedRoute>
                                            } 
                                        />
                                        <Route path="/admin/login" element={<Login />} />
                                        <Route 
                                            path="/admin/*" 
                                            element={
                                                <ProtectedRoute>
                                                    <Admin />
                                                </ProtectedRoute>
                                            } 
                                        />
                                    </Routes>
                                </BrowserRouter>
                            </CartProvider>
                        </CustomerAuthProvider>
                    </AuthProvider>
                </LoaderProvider>
            </ToastProvider>
        </ErrorBoundary>
    );
};

export default App;
