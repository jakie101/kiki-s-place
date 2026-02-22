import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '2rem', textAlign: 'center', marginTop: '4rem' }}>
                    <div className="surface-panel" style={{ maxWidth: '400px', margin: '0 auto' }}>
                        <h2 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>Something went wrong.</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>We're sorry, the application encountered an unexpected error.</p>
                        <button 
                            className="btn btn-primary"
                            onClick={() => window.location.href = '/'}
                        >
                            Return to Home
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children; 
    }
}

export default ErrorBoundary;
