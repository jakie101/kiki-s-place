import React, { useContext } from 'react';
import { CartContext } from '../App';
import { Minus, Plus, ShoppingBag, Trash2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import '../index.css';

const CartPage = () => {
    const { cart, updateQuantity, removeFromCart, total, clearCart } = useContext(CartContext);
    const navigate = useNavigate();

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-color)', paddingBottom: '6rem' }}>
            {/* Header */}
            <div style={{
                background: 'white',
                padding: '1.25rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                boxShadow: 'var(--shadow-sm)',
                position: 'sticky',
                top: 0,
                zIndex: 10
            }}>
                <button
                    onClick={() => navigate(-1)}
                    style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', padding: '0.6rem', cursor: 'pointer', display: 'flex', color: 'var(--text-main)' }}
                >
                    <ArrowLeft size={20} />
                </button>
                <h1 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>Your Cart</h1>
                {cart.length > 0 && (
                    <span style={{ marginLeft: 'auto', background: 'var(--primary-light)', color: 'var(--primary-dark)', fontSize: '0.8rem', padding: '3px 10px', borderRadius: '99px', fontWeight: 700 }}>
                        {cart.reduce((sum, i) => sum + i.quantity, 0)} items
                    </span>
                )}
            </div>

            <div style={{ padding: '1.5rem', maxWidth: '600px', margin: '0 auto' }}>
                {cart.length === 0 ? (
                    /* Empty State */
                    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: '5rem', gap: '1.5rem', textAlign: 'center' }}>
                        <div style={{ background: '#f1f5f9', borderRadius: '50%', width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ShoppingBag size={48} color="#cbd5e1" />
                        </div>
                        <div>
                            <h2 style={{ color: 'var(--text-main)', marginBottom: '0.5rem' }}>Your cart is empty</h2>
                            <p style={{ color: 'var(--text-muted)' }}>Add some delicious items from the menu!</p>
                        </div>
                        <button
                            className="btn btn-primary"
                            style={{ padding: '1rem 2.5rem', fontSize: '1rem' }}
                            onClick={() => navigate('/menu')}
                        >
                            Browse Menu
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Cart Items */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                            {cart.map(item => (
                                <div key={item.id} className="surface-card animate-fade-in" style={{ display: 'flex', gap: '1rem', padding: '1rem' }}>
                                    {item.image_url ? (
                                        <img src={item.image_url} alt={item.name} style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', flexShrink: 0 }} loading="lazy" />
                                    ) : (
                                        <div style={{ width: '72px', height: '72px', background: '#f1f5f9', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <ShoppingBag size={28} color="#cbd5e1" />
                                        </div>
                                    )}

                                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>{item.name}</h4>
                                            <button onClick={() => removeFromCart(item.id)} style={{ background: '#fef2f2', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.35rem', borderRadius: '50%', display: 'flex' }}>
                                                <Trash2 size={15} />
                                            </button>
                                        </div>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                                            <span style={{ color: 'var(--primary-dark)', fontWeight: 700, fontSize: '1rem' }}>
                                                Ksh {Number(item.price * item.quantity).toLocaleString()}
                                            </span>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-color)', padding: '0.25rem 0.5rem', borderRadius: '99px' }}>
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                                >
                                                    <Minus size={14} />
                                                </button>
                                                <span style={{ fontWeight: 700, fontSize: '1rem', minWidth: '18px', textAlign: 'center' }}>{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    style={{ background: 'var(--primary)', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Order Summary */}
                        <div className="surface-panel" style={{ marginBottom: '1.5rem' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Order Summary</h3>
                            {cart.map(item => (
                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                    <span>{item.quantity}x {item.name}</span>
                                    <span>Ksh {Number(item.price * item.quantity).toLocaleString()}</span>
                                </div>
                            ))}
                            <div style={{ borderTop: '1px dashed var(--border-color)', marginTop: '1rem', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Total</span>
                                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-dark)' }}>Ksh {Number(total).toLocaleString()}</span>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button className="btn btn-outline" onClick={clearCart} style={{ flex: 1, padding: '1rem' }}>
                                Clear Cart
                            </button>
                            <button className="btn btn-primary" onClick={() => navigate('/checkout')} style={{ flex: 2, padding: '1rem', fontSize: '1rem' }}>
                                Checkout →
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default CartPage;
