import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Heart, ShoppingBag, User } from 'lucide-react';
import { CartContext } from '../App';

const MobileNav = () => {
    const { cart } = useContext(CartContext);

    return (
        <div className="mobile-nav">
            <NavLink to="/menu" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <div style={{ position: 'relative' }}>
                    <Home size={24} />
                    <div className="active-dot" style={{ position: 'absolute', bottom: '-8px', left: '50%', transform: 'translateX(-50%)', width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--primary)', opacity: 0, transition: 'opacity 0.2s' }} />
                </div>
                <span>Home</span>
            </NavLink>
            
            <NavLink to="/orders" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <div style={{ position: 'relative' }}>
                    <Heart size={24} />
                    <div className="active-dot" style={{ position: 'absolute', bottom: '-8px', left: '50%', transform: 'translateX(-50%)', width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--primary)', opacity: 0, transition: 'opacity 0.2s' }} />
                </div>
                <span>Orders</span>
            </NavLink>
            
            <NavLink to="/cart" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <div style={{ position: 'relative' }}>
                    <ShoppingBag size={24} />
                    {cart.length > 0 && (
                        <div style={{ position: 'absolute', top: '-6px', right: '-8px', background: 'var(--danger)', color: 'white', fontSize: '0.65rem', fontWeight: 'bold', width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {cart.length}
                        </div>
                    )}
                    <div className="active-dot" style={{ position: 'absolute', bottom: '-8px', left: '50%', transform: 'translateX(-50%)', width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--primary)', opacity: 0, transition: 'opacity 0.2s' }} />
                </div>
                <span>Cart</span>
            </NavLink>
            
            <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <div style={{ position: 'relative' }}>
                    <User size={24} />
                    <div className="active-dot" style={{ position: 'absolute', bottom: '-8px', left: '50%', transform: 'translateX(-50%)', width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--primary)', opacity: 0, transition: 'opacity 0.2s' }} />
                </div>
                <span>Profile</span>
            </NavLink>
            
            <style>{`
                .nav-item.active .active-dot {
                    opacity: 1;
                }
                .nav-item.active svg {
                    fill: var(--primary);
                    color: var(--primary);
                }
            `}</style>
        </div>
    );
};

export default MobileNav;
