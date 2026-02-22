import React, { useContext, useEffect, useState } from 'react';
import { CustomerAuthContext } from '../App';
import { User, Phone, Calendar, LogOut, Settings, Bell, Shield, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchCustomerOrders } from '../services/api';

const Profile = () => {
    const { customer, logoutCustomerUser } = useContext(CustomerAuthContext);
    const navigate = useNavigate();
    const [stats, setStats] = useState({ totalOrders: 0, totalSpent: 0 });

    useEffect(() => {
        if (customer) {
            fetchCustomerOrders(customer.phone).then(data => {
                if (data) {
                    const totalSpent = data.reduce((sum, order) => sum + Number(order.total_price), 0);
                    setStats({ totalOrders: data.length, totalSpent });
                }
            }).catch(console.error);
        }
    }, [customer]);

    const handleLogout = () => {
        // Clear cart from local storage when logging out
        localStorage.removeItem('kikis_cart');
        logoutCustomerUser();
        navigate('/');
        // Force refresh to clear CartContext state memory
        window.location.reload();
    };

    if (!customer) return null;

    const initials = customer.name.substring(0, 2).toUpperCase();

    return (
        <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
            <h1 style={{ marginBottom: '1.5rem' }}>Profile</h1>

            {/* Header Card */}
            <div className="glass-liquid" style={{ display: 'flex', alignItems: 'center', padding: '1.5rem', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700, boxShadow: 'var(--shadow-green)' }}>
                    {initials}
                </div>
                <div>
                    <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '1.5rem' }}>{customer.name}</h2>
                    <p style={{ margin: 0, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                        <Phone size={14} /> {customer.phone}
                    </p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="glass-liquid" style={{ padding: '1.25rem', textAlign: 'center' }}>
                    <p style={{ margin: '0 0 0.5rem 0', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Orders</p>
                    <h3 style={{ margin: 0, fontSize: '1.75rem', color: 'var(--primary-dark)' }}>{stats.totalOrders}</h3>
                </div>
                <div className="glass-liquid" style={{ padding: '1.25rem', textAlign: 'center' }}>
                    <p style={{ margin: '0 0 0.5rem 0', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Amount Spent</p>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--primary-dark)' }}>
                        Ksh {stats.totalSpent.toLocaleString()}
                    </h3>
                </div>
            </div>

            {/* Settings Group */}
            <div className="glass-liquid" style={{ padding: '0.5rem 0', marginBottom: '1.5rem' }}>
                <div style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Bell size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <h4 style={{ margin: 0, fontSize: '1rem' }}>Notifications</h4>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Order updates & promos</p>
                    </div>
                </div>
                <div style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(34, 197, 94, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Shield size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <h4 style={{ margin: 0, fontSize: '1rem' }}>Privacy & Security</h4>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Manage account</p>
                    </div>
                    <ChevronRight size={18} color="var(--text-light)" />
                </div>
            </div>

            {/* Actions */}
            <button 
                onClick={handleLogout}
                className="glass-liquid" 
                style={{ width: '100%', padding: '1.25rem', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 600, fontSize: '1.1rem', cursor: 'pointer', background: 'rgba(239, 68, 68, 0.05)' }}
            >
                <LogOut size={20} />
                Sign Out
            </button>
        </div>
    );
};

export default Profile;
