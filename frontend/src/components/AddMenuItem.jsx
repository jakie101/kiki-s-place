import React, { useState, useEffect, useRef } from 'react';
import { fetchMenu, fetchCategories, addMenuItem, deleteMenuItem, updateMenuItem, uploadMenuImage } from '../services/api';
import { Plus, Edit2, Trash2, X, Upload, CheckCircle, Utensils } from 'lucide-react';

const AddMenuItem = () => {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    
    // File input ref for triggering click
    const fileInputRef = useRef(null);
    
    const initialForm = { id: null, name: '', category_id: '', price: '', image_url: '', available: true };
    const [formData, setFormData] = useState(initialForm);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [menuRes, catRes] = await Promise.all([fetchMenu(), fetchCategories()]);
            setItems(menuRes || []);
            setCategories(catRes || []);
        } catch (error) {
            console.error("Failed to load menu data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    };

    const handleOpenModal = (item = null) => {
        if (item) {
            setFormData(item);
        } else {
            setFormData({ ...initialForm, category_id: categories.length > 0 ? categories[0].id : '' });
        }
        setShowModal(true);
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const url = await uploadMenuImage(file);
            setFormData(prev => ({ ...prev, image_url: url }));
        } catch (error) {
            console.error("Error uploading image:", error);
            alert("Upload failed. Make sure the 'menu-images' storage bucket exists and is public.");
        } finally {
            setUploading(false);
            // Reset file input so same file can be selected again if needed
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                name: formData.name,
                category_id: formData.category_id,
                price: parseFloat(formData.price),
                image_url: formData.image_url,
                available: formData.available
            };

            if (formData.id) {
                await updateMenuItem(formData.id, payload);
            } else {
                await addMenuItem(payload);
            }
            setShowModal(false);
            loadData();
        } catch (error) {
            alert("Error saving item: " + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this menu item?")) {
            try {
                await deleteMenuItem(id);
                loadData();
            } catch (error) {
                alert("Error deleting item");
            }
        }
    };

    if (loading) return <div style={{ padding: '2rem' }}>Loading menu configuration...</div>;

    return (
        <div className="animate-fade-in relative z-10">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Menu Manager</h1>
                <button className="btn btn-primary" onClick={() => handleOpenModal()}>
                    <Plus size={18} /> Add New Item
                </button>
            </div>

            <div className="glass-panel" style={{ padding: '1rem', overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                            <th style={{ padding: '1rem' }}>Image</th>
                            <th style={{ padding: '1rem' }}>Name</th>
                            <th style={{ padding: '1rem' }}>Category</th>
                            <th style={{ padding: '1rem' }}>Price</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No menu items found. Add one to get started!</td></tr>
                        ) : items.map(item => (
                            <tr key={item.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '1rem' }}>
                                    {item.image_url ? (
                                        <img src={item.image_url} alt={item.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                                    ) : (
                                        <div style={{ width: '50px', height: '50px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Utensils size={20} color="var(--text-muted)" />
                                        </div>
                                    )}
                                </td>
                                <td style={{ padding: '1rem', fontWeight: 'bold' }}>{item.name}</td>
                                <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{item.menu_categories?.name || 'Uncategorized'}</td>
                                <td style={{ padding: '1rem' }}>Ksh {Number(item.price).toLocaleString()}</td>
                                <td style={{ padding: '1rem' }}>
                                    {item.available ? (
                                        <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)' }}>Available</span>
                                    ) : (
                                        <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)' }}>Sold Out</span>
                                    )}
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        <button className="btn btn-glass" style={{ padding: '0.5rem' }} onClick={() => handleOpenModal(item)}>
                                            <Edit2 size={16} />
                                        </button>
                                        <button style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.5rem' }} onClick={() => handleDelete(item.id)}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', padding: '1rem' }}>
                    <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', padding: '2rem', background: 'var(--glass-bg-strong)', border: '1px solid var(--glass-border)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0 }}>{formData.id ? 'Edit Item' : 'New Menu Item'}</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Name</label>
                                <input required type="text" name="name" value={formData.name} onChange={handleChange} className="input-glass menu-input" />
                            </div>

                            <div className="grid grid-cols-2" style={{ gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Category</label>
                                    <select required name="category_id" value={formData.category_id} onChange={handleChange} className="input-glass menu-input" style={{ appearance: 'none', background: '#1e293b' }}>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Price (Ksh)</label>
                                    <input required type="number" step="1" name="price" value={formData.price} onChange={handleChange} className="input-glass menu-input" />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Image</label>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <div style={{ flex: 1 }}>
                                        <input type="url" name="image_url" value={formData.image_url} onChange={handleChange} className="input-glass menu-input" placeholder="https://... or upload file" />
                                    </div>
                                    <input 
                                        type="file" 
                                        accept="image/png, image/jpeg, image/webp" 
                                        style={{ display: 'none' }} 
                                        ref={fileInputRef}
                                        onChange={handleFileUpload}
                                    />
                                    <button 
                                        type="button" 
                                        className="btn btn-glass" 
                                        title="Upload Image to Storage"
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={uploading}
                                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                    >
                                        {uploading ? 'Uploading...' : <Upload size={18} />}
                                    </button>
                                </div>
                                {formData.image_url && <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><CheckCircle size={14} /> Image linked</div>}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                                <input type="checkbox" id="available" name="available" checked={formData.available} onChange={handleChange} style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }} />
                                <label htmlFor="available" style={{ cursor: 'pointer' }}>Item is visible to customers</label>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn btn-glass" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Item</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            <style>{`
                /* Specific styles for the modal inputs to ensure visibility and contrast */
                .menu-input {
                    color: #ffffff !important;
                    background-color: rgba(0, 0, 0, 0.4) !important;
                    border: 1px solid rgba(255, 255, 255, 0.2) !important;
                }
                .menu-input:focus {
                    background-color: rgba(0, 0, 0, 0.6) !important;
                    border-color: var(--primary) !important;
                    outline: none;
                }
                .menu-input::placeholder {
                    color: rgba(255, 255, 255, 0.4) !important;
                }
            `}</style>
        </div>
    );
};

export default AddMenuItem;
