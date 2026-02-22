import { supabase } from '../services/api';

export const subscribeToOrders = (onNewOrder, onUpdateOrder) => {
    const ordersSubscription = supabase
        .channel('public:orders')
        .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'orders' },
            (payload) => {
                onNewOrder(payload.new);
            }
        )
        .on(
            'postgres_changes',
            { event: 'UPDATE', schema: 'public', table: 'orders' },
            (payload) => {
                onUpdateOrder(payload.new);
            }
        )
        .subscribe();
        
    return () => {
        supabase.removeChannel(ordersSubscription);
    };
};
