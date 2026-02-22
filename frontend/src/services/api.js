import { createClient } from '@supabase/supabase-js';

// Access variables via Vite's import.meta.env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder_key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/* === MENU API === */
export const fetchMenu = async () => {
    const { data, error } = await supabase
        .from('menu_items')
        .select(`*, menu_categories(name)`);
    if (error) throw error;
    return data;
};

export const fetchCategories = async () => {
    const { data, error } = await supabase.from('menu_categories').select('*');
    if (error) throw error;
    return data;
};

export const addMenuItem = async (itemData) => {
    const { data, error } = await supabase.from('menu_items').insert([itemData]).select();
    if (error) throw error;
    return data;
};

export const updateMenuItem = async (id, updates) => {
    const { data, error } = await supabase.from('menu_items').update(updates).eq('id', id).select();
    if (error) throw error;
    return data;
};

export const deleteMenuItem = async (id) => {
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    if (error) throw error;
};

export const uploadMenuImage = async (file) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
        .from('menu-images')
        .upload(filePath, file);

    if (uploadError) {
        throw uploadError;
    }

    const { data } = supabase.storage
        .from('menu-images')
        .getPublicUrl(filePath);

    return data.publicUrl;
};

/* === PROMOTIONS API === */
export const fetchPromotions = async () => {
    const { data, error } = await supabase.from('promotions').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
};

export const addPromotion = async (promotionData) => {
    const { data, error } = await supabase.from('promotions').insert([promotionData]).select();
    if (error) throw error;
    return data;
};

export const deletePromotion = async (id) => {
    const { error } = await supabase.from('promotions').delete().eq('id', id);
    if (error) throw error;
};

export const uploadPromotionImage = async (file) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `promo-${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
        .from('promotions-images')
        .upload(filePath, file);

    if (uploadError) {
        throw uploadError;
    }

    const { data } = supabase.storage
        .from('promotions-images')
        .getPublicUrl(filePath);

    return data.publicUrl;
};

/* === ORDERS API === */
export const createOrder = async (orderData, items) => {
    // Insert order
    const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([orderData])
        .select()
        .single();
    
    if (orderError) throw orderError;

    // Insert items
    const orderItems = items.map(item => ({
        order_id: order.id,
        menu_item_id: item.id,
        quantity: item.quantity,
        price: item.price
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
    if (itemsError) throw itemsError;

    return order;
};

export const fetchActiveOrders = async () => {
    const { data, error } = await supabase
        .from('orders')
        .select(`
            *,
            order_items(*, menu_items(name))
        `)
        .neq('status', 'delivered')
        .neq('status', 'cancelled')
        .order('created_at', { ascending: false });
        
    if (error) throw error;
    return data;
};

export const fetchCustomerOrders = async (phone) => {
    const { data, error } = await supabase
        .from('orders')
        .select(`
            *,
            order_items(*, menu_items(name, image_url))
        `)
        .eq('customer_phone', phone)
        .order('created_at', { ascending: false });
        
    if (error) throw error;
    return data;
};

export const updateOrderStatus = async (orderId, newStatus) => {
    const { data, error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId)
        .select();
    if (error) throw error;
    return data;
};

/* === AUTHENTICATION === */
export const loginStaff = async (phone, password) => {
    // Ideally use Supabase Auth, but implementing custom login based on user's table as requested
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('phone', phone)
        .eq('password_hash', password)
        .eq('role', 'admin')
        .single();
    if (error || !data) throw new Error("Invalid credentials");
    // In real app, issue JWT. Here we return staff user object.
    return data;
};

export const loginCustomer = async (phone, password) => {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('phone', phone)
        .eq('password_hash', password)
        .eq('role', 'customer')
        .single();
    if (error || !data) throw new Error("Invalid credentials");
    return data;
};

export const registerCustomer = async (userData) => {
    // Check if user already exists
    const { data: existing } = await supabase
        .from('users')
        .select('id')
        .eq('phone', userData.phone)
        .single();
        
    if (existing) throw new Error("User with this phone number already exists.");

    const { data, error } = await supabase
        .from('users')
        .insert([{ ...userData, role: 'customer' }])
        .select()
        .single();
        
    if (error) throw error;
    return data;
};
