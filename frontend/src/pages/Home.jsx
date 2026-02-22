import React, { useState } from 'react';
import CustomerMenu from '../components/CustomerMenu';
import { MapPin, Search } from 'lucide-react';
import '../index.css';

const Home = () => {
    const [searchQuery, setSearchQuery] = useState('');

    return (
        <div style={{ paddingBottom: '2rem' }}>
            <div className="hero-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                    <div style={{ background: 'white', padding: '0.5rem', borderRadius: '50%', color: 'var(--primary-dark)', display: 'flex' }}>
                        <MapPin size={24} />
                    </div>
                    <div>
                        <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.9 }}>Current Location</p>
                        <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 600 }}>Ruiru, Kenya</h2>
                    </div>
                </div>
                
                <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex' }}>
                        <Search size={20} />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Search food, groceries..." 
                        className="input-surface" 
                        style={{ paddingLeft: '3rem', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="container" style={{ marginTop: '3rem' }}>
                <CustomerMenu searchQuery={searchQuery} />
            </div>
        </div>
    );
};

export default Home;
