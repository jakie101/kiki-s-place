import React, { useContext } from 'react';
import { CartContext } from '../App';
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CartDrawer = () => {
    const { cart, updateQuantity, removeFromCart, total, isCartOpen, setIsCartOpen, clearCart } = useContext(CartContext);
    const navigate = useNavigate();

    const handleCheckout = () => {
        setIsCartOpen(false);
        navigate('/checkout');
    };

    return (
        <>
            <div 
                className={`cart-overlay ${isCartOpen ? 'open' : ''}`} 
                onClick={() => setIsCartOpen(false)}
            />
            
            <div className={`cart-drawer ${isCartOpen ? 'open' : ''}`}>
                <div className="cart-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)', padding: '0.5rem', borderRadius: '50%', display: 'flex' }}>
                            <ShoppingBag size={20} />
                        </div>
                        <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 700 }}>Your Order</h2>
                        <span style={{ background: 'var(--bg-color)', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '2px 8px', borderRadius: '99px', fontWeight: 600 }}>
                            {cart.length} items
                        </span>
                    </div>
                    <button 
                        onClick={() => setIsCartOpen(false)}
                        style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer', display: 'flex', color: 'var(--text-main)' }}
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="cart-items hide-scrollbar">
                    {cart.length === 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', gap: '1rem', marginTop: '2rem' }}>
                            <ShoppingBag size={48} color="#cbd5e1" />
                            <p style={{ fontWeight: 500 }}>Your cart is empty.</p>
                            <button className="btn btn-outline" onClick={() => setIsCartOpen(false)}>Browse Menu</button>
                        </div>
                    ) : (
                        cart.map(item => (
                            <div key={item.id} className="surface-card" style={{ display: 'flex', gap: '1rem', padding: '1rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' }}>
                                {item.image_url ? (
                                    <img src={item.image_url} alt={item.name} style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} loading="lazy" />
                                ) : (
                                    <div style={{ width: '64px', height: '64px', background: '#f1f5f9', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <ShoppingBag size={24} color="#cbd5e1" />
                                    </div>
                                )}
                                
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600 }}>{item.name}</h4>
                                        <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.2rem' }}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                    
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                                        <span style={{ color: 'var(--primary-dark)', fontWeight: 700 }}>Ksh {Number(item.price).toLocaleString()}</span>
                                        
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--bg-color)', padding: '0.25rem', borderRadius: '99px' }}>
                                            <button 
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)} 
                                                style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-main)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span style={{ fontWeight: 600, fontSize: '0.9rem', width: '16px', textAlign: 'center' }}>{item.quantity}</span>
                                            <button 
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)} 
                                                style={{ background: 'var(--primary)', border: 'none', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white', boxShadow: '0 2px 4px rgba(34,197,94,0.3)' }}
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {cart.length > 0 && (
                    <div className="cart-footer">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                            <span>Subtotal</span>
                            <span>Ksh {Number(total).toLocaleString()}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem', fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>
                            <span>Total</span>
                            <span style={{ color: 'var(--primary-dark)' }}>Ksh {Number(total).toLocaleString()}</span>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button 
                                className="btn btn-outline" 
                                style={{ padding: '1rem', flex: 1, fontSize: '1rem' }} 
                                onClick={clearCart}
                            >
                                Clear
                            </button>
                            <button 
                                className="btn btn-primary" 
                                style={{ padding: '1rem', flex: 2, fontSize: '1rem' }} 
                                onClick={handleCheckout}
                            >
                                Checkout
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default CartDrawer;
