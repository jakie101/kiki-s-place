import React, { useState, useContext, useEffect } from 'react';
import { CartContext, CustomerAuthContext } from '../App';
import { createOrder } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { MapPin, Navigation, ShoppingBag, CheckCircle, ArrowLeft, User, CreditCard, ChevronRight } from 'lucide-react';

const Checkout = () => {
    const { cart, total, clearCart } = useContext(CartContext);
    const { customer } = useContext(CustomerAuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    
    const [formData, setFormData] = useState({
        order_type: 'delivery',
        delivery_address: '',
        table_number: '',
        payment_method: 'mpesa' // Currently purely visual in UI for UI polish
    });
    
    const [location, setLocation] = useState({ lat: null, lng: null });
    const [locationStatus, setLocationStatus] = useState('');

    useEffect(() => {
        if (cart.length === 0 && !success) {
            navigate('/menu');
        }
    }, [cart, navigate, success]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setErrorMsg('');
    };

    const getLocation = () => {
        setLocationStatus('Locating...');
        if (!navigator.geolocation) {
            setLocationStatus('Geolocation is not supported by your browser');
        } else {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                    setLocationStatus('Location captured successfully!');
                    setErrorMsg('');
                },
                () => {
                    setLocationStatus('Unable to retrieve your location. Please enter address manually.');
                }
            );
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (formData.order_type === 'delivery' && !formData.delivery_address && !location.lat) {
            setErrorMsg('Please provide a delivery address or use GPS location.');
            return;
        }
        if (formData.order_type === 'dine-in' && !formData.table_number) {
            setErrorMsg('Please enter your table number for dine-in.');
            return;
        }

        setLoading(true);
        setErrorMsg('');
        
        try {
            // Build orderData using only columns that exist in the orders table
            // NOTE: payment_method is NOT a column in orders, so we exclude it
            const orderData = {
                customer_name: customer.name,
                customer_phone: customer.phone,
                order_type: formData.order_type,
                delivery_address: formData.delivery_address || null,
                table_number: formData.table_number || null,
                delivery_lat: location.lat,
                delivery_lng: location.lng,
                total_price: total,
                status: 'pending'
            };
            
            await createOrder(orderData, cart);
            clearCart();
            setSuccess(true);
        } catch (error) {
            console.error('Checkout error:', error);
            setErrorMsg(error?.message || 'Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', textAlign: 'center', paddingTop: '2rem' }}>
                <div style={{ padding: '2rem', background: 'rgba(34, 197, 94, 0.1)', borderRadius: '50%', marginBottom: '2rem' }}>
                    <CheckCircle size={80} color="var(--primary)" />
                </div>
                <h1 style={{ marginBottom: '1rem', fontSize: '2rem' }}>Order Placed successfully</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '2.5rem', maxWidth: '400px', lineHeight: '1.6' }}>
                    Thank you, {customer?.name}. We've received your order and are preparing it right now.
                </p>
                <div style={{ display: 'flex', gap: '1rem', width: '100%', maxWidth: '400px' }}>
                    <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => navigate('/menu')}>
                        Back to Menu
                    </button>
                    <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => navigate('/orders')}>
                        View Order
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container animate-fade-in" style={{ maxWidth: '800px', paddingTop: '1.5rem', paddingBottom: '6rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
                <button 
                    onClick={() => navigate(-1)} 
                    style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                >
                    <ArrowLeft size={20} /> Back
                </button>
                <h1 style={{ margin: '0 auto', fontSize: '1.25rem' }}>Checkout</h1>
                <div style={{ width: '40px' }} /> {/* Spacer for centering */}
            </div>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Contact Info Segment */}
                <div className="glass-liquid" style={{ padding: '1.25rem' }}>
                    <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <User size={18} color="var(--primary)" /> Contact Information
                    </h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                            {customer?.name?.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                            <p style={{ margin: 0, fontWeight: 600 }}>{customer?.name}</p>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{customer?.phone}</p>
                        </div>
                    </div>
                </div>

                {/* Delivery/Order Type Segment */}
                <div className="glass-liquid" style={{ padding: '1.25rem' }}>
                    <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <MapPin size={18} color="var(--primary)" /> Fulfillment Method
                    </h2>
                    
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--bg-color)', padding: '0.25rem', borderRadius: 'var(--radius-sm)' }}>
                        {['delivery', 'pickup', 'dine-in'].map(type => (
                            <button
                                key={type}
                                type="button"
                                onClick={() => { setFormData({...formData, order_type: type}); setErrorMsg(''); }}
                                style={{
                                    flex: 1, padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer',
                                    background: formData.order_type === type ? 'white' : 'transparent',
                                    color: formData.order_type === type ? 'var(--text-main)' : 'var(--text-muted)',
                                    fontWeight: formData.order_type === type ? 600 : 400,
                                    boxShadow: formData.order_type === type ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                                    textTransform: 'capitalize'
                                }}
                            >
                                {type}
                            </button>
                        ))}
                    </div>

                    {formData.order_type === 'delivery' && (
                        <div className="animate-fade-in">
                            <button type="button" onClick={getLocation} className="btn" style={{ width: '100%', marginBottom: '1rem', background: '#eff6ff', color: '#3b82f6', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                <Navigation size={18} /> Use Current GPS Location
                            </button>
                            {locationStatus && <p style={{ fontSize: '0.85rem', color: location.lat ? 'var(--success)' : 'var(--warning)', marginBottom: '1rem', textAlign: 'center' }}>{locationStatus}</p>}
                            
                            <div style={{ position: 'relative' }}>
                                <label style={{ position: 'absolute', top: '-10px', left: '10px', background: 'var(--bg-surface)', padding: '0 5px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Apartment, Suite, etc. (Optional)</label>
                                <input 
                                    type="text" 
                                    name="delivery_address" 
                                    value={formData.delivery_address} 
                                    onChange={handleChange} 
                                    className="input-surface" 
                                    placeholder="Enter full address" 
                                    style={{ width: '100%', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
                                />
                            </div>
                        </div>
                    )}

                    {formData.order_type === 'dine-in' && (
                        <div className="animate-fade-in" style={{ position: 'relative' }}>
                            <label style={{ position: 'absolute', top: '-10px', left: '10px', background: 'var(--bg-surface)', padding: '0 5px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Table Number</label>
                            <input 
                                type="text" 
                                name="table_number" 
                                value={formData.table_number} 
                                onChange={handleChange} 
                                className="input-surface" 
                                placeholder="e.g. 12" 
                                style={{ width: '100%', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}
                            />
                        </div>
                    )}
                </div>

                {/* Payment Segment */}
                <div className="glass-liquid" style={{ padding: '1.25rem' }}>
                    <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <CreditCard size={18} color="var(--primary)" /> Payment Method
                    </h2>
                    
                    <div style={{ border: '1px solid var(--primary)', borderRadius: 'var(--radius-sm)', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(34, 197, 94, 0.05)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: '32px', height: '32px', background: '#22c55e', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ width: '16px', height: '16px', border: '2px solid white', borderRadius: '50%' }} />
                            </div>
                            <span style={{ fontWeight: 600 }}>M-PESA / Cash on Delivery</span>
                        </div>
                        <CheckCircle size={20} color="var(--primary)" />
                    </div>
                </div>

                {/* Order Summary Segment */}
                <div className="glass-liquid" style={{ padding: '1.25rem' }}>
                    <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ShoppingBag size={18} color="var(--primary)" /> Order Summary
                    </h2>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
                        {cart.map(item => (
                            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                                <span><span style={{ color: 'var(--text-muted)', marginRight: '0.5rem' }}>{item.quantity}x</span> {item.name}</span>
                                <span style={{ fontWeight: 500 }}>{Number(item.price * item.quantity).toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                    
                    <div style={{ borderTop: '1px dashed var(--border-color)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>Total Amount</span>
                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-dark)' }}>Ksh {Number(total).toLocaleString()}</span>
                    </div>
                </div>

                {errorMsg && (
                    <div style={{ padding: '1rem', background: '#fef2f2', color: '#ef4444', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {errorMsg}
                    </div>
                )}

                {/* Sticky CTA */}
                <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: '1rem', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-color)', zIndex: 100 }}>
                    <div className="container" style={{ maxWidth: '800px', display: 'flex', margin: '0 auto' }}>
                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', padding: '1.25rem', fontSize: '1.1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>{loading ? 'Processing...' : 'Confirm Order'}</span>
                            {!loading && (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    Ksh {Number(total).toLocaleString()} <ChevronRight size={20} />
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Checkout;
