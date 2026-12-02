import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const [ordersRes, enquiriesRes, quotesRes, leadsRes, lowStockRes] = await Promise.all([
      supabaseAdmin
        .from('orders')
        .select('id, order_number, customer_name, total, created_at, status', { count: 'exact' })
        .eq('status', 'new')
        .order('created_at', { ascending: false })
        .limit(5),

      supabaseAdmin
        .from('enquiries')
        .select('id, reference, name, first_name, last_name, company, subject, metadata, created_at, status, type', { count: 'exact' })
        .eq('status', 'new')
        .order('created_at', { ascending: false })
        .limit(10),

      supabaseAdmin
        .from('enquiries')
        .select('id, reference, name, first_name, last_name, company, subject, metadata, created_at, status, type', { count: 'exact' })
        .in('type', ['quote', 'product-quote'])
        .eq('status', 'new')
        .order('created_at', { ascending: false })
        .limit(5),

      supabaseAdmin
        .from('enquiries')
        .select('id, reference, name, first_name, last_name, company, subject, metadata, created_at, status, type', { count: 'exact' })
        .not('type', 'in', '("quote","product-quote")')
        .eq('status', 'new')
        .order('created_at', { ascending: false })
        .limit(5),

      supabaseAdmin
        .from('parts')
        .select('id, name, part_number, in_stock', { count: 'exact' })
        .eq('active', true)
        .eq('in_stock', false)
        .limit(5),
    ]);

    const newOrders = ordersRes.error ? [] : (ordersRes.data || []);
    const newEnquiries = (enquiriesRes.data || []).map((e: any) => ({
      ...e,
      name: e.name || [e.first_name, e.last_name].filter((p: string) => p && p !== '-').join(' ') || 'Website Enquiry',
    }));
    const newQuotes = quotesRes.data || [];
    const newLeads = leadsRes.data || [];
    const lowStockParts = lowStockRes.error ? [] : (lowStockRes.data || []).map((p: any) => ({
      ...p,
      sku: p.part_number,
      stock_quantity: p.in_stock ? 1 : 0,
    }));

    const newOrdersCount = ordersRes.error ? 0 : (ordersRes.count ?? newOrders.length);
    const newEnquiriesCount = enquiriesRes.count ?? newEnquiries.length;
    const newQuotesCount = quotesRes.count ?? newQuotes.length;
    const newLeadsCount = leadsRes.count ?? newLeads.length;
    const lowStockCount = lowStockRes.error ? 0 : (lowStockRes.count ?? lowStockParts.length);

    const totalCount = newOrdersCount + newEnquiriesCount + lowStockCount;

    return NextResponse.json(
      {
        totalCount,
        newOrdersCount,
        newEnquiriesCount,
        newQuotesCount,
        newLeadsCount,
        lowStockCount,
        newOrders,
        newEnquiries,
        newQuotes,
        newLeads,
        lowStockParts,
      },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  } catch (err: any) {
    console.error('Error fetching notifications:', err);
    return NextResponse.json({
      totalCount: 0,
      newOrdersCount: 0,
      newEnquiriesCount: 0,
      newQuotesCount: 0,
      newLeadsCount: 0,
      lowStockCount: 0,
      newOrders: [],
      newEnquiries: [],
      newQuotes: [],
      newLeads: [],
      lowStockParts: [],
    });
  }
}
