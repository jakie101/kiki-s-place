import React, { useEffect, useState, useContext } from 'react';
import { fetchCategories, fetchMenu } from '../services/api';
import { CartContext } from '../App';
import { useToast } from './Toast';
import { Plus, ShoppingBag, Star, Clock, Utensils } from 'lucide-react';

const CustomerMenu = ({ searchQuery = '' }) => {
    const [menuItems, setMenuItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState('All');
    const [loading, setLoading] = useState(true);
    const { addToCart } = useContext(CartContext);
    const { addToast } = useToast();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [menuData, catData] = await Promise.all([fetchMenu(), fetchCategories()]);
            setMenuItems(menuData);
            setCategories([{ id: 'all', name: 'All' }, ...catData]);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading menu...</div>;

    // Filter by search and category
    const filteredItems = menuItems.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCat = activeCategory === 'All' || item.menu_categories?.name === activeCategory;
        return matchesSearch && matchesCat;
    });

    return (
        <div>
            {/* Horizontal Categories */}
            {!searchQuery && (
                <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '1rem', margin: '0 -1rem 1.5rem -1rem', paddingLeft: '1rem', paddingRight: '1rem' }} className="hide-scrollbar">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.name)}
                            style={{
                                whiteSpace: 'nowrap',
                                padding: '0.6rem 1.25rem',
                                borderRadius: '99px',
                                border: '1px solid',
                                borderColor: activeCategory === cat.name ? 'var(--primary)' : '#e2e8f0',
                                background: activeCategory === cat.name ? 'var(--primary)' : 'white',
                                color: activeCategory === cat.name ? 'white' : 'var(--text-main)',
                                fontWeight: activeCategory === cat.name ? '600' : '400',
                                transition: 'all 0.2s'
                            }}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>
            )}

            {/* Promotional Banner (Only show when not searching and on 'All') */}
            {!searchQuery && activeCategory === 'All' && (
                <div style={{ marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Ongoing Offers</h3>
                    </div>
                    <div style={{ 
                        background: 'var(--primary-dark)', 
                        borderRadius: 'var(--radius-xl)', 
                        padding: '1.5rem', 
                        color: 'white',
                        display: 'flex',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        {/* Decorative background circle */}
                        <div style={{ position: 'absolute', right: '-20%', top: '-50%', width: '150px', height: '150px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }} />
                        
                        <div style={{ flex: 1, zIndex: 1 }}>
                            <h2 style={{ fontSize: '1.5rem', lineHeight: 1.2, marginBottom: '1rem', fontWeight: 800 }}>Ongoing Offers<br/>You Can't Miss!</h2>
                            <button className="btn" style={{ background: 'white', color: 'var(--primary-dark)', padding: '0.5rem 1.25rem' }}>Order Now</button>
                        </div>
                        {/* Placeholder for promotional image if we had one - hiding on very small screens */}
                        <div style={{ width: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ width: '80px', height: '80px', background: 'rgba(255,255,255,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <ShoppingBag size={32} color="white" />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{searchQuery ? 'Search Results' : 'Popular Items'}</h3>
            </div>

            <div className="grid grid-cols-2">
                {filteredItems.map(item => (
                    <div key={item.id} className="food-card" style={{ opacity: item.available ? 1 : 0.6 }}>
                        <div className="food-card-img-wrapper">
                            {item.image_url ? (
                                <img src={item.image_url} alt={item.name} className="food-card-img" />
                            ) : (
                                <div className="food-card-img" style={{ background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Utensils color="#cbd5e1" size={32} />
                                </div>
                            )}
                        </div>
                        
                        <div className="food-card-content">
                            <div className="food-card-pill">
                                <Clock size={12} color="var(--primary)" />
                                <span>15 Mins</span>
                            </div>
                            
                            <h4 className="food-card-title">{item.name}</h4>
                            
                            <div className="food-card-rating">
                                <Star size={14} fill="var(--warning)" color="var(--warning)" />
                                <span>4.8 <span style={{ color: 'var(--text-light)' }}>(120)</span></span>
                            </div>
                            
                            <div className="food-card-bottom">
                                <div className="food-card-price">Ksh {Number(item.price).toLocaleString()}</div>
                                <button 
                                    className="add-btn"
                                    disabled={!item.available}
                                    onClick={() => {
                                        addToCart(item);
                                        addToast(`${item.name} added to cart!`, 'success', 2000);
                                    }}
                                >
                                    <Plus size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            
            {filteredItems.length === 0 && (
                <div className="surface-panel" style={{ padding: '3rem', textAlign: 'center', marginTop: '2rem' }}>
                    <ShoppingBag size={48} color="var(--text-light)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
                    <h3>No items found</h3>
                    <p style={{ color: 'var(--text-light)' }}>Try checking another category.</p>
                </div>
            )}
        </div>
    );
};

export default CustomerMenu;
