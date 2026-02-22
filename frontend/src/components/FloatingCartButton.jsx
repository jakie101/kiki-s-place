import React, { useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { CartContext } from '../App';

const FloatingCartButton = () => {
    const { cart, total } = useContext(CartContext);
    const navigate = useNavigate();
    const location = useLocation();

    // Don't show on checkout or cart page itself
    if (location.pathname === '/checkout' || location.pathname === '/cart') return null;
    // Don't show if cart is empty
    if (cart.length === 0) return null;

    const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);

    return (
        <button
            onClick={() => navigate('/cart')}
            style={{
                position: 'fixed',
                bottom: '90px', // above the mobile nav
                right: '1.25rem',
                zIndex: 40,
                background: 'var(--primary)',
                border: 'none',
                borderRadius: '99px',
                padding: '0.85rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(34,197,94,0.45)',
                color: 'white',
                fontWeight: 700,
                fontSize: '1rem',
                fontFamily: 'inherit',
                transition: 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                animation: 'fabBounce 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
            }}
            className="fab-cart-btn"
        >
            <div style={{ position: 'relative' }}>
                <ShoppingBag size={22} />
                <span style={{
                    position: 'absolute',
                    top: '-8px',
                    right: '-10px',
                    background: 'white',
                    color: 'var(--primary-dark)',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}>
                    {itemCount}
                </span>
            </div>
            <span>Ksh {Number(total).toLocaleString()}</span>

            <style>{`
                .fab-cart-btn:hover {
                    transform: translateY(-3px) scale(1.03);
                    box-shadow: 0 12px 32px rgba(34,197,94,0.5) !important;
                }
                .fab-cart-btn:active {
                    transform: scale(0.96) !important;
                }
                @keyframes fabBounce {
                    from { opacity: 0; transform: translateY(20px) scale(0.8); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </button>
    );
};

export default FloatingCartButton;
