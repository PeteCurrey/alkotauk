import { supabaseAdmin } from '@/lib/supabase/server';
import OrdersClient, { Order } from './OrdersClient';

export const revalidate = 0;

export default async function AdminOrdersPage() {
  let orders: Order[] = [];

  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (data && data.length > 0) {
      orders = data as Order[];
    }
  } catch (err) {
    console.error('Error fetching orders:', err);
  }

  return <OrdersClient initialOrders={orders} />;
}
