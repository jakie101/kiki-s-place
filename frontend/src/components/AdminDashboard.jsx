import React, { useEffect, useState } from 'react';
import { fetchActiveOrders, updateOrderStatus, supabase } from '../services/api';
import { subscribeToOrders } from '../utils/realtime';
import { CheckSquare, XCircle, MapPin, Clock, TrendingUp, ShoppingBag, Users, DollarSign, AlertCircle, ChevronUp } from 'lucide-react';

/* ─── Mini Bar Chart (pure CSS/SVG, no library needed) ─────────────── */
const BarChart = ({ data, color = '#22c55e' }) => {
    const max = Math.max(...data.map(d => d.value), 1);
    return (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '80px', width: '100%' }}>
            {data.map((d, i) => (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <div
                        style={{
                            width: '100%',
                            height: `${Math.max((d.value / max) * 100, 4)}%`,
                            background: color,
                            borderRadius: '4px 4px 0 0',
                            opacity: i === data.length - 1 ? 1 : 0.6,
                            transition: 'height 0.5s ease',
                        }}
                        title={`${d.label}: ${d.value}`}
                    />
                    <span style={{ fontSize: '0.6rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>{d.label}</span>
                </div>
            ))}
        </div>
    );
};

/* ─── Donut Chart (pure SVG) ─────────────────────────────────────────── */
const DonutChart = ({ segments }) => {
    const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return (
        <svg width="100" height="100" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="50" cy="50" r={radius} fill="none" stroke="#f1f5f9" strokeWidth="12" />
            {segments.map((seg, i) => {
                const dash = (seg.value / total) * circumference;
                const el = (
                    <circle
                        key={i}
                        cx="50" cy="50" r={radius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="12"
                        strokeDasharray={`${dash} ${circumference - dash}`}
                        strokeDashoffset={-offset}
                        strokeLinecap="round"
                    />
                );
                offset += dash;
                return el;
            })}
        </svg>
    );
};

/* ─── Stat Card ─────────────────────────────────────────────────────── */
const StatCard = ({ label, value, icon, color, bg, trend, prefix = '' }) => (
    <div className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.8rem', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
            <div style={{ padding: '0.5rem', background: bg, color, borderRadius: '10px', display: 'flex' }}>{icon}</div>
        </div>
        <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>{prefix}{value}</h2>
        {trend !== undefined && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: trend >= 0 ? '#16a34a' : '#dc2626' }}>
                <ChevronUp size={14} style={{ transform: trend < 0 ? 'rotate(180deg)' : 'none' }} />
                <span>{Math.abs(trend)}% vs yesterday</span>
            </div>
        )}
    </div>
);

/* ─── Main Component ─────────────────────────────────────────────────── */
const AdminDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [allOrders, setAllOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadOrders();
        loadAllOrders();

        const unsubscribe = subscribeToOrders(
            () => { loadOrders(); loadAllOrders(); },
            (updatedOrder) => {
                setOrders(prev => (prev || []).map(o => o.id === updatedOrder.id ? { ...o, ...updatedOrder } : o));
            }
        );
        return () => { if (unsubscribe) unsubscribe(); };
    }, []);

    const loadOrders = async () => {
        try {
            const data = await fetchActiveOrders();
            setOrders(data || []);
        } catch (e) {
            console.error(e);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    const loadAllOrders = async () => {
        try {
            const { data } = await supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(200);
            setAllOrders(data || []);
        } catch (e) {
            console.error(e);
        }
    };

    const handleStatusChange = async (orderId, currentStatus) => {
        const statuses = ['pending', 'preparing', 'out_for_delivery', 'delivered'];
        const idx = statuses.indexOf(currentStatus);
        if (idx < statuses.length - 1) {
            try {
                await updateOrderStatus(orderId, statuses[idx + 1]);
                setOrders(prev => (prev || []).map(o => o.id === orderId ? { ...o, status: statuses[idx + 1] } : o));
            } catch { alert('Failed to update status'); }
        }
    };

    const handleCancel = async (orderId) => {
        if (window.confirm('Cancel this order?')) {
            try {
                await updateOrderStatus(orderId, 'cancelled');
                setOrders(prev => (prev || []).filter(o => o.id !== orderId));
            } catch { alert('Failed to cancel order'); }
        }
    };

    if (loading) return <div className="animate-fade-in" style={{ padding: '2rem', textAlign: 'center' }}>Loading dashboard...</div>;

    /* ── Analytics computations ── */
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeAll = Array.isArray(allOrders) ? allOrders : [];

    const totalRevenue = safeAll.reduce((s, o) => s + Number(o.total_price || 0), 0);
    const todayStr = new Date().toISOString().slice(0, 10);
    const todayOrders = safeAll.filter(o => (o.created_at || '').startsWith(todayStr));
    const todayRevenue = todayOrders.reduce((s, o) => s + Number(o.total_price || 0), 0);
    const totalCustomers = new Set(safeAll.map(o => o.customer_phone)).size;

    // Last 7 days revenue bar chart
    const last7 = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (6 - i));
        const ds = d.toISOString().slice(0, 10);
        const label = d.toLocaleDateString('en', { weekday: 'short' });
        const value = safeAll.filter(o => (o.created_at || '').startsWith(ds)).reduce((s, o) => s + Number(o.total_price || 0), 0);
        return { label, value };
    });

    // Order status distribution
    const statusCounts = {
        pending: safeAll.filter(o => o.status === 'pending').length,
        preparing: safeAll.filter(o => o.status === 'preparing').length,
        out_for_delivery: safeAll.filter(o => o.status === 'out_for_delivery').length,
        delivered: safeAll.filter(o => o.status === 'delivered').length,
        cancelled: safeAll.filter(o => o.status === 'cancelled').length,
    };

    const donutSegments = [
        { label: 'Delivered', value: statusCounts.delivered, color: '#22c55e' },
        { label: 'Out for Delivery', value: statusCounts.out_for_delivery, color: '#3b82f6' },
        { label: 'Preparing', value: statusCounts.preparing, color: '#f59e0b' },
        { label: 'Pending', value: statusCounts.pending, color: '#f97316' },
        { label: 'Cancelled', value: statusCounts.cancelled, color: '#ef4444' },
    ];

    // Order type breakdown
    const deliveryCount = safeAll.filter(o => o.order_type === 'delivery').length;
    const pickupCount = safeAll.filter(o => o.order_type === 'pickup').length;
    const dineInCount = safeAll.filter(o => o.order_type === 'dine-in').length;
    const totalAll = safeAll.length || 1;

    // Average order value
    const avgOrder = safeAll.length ? (totalRevenue / safeAll.length) : 0;

    const getStatusLabel = (status) => (status || 'UNKNOWN').replace(/_/g, ' ').toUpperCase();

    const statusStyle = (status) => {
        const map = {
            pending: { bg: '#fffbeb', color: '#b45309' },
            preparing: { bg: '#eff6ff', color: '#1d4ed8' },
            out_for_delivery: { bg: '#f0fdf4', color: '#15803d' },
            delivered: { bg: '#dcfce7', color: '#166534' },
            cancelled: { bg: '#fef2f2', color: '#b91c1c' },
        };
        return map[status] || { bg: '#f1f5f9', color: '#475569' };
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
            {/* Page Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>Dashboard Overview</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '0.9rem' }}>
                    {new Date().toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
            </div>

            {/* ── KPI Stat Cards ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
                <StatCard label="Today's Revenue" value={`Ksh ${todayRevenue.toLocaleString()}`} icon={<TrendingUp size={20} />} color="#059669" bg="#d1fae5" />
                <StatCard label="Total Revenue" value={`Ksh ${totalRevenue.toLocaleString()}`} icon={<DollarSign size={20} />} color="#7c3aed" bg="#ede9fe" />
                <StatCard label="Active Orders" value={safeOrders.length} icon={<ShoppingBag size={20} />} color="#d97706" bg="#fef3c7" />
                <StatCard label="Total Customers" value={totalCustomers} icon={<Users size={20} />} color="#0284c7" bg="#e0f2fe" />
                <StatCard label="Avg. Order Value" value={`Ksh ${Math.round(avgOrder).toLocaleString()}`} icon={<CheckSquare size={20} />} color="#db2777" bg="#fce7f3" />
                <StatCard label="Pending Now" value={statusCounts.pending} icon={<AlertCircle size={20} />} color="#ea580c" bg="#ffedd5" />
            </div>

            {/* ── Analytics Row: Charts ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '2rem' }}>
                {/* Revenue Bar Chart */}
                <div className="surface-card">
                    <div style={{ marginBottom: '1.25rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Revenue — Last 7 Days</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0.25rem 0 0' }}>Ksh over the past week</p>
                    </div>
                    <BarChart data={last7} color="#22c55e" />
                </div>

                {/* Order Status Donut + Legend */}
                <div className="surface-card">
                    <div style={{ marginBottom: '1rem' }}>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Order Status Breakdown</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0.25rem 0 0' }}>All-time distribution</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <DonutChart segments={donutSegments} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                            {donutSegments.map(seg => (
                                <div key={seg.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: seg.color, flexShrink: 0 }} />
                                        <span style={{ color: 'var(--text-muted)' }}>{seg.label}</span>
                                    </div>
                                    <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{seg.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Order Type + Quick Stats Row ── */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '2rem' }}>
                {/* Order Type Breakdown */}
                <div className="surface-card">
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 1rem' }}>Order Type Split</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {[
                            { label: 'Delivery', count: deliveryCount, color: '#22c55e' },
                            { label: 'Pickup', count: pickupCount, color: '#3b82f6' },
                            { label: 'Dine-In', count: dineInCount, color: '#f59e0b' },
                        ].map(item => (
                            <div key={item.label}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', fontSize: '0.85rem' }}>
                                    <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{item.label}</span>
                                    <span style={{ fontWeight: 700 }}>{item.count} ({Math.round((item.count / totalAll) * 100)}%)</span>
                                </div>
                                <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '99px', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${(item.count / totalAll) * 100}%`, background: item.color, borderRadius: '99px', transition: 'width 0.8s ease' }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Today Highlights */}
                <div className="surface-card">
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: '0 0 1rem' }}>Today's Highlights</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {[
                            { label: "Today's Orders", value: todayOrders.length, color: '#22c55e' },
                            { label: "Today's Revenue", value: `Ksh ${todayRevenue.toLocaleString()}`, color: '#7c3aed' },
                            { label: "Pending Right Now", value: statusCounts.pending, color: '#ea580c' },
                            { label: "Out for Delivery", value: statusCounts.out_for_delivery, color: '#3b82f6' },
                        ].map(item => (
                            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{item.label}</span>
                                <span style={{ fontWeight: 800, color: item.color, fontSize: '1.05rem' }}>{item.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Active Orders Table ── */}
            <div className="surface-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>Active Orders</h2>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Requires your attention</p>
                    </div>
                    {statusCounts.pending > 0 && (
                        <span style={{ background: '#fef3c7', color: '#b45309', padding: '4px 12px', borderRadius: '99px', fontSize: '0.8rem', fontWeight: 700 }}>
                            {statusCounts.pending} pending
                        </span>
                    )}
                </div>

                <div style={{ overflowX: 'auto' }}>
                    {safeOrders.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)' }}>
                            <CheckSquare size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>All Caught Up!</h3>
                            <p>No active orders require your attention right now.</p>
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead style={{ background: '#f8fafc' }}>
                                <tr style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Order ID</th>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Customer</th>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Items</th>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Type</th>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Total</th>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Status</th>
                                    <th style={{ padding: '1rem 1.5rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {safeOrders.map(order => {
                                    if (!order) return null;
                                    const { bg, color } = statusStyle(order.status);
                                    return (
                                        <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '1rem 1.5rem', fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                                #{String(order.id || '').split('-')[0]}
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem' }}>
                                                <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{order.customer_name || 'Guest'}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{order.customer_phone || ''}</div>
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                                {(order.order_items || []).length} item(s)
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <span style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, background: order.order_type === 'delivery' ? '#ecfccb' : '#e0e7ff', color: order.order_type === 'delivery' ? '#4d7c0f' : '#3730a3', textTransform: 'uppercase' }}>
                                                        {order.order_type}
                                                    </span>
                                                    {order.order_type === 'delivery' && order.delivery_lat && (
                                                        <a href={`https://www.google.com/maps/dir/?api=1&destination=${order.delivery_lat},${order.delivery_lng}`} target="_blank" rel="noopener noreferrer"
                                                            style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', padding: '3px 8px', background: '#f1f5f9', color: 'var(--primary-dark)', textDecoration: 'none', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                                                            <MapPin size={13} /> Map
                                                        </a>
                                                    )}
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                                                Ksh {Number(order.total_price || 0).toLocaleString()}
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem' }}>
                                                <span style={{ padding: '4px 12px', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700, background: bg, color }}>
                                                    {getStatusLabel(order.status)}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                    <button className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                                                        onClick={() => handleStatusChange(order.id, order.status)}
                                                        disabled={order.status === 'delivered'}>
                                                        {order.status === 'pending' ? 'Accept' :
                                                         order.status === 'preparing' ? 'Send Out' :
                                                         order.status === 'out_for_delivery' ? 'Delivered ✓' : 'Done'}
                                                    </button>
                                                    <button onClick={() => handleCancel(order.id)}
                                                        style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '0.5rem', display: 'flex', borderRadius: '50%', transition: 'all 0.2s' }}
                                                        onMouseOver={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#ef4444'; }}
                                                        onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; }}
                                                        title="Cancel Order">
                                                        <XCircle size={20} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
