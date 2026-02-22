import React, { useState, useEffect } from 'react';
import { fetchPromotions, addPromotion, deletePromotion, uploadPromotionImage } from '../services/api';
import { Plus, Image as ImageIcon, Trash2 } from 'lucide-react';

const AddPromotion = () => {
    const [promotions, setPromotions] = useState([]);
    const [title, setTitle] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadPromotions();
    }, []);

    const loadPromotions = async () => {
        try {
            const data = await fetchPromotions();
            setPromotions(data);
        } catch (err) {
            console.error('Failed to load promotions:', err);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!title || !imageFile) {
            setError('Please provide a title and an image.');
            return;
        }

        setLoading(true);
        try {
            // 1. Upload the image to Supabase Storage
            const imageUrl = await uploadPromotionImage(imageFile);

            // 2. Save the promotion record to the database
            await addPromotion({
                title,
                image_url: imageUrl,
                active: true
            });

            setSuccess('Promotion added successfully!');
            setTitle('');
            setImageFile(null);
            setPreviewUrl(null);
            
            // Allow success message to be read before clearing
            setTimeout(() => setSuccess(''), 3000);
            
            loadPromotions();
        } catch (err) {
            console.error('Add promotion error:', err);
            setError(err.message || 'Failed to add promotion. Check your Supabase storage permissions.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this promotion?')) return;
        
        try {
            await deletePromotion(id);
            setPromotions(promotions.filter(p => p.id !== id));
        } catch (err) {
            console.error('Failed to delete:', err);
            alert('Failed to delete promotion');
        }
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)' }}>Promotions Manager</h1>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                {/* Add New Form */}
                <div className="surface-card">
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>Add New Offer</h2>
                    
                    {error && <div style={{ background: '#fef2f2', color: '#ef4444', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>}
                    {success && <div style={{ background: '#f0fdf4', color: '#22c55e', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>{success}</div>}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Promotion Title</label>
                            <input 
                                type="text" 
                                className="input-surface" 
                                placeholder="e.g. 20% Off Weekend Special"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                style={{ width: '100%' }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Banner Image</label>
                            
                            <div style={{ 
                                border: '2px dashed var(--glass-border)', 
                                borderRadius: 'var(--radius-lg)', 
                                padding: '2rem', 
                                textAlign: 'center',
                                position: 'relative',
                                background: 'var(--bg-color)',
                                cursor: 'pointer'
                            }}>
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handleImageChange}
                                    style={{ 
                                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', 
                                        opacity: 0, cursor: 'pointer' 
                                    }} 
                                />
                                
                                {previewUrl ? (
                                    <img src={previewUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: 'var(--radius-sm)' }} />
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: 'var(--text-light)' }}>
                                        <ImageIcon size={48} opacity={0.5} />
                                        <p>Click or drag image here</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            className="btn btn-primary" 
                            style={{ width: '100%', padding: '1rem', fontSize: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                            disabled={loading}
                        >
                            {loading ? 'Uploading...' : <><Plus size={20} /> Publish Promotion</>}
                        </button>
                    </form>
                </div>

                {/* Active Promotions List */}
                <div className="surface-card">
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>Active Offers</h2>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {promotions.length === 0 ? (
                            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No active promotions right now.</p>
                        ) : (
                            promotions.map(promo => (
                                <div key={promo.id} style={{ 
                                    display: 'flex', alignItems: 'center', gap: '1rem', 
                                    padding: '1rem', border: '1px solid var(--glass-border)', 
                                    borderRadius: 'var(--radius-md)' 
                                }}>
                                    <img 
                                        src={promo.image_url} 
                                        alt={promo.title} 
                                        style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} 
                                    />
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>{promo.title}</h4>
                                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', background: 'var(--primary-light)', color: 'var(--primary-dark)', borderRadius: '99px', fontWeight: 600 }}>Active</span>
                                    </div>
                                    <button 
                                        onClick={() => handleDelete(promo.id)}
                                        style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '0.5rem' }}
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddPromotion;
