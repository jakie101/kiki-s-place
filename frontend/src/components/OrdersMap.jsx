import React, { useEffect, useState } from 'react';
import { fetchActiveOrders } from '../services/api';
import { subscribeToOrders } from '../utils/realtime';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { ExternalLink, ShoppingBag, PhoneCall } from 'lucide-react';

// Fix leaflet marker icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const deliveryIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

function ChangeView({ center, zoom }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

const OrdersMap = () => {
    const [orders, setOrders] = useState([]);
    // Default center (could be restaurant location), currently set to generic lat/lng
    const defaultCenter = [0, 0]; 

    useEffect(() => {
        loadOrders();
        
        const unsubscribe = subscribeToOrders(
            () => loadOrders(), // refresh on any new/update purely to simplify
            () => loadOrders()
        );

        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, []);

    const loadOrders = async () => {
        try {
            const data = await fetchActiveOrders();
            // Filter only delivery orders that have coordinates
            const deliveryOrders = data.filter(o => o.order_type === 'delivery' && o.delivery_lat && o.delivery_lng);
            setOrders(deliveryOrders);
        } catch (error) {
            console.error(error);
        }
    };

    // Auto-center map if there is at least one order
    const center = orders.length > 0 ? [orders[0].delivery_lat, orders[0].delivery_lng] : defaultCenter;

    return (
        <div style={{ height: 'calc(100vh - 4rem)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>Live Orders Map</h1>
                <div className="badge badge-pending">
                    {orders.length} Active Deliveries tracked
                </div>
            </div>

            <div className="glass-panel" style={{ flex: 1, overflow: 'hidden', padding: '0.5rem' }}>
                <MapContainer center={center} zoom={13} style={{ width: '100%', height: '100%', borderRadius: 'var(--radius-sm)' }}>
                    <ChangeView center={center} zoom={13} />
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    
                    {orders.map(order => (
                        <Marker 
                            key={order.id} 
                            position={[order.delivery_lat, order.delivery_lng]}
                            icon={deliveryIcon}
                        >
                            <Popup className="custom-popup">
                                <div style={{ minWidth: '200px' }}>
                                    <h3 style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <ShoppingBag size={16} /> {order.customer_name}
                                    </h3>
                                    
                                    <div style={{ marginBottom: '0.5rem', color: '#666', fontSize: '0.9em' }}>
                                        <PhoneCall size={14} style={{ verticalAlign: 'middle' }} /> {order.customer_phone}
                                    </div>
                                    
                                    <div style={{ marginBottom: '1rem', padding: '0.5rem', background: '#f5f5f5', borderRadius: '4px' }}>
                                        <strong style={{ display: 'block', fontSize: '0.85em', textTransform: 'uppercase', color: '#888' }}>Address:</strong>
                                        {order.delivery_address || 'Coordinates marked'}
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
                                        <span style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '0.8em', background: '#e0f2fe', color: '#0369a1', textTransform: 'capitalize' }}>
                                            {order.status.replace('_', ' ')}
                                        </span>
                                    </div>

                                    <a 
                                        href={`https://www.google.com/maps/dir/?api=1&destination=${order.delivery_lat},${order.delivery_lng}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: '#ef4444', color: 'white', padding: '0.6rem', borderRadius: '4px', textDecoration: 'none', fontWeight: 'bold' }}
                                    >
                                        <ExternalLink size={16} /> Navigate (Maps)
                                    </a>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
            
            <style>{`
                .leaflet-popup-content-wrapper {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(10px);
                    color: #333;
                    border-radius: 12px;
                    border: 1px solid rgba(0,0,0,0.1);
                    box-shadow: 0 10px 25px rgba(0,0,0,0.2);
                }
                .leaflet-popup-tip {
                    background: rgba(255, 255, 255, 0.95);
                }
            `}</style>
        </div>
    );
};

export default OrdersMap;
