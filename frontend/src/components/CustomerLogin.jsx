import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CustomerAuthContext } from '../App';
import { loginCustomer, registerCustomer } from '../services/api';
import { User, LogIn, UserPlus, Phone, Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import '../index.css';

const CustomerLogin = () => {
    const [isLogin, setIsLogin] = useState(false);
    const [formData, setFormData] = useState({ name: '', phone: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    
    const { loginCustomerUser } = useContext(CustomerAuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    // If user came from checkout or menu, return there after login
    const from = location.state?.from?.pathname || '/menu';

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        try {
            if (isLogin) {
                const user = await loginCustomer(formData.phone, formData.password);
                loginCustomerUser(user);
            } else {
                if (!formData.name) throw new Error("Name is required");
                const user = await registerCustomer({
                    name: formData.name,
                    phone: formData.phone,
                    password_hash: formData.password
                });
                loginCustomerUser(user);
            }
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.message || 'Authentication failed. Please check your details.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-color)', position: 'relative', overflow: 'hidden' }}>
            {/* Decorative Background Elements */}
            <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(34,197,94,0.15) 0%, rgba(34,197,94,0) 70%)', borderRadius: '50%', zIndex: 0 }} />
            <div style={{ position: 'absolute', bottom: '10%', right: '-10%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(34,197,94,0.1) 0%, rgba(34,197,94,0) 70%)', borderRadius: '50%', zIndex: 0 }} />

            <div style={{ padding: '1.5rem', zIndex: 1, display: 'flex', alignItems: 'center' }}>
                <button 
                    onClick={() => navigate('/menu')} 
                    className="btn"
                    style={{ background: 'white', border: '1px solid #e2e8f0', color: 'var(--text-main)', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', boxShadow: 'var(--shadow-sm)' }}
                >
                    <ArrowLeft size={16} /> Back to Menu
                </button>
            </div>

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 1 }}>
                <div className="surface-panel animate-fade-in" style={{ width: '100%', maxWidth: '420px', padding: '2.5rem 2rem', borderTop: '4px solid var(--primary)', position: 'relative' }}>
                    
                    <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: 'var(--primary-light)', padding: '1.25rem', borderRadius: '50%', marginBottom: '1.5rem', border: '2px solid white', boxShadow: 'var(--shadow-sm)' }}>
                            <User size={36} color="var(--primary-dark)" />
                        </div>
                        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                            {isLogin ? 'Welcome Back' : 'Create Account'}
                        </h2>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
                            {isLogin ? 'Sign in to fast-track your order' : 'Join Kiki\'s Place for a seamless experience'}
                        </p>
                    </div>

                    {error && (
                        <div className="animate-fade-in" style={{ background: '#fef2f2', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                            <div style={{ width: '4px', height: '100%', background: '#ef4444', borderRadius: '4px' }} />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {!isLogin && (
                            <div style={{ position: 'relative' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600 }}>Full Name</label>
                                <div style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex', alignItems: 'center' }}>
                                        <User size={18} />
                                    </div>
                                    <input required={!isLogin} type="text" name="name" value={formData.name} onChange={handleChange} className="input-surface" placeholder="Jane Doe" style={{ paddingLeft: '2.75rem', borderRadius: 'var(--radius-sm)' }} />
                                </div>
                            </div>
                        )}
                        
                        <div style={{ position: 'relative' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600 }}>Phone Number</label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex', alignItems: 'center' }}>
                                    <Phone size={18} />
                                </div>
                                <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="input-surface" placeholder="e.g. 0712345678" style={{ paddingLeft: '2.75rem', borderRadius: 'var(--radius-sm)' }} />
                            </div>
                        </div>

                        <div style={{ position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <label style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600 }}>Password</label>
                                {isLogin && <button type="button" style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Forgot?</button>}
                            </div>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', color: 'var(--text-light)', display: 'flex', alignItems: 'center' }}>
                                    <Lock size={18} />
                                </div>
                                <input required type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} className="input-surface" placeholder="••••••••" style={{ paddingLeft: '2.75rem', paddingRight: '2.75rem', borderRadius: 'var(--radius-sm)' }} />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', top: '50%', right: '1rem', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                        
                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1rem', padding: '1rem', fontSize: '1.05rem', borderRadius: 'var(--radius-sm)' }}>
                            {loading ? 'Processing...' : (isLogin ? <><LogIn size={20} /> Sign In</> : <><UserPlus size={20} /> Create Account</>)}
                        </button>
                    </form>
                    
                    <div style={{ textAlign: 'center', marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                            {isLogin ? "Don't have an account?" : "Already have an account?"}
                            <button 
                                onClick={() => { setIsLogin(!isLogin); setError(''); setFormData({ name: '', phone: '', password: '' }); }} 
                                style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 700, marginLeft: '0.5rem', fontSize: '0.95rem' }}
                            >
                                {isLogin ? 'Sign up now' : 'Sign in here'}
                            </button>
                        </p>
                        <button onClick={() => navigate('/admin/login')} style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', fontSize: '0.85rem', marginTop: '1rem' }}>
                            Authorized Personnel Only (Admin)
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerLogin;
