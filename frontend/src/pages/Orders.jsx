import React, { useEffect, useState, useContext } from 'react';
import { CustomerAuthContext } from '../App';
import { fetchCustomerOrders } from '../services/api';
import { Package, Clock, LogOut, Navigation, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const OrderCard = ({ order }) => {
    const [expanded, setExpanded] = useState(false);

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return { bg: '#dbeafe', color: '#3b82f6', label: 'NEW' };
            case 'preparing': return { bg: '#ffedd5', color: '#f97316', label: 'PREPARING' };
            case 'out_for_delivery': return { bg: '#f3e8ff', color: '#a855f7', label: 'OUT FOR DELIVERY' };
            case 'delivered': return { bg: '#dcfce7', color: '#22c55e', label: 'DELIVERED' };
            case 'cancelled': return { bg: '#fee2e2', color: '#ef4444', label: 'CANCELLED' };
            default: return { bg: '#f1f5f9', color: '#64748b', label: 'UNKNOWN' };
        }
    };

    const style = getStatusColor(order.status);
    const date = new Date(order.created_at).toLocaleDateString();
    const time = new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return (
        <div className="glass-liquid" style={{ padding: '1.25rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Order #{String(order.id).split('-')[0]}</h3>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{date} at {time}</p>
                </div>
                <span style={{ backgroundColor: style.bg, color: style.color, padding: '4px 10px', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 800 }}>
                    {style.label}
                </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{order.order_items?.length || 0} items</span>
                <span style={{ fontWeight: 800, color: 'var(--primary-dark)', fontSize: '1.1rem' }}>Ksh {Number(order.total_price).toLocaleString()}</span>
            </div>

            {expanded && (
                <div className="animate-fade-in" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.4)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {order.order_items?.map(i => (
                        <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                            <span><span style={{ fontWeight: 600 }}>{i.quantity}x</span> {i.menu_items?.name}</span>
                            <span style={{ color: 'var(--text-muted)' }}>Ksh {Number(i.price * i.quantity).toLocaleString()}</span>
                        </div>
                    ))}
                    
                    <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Navigation size={14} />
                            <span>{order.order_type === 'delivery' ? (order.delivery_address || 'Current Location') : `Table: ${order.table_number || 'N/A'}`}</span>
                        </div>
                    </div>
                </div>
            )}

            <button 
                onClick={() => setExpanded(!expanded)} 
                style={{ width: '100%', padding: '0.75rem 0', background: 'transparent', border: 'none', borderTop: '1px solid rgba(255,255,255,0.2)', marginTop: '1rem', color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', cursor: 'pointer' }}
            >
                {expanded ? 'Hide Details' : 'View Details'}
                {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
        </div>
    );
};

const Orders = () => {
    const { customer } = useContext(CustomerAuthContext);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        if (!customer) return;
        setLoading(true);
        try {
            const data = await fetchCustomerOrders(customer.phone);
            setOrders(data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ paddingTop: '2rem' }}>
            <h1 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={28} color="var(--primary)" /> 
                My Orders
            </h1>

            {loading ? (
                <>
                    <div className="skeleton" style={{ height: '160px', marginBottom: '1.25rem', borderRadius: '16px' }} />
                    <div className="skeleton" style={{ height: '160px', marginBottom: '1.25rem', borderRadius: '16px' }} />
                    <div className="skeleton" style={{ height: '160px', marginBottom: '1.25rem', borderRadius: '16px' }} />
                </>
            ) : orders.length === 0 ? (
                <div className="glass-liquid" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
                    <Package size={64} color="#94a3b8" style={{ marginBottom: '1rem' }} />
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No orders yet</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Looks like you haven't placed any orders with us yet.</p>
                    <button className="btn btn-primary" onClick={() => navigate('/menu')}>Explore Menu</button>
                </div>
            ) : (
                orders.map(order => <OrderCard key={order.id} order={order} />)
            )}
        </div>
    );
};

export default Orders;
