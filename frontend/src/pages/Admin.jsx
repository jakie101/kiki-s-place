import React, { useContext, useState } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../App';
import AdminDashboard from '../components/AdminDashboard';
import AddMenuItem from '../components/AddMenuItem';
import OrdersMap from '../components/OrdersMap';
import AddPromotion from '../components/AddPromotion';
import { LayoutDashboard, Map as MapIcon, UtensilsCrossed, LogOut, Tag, Menu, X } from 'lucide-react';

const Admin = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    const navItems = [
        { path: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={20} />, exact: true },
        { path: '/admin/map', label: 'Live Map', icon: <MapIcon size={20} /> },
        { path: '/admin/menu', label: 'Menu Manager', icon: <UtensilsCrossed size={20} /> },
        { path: '/admin/promotions', label: 'Promotions', icon: <Tag size={20} /> },
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-color)' }}>
            {/* Sidebar */}
            <aside style={{ 
                width: isSidebarOpen ? '260px' : '80px', 
                background: 'white', 
                boxShadow: 'var(--shadow-sm)',
                display: 'flex', 
                flexDirection: 'column', 
                transition: 'width 0.3s ease',
                zIndex: 40,
                position: 'relative'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: isSidebarOpen ? 'space-between' : 'center', padding: '1.5rem', borderBottom: '1px solid #f1f5f9' }}>
                    {isSidebarOpen && (
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-dark)', margin: 0, cursor: 'pointer' }} onClick={() => navigate('/')}>
                            Kiki's <span style={{ color: 'var(--text-main)' }}>Admin</span>
                        </h2>
                    )}
                    <button 
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', padding: '0.25rem' }}
                    >
                        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, padding: '1rem' }}>
                    {navItems.map((item) => {
                        const isActive = item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);
                        return (
                            <Link 
                                key={item.path} 
                                to={item.path} 
                                title={!isSidebarOpen ? item.label : undefined}
                                style={{ 
                                    display: 'flex', alignItems: 'center', gap: '0.75rem', 
                                    padding: isSidebarOpen ? '0.875rem 1rem' : '0.875rem', 
                                    justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                                    borderRadius: 'var(--radius-sm)', textDecoration: 'none', 
                                    color: isActive ? 'var(--primary-dark)' : 'var(--text-muted)',
                                    background: isActive ? 'var(--primary-light)' : 'transparent',
                                    fontWeight: isActive ? 600 : 500,
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <div style={{ color: isActive ? 'var(--primary)' : 'var(--text-light)' }}>
                                    {item.icon}
                                </div>
                                {isSidebarOpen && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
                            </Link>
                        );
                    })}
                </nav>

                <div style={{ padding: '1rem', borderTop: '1px solid #f1f5f9' }}>
                    {isSidebarOpen && (
                        <div style={{ marginBottom: '1rem' }}>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Logged in as</p>
                            <p style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.9rem' }}>{user?.name || 'Admin'}</p>
                        </div>
                    )}
                    <button 
                        onClick={handleLogout} 
                        style={{ 
                            width: '100%', 
                            padding: isSidebarOpen ? '0.75rem' : '0.75rem 0', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            gap: '0.5rem',
                            background: '#fef2f2', 
                            color: '#ef4444', 
                            border: 'none',
                            borderRadius: 'var(--radius-sm)',
                            fontWeight: 600,
                            cursor: 'pointer'
                        }}
                        title={!isSidebarOpen ? 'Logout' : undefined}
                    >
                        <LogOut size={18} /> 
                        {isSidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '2rem', height: '100vh', overflowY: 'auto' }}>
                <Routes>
                    <Route path="/" element={<AdminDashboard />} />
                    <Route path="/map" element={<OrdersMap />} />
                    <Route path="/menu" element={<AddMenuItem />} />
                    <Route path="/promotions" element={<AddPromotion />} />
                </Routes>
            </main>
        </div>
    );
};

export default Admin;
