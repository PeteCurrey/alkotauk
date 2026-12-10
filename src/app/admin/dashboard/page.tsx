import { supabaseAdmin } from '@/lib/supabase/server';
import { getProducts } from '@/lib/products';
import ExecutiveDashboardClient from './ExecutiveDashboardClient';

// Private, database-backed route: never prerender at build time.
export const dynamic = 'force-dynamic';


export const revalidate = 0;

export default async function AdminDashboardPage() {
  let products: any[] = [];
  let parts: any[] = [];
  let partCategories: any[] = [];
  let enquiries: any[] = [];
  let chemicalsCount = 0;
  let orders: any[] = [];

  let stats = {
    totalProducts: 0,
    activeProducts: 0,
    totalParts: 0,
    activeParts: 0,
    totalQuotes: 0,
    newQuotes: 0,
    totalLeads: 0,
    newLeads: 0,
    totalChemicals: 0,
    totalOrders: 0,
    newOrders: 0,
  };

  try {
    const [loadedProducts, partsRes, partCatsRes, enquiriesRes, chemicalsRes, ordersRes] = await Promise.all([
      getProducts(),
      supabaseAdmin.from('parts').select('id, name, part_number, category, price, in_stock, active').order('name'),
      supabaseAdmin.from('part_categories').select('id, name, slug').order('name'),
      supabaseAdmin.from('enquiries').select('*').order('created_at', { ascending: false }).limit(50),
      supabaseAdmin.from('chemicals').select('id', { count: 'exact', head: true }),
      supabaseAdmin.from('orders').select('*').order('created_at', { ascending: false }),
    ]);

    products = loadedProducts || [];
    if (partsRes.data) parts = partsRes.data;
    if (partCatsRes.data) partCategories = partCatsRes.data;
    if (enquiriesRes.data) enquiries = enquiriesRes.data;
    if (chemicalsRes.count !== null && chemicalsRes.count !== undefined) chemicalsCount = chemicalsRes.count;
    orders = !ordersRes.error && ordersRes.data ? ordersRes.data : [];

    stats.totalProducts = products.length;
    stats.activeProducts = products.filter(p => p.active !== false).length;
    stats.totalParts = parts.length;
    stats.activeParts = parts.filter(p => p.active !== false).length;
    stats.totalQuotes = enquiries.filter(e => e.type === 'quote' || e.type === 'product-quote').length;
    stats.newQuotes = enquiries.filter(e => (e.type === 'quote' || e.type === 'product-quote') && e.status === 'new').length;
    stats.totalLeads = enquiries.length;
    stats.newLeads = enquiries.filter(e => e.status === 'new').length;
    stats.totalChemicals = chemicalsCount;
    stats.totalOrders = orders.length;
    stats.newOrders = orders.filter(o => o.status === 'new').length;
  } catch (err) {
    console.error('Executive Dashboard data fetch error:', err);
  }

  return (
    <ExecutiveDashboardClient
      initialProducts={products}
      initialParts={parts}
      initialOrders={orders}
      recentEnquiries={enquiries}
      partCategories={partCategories}
      stats={stats}
    />
  );
}
