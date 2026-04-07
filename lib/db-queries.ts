import { supabase, isSupabaseEnabled } from './supabase'

export interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  image_url: string | null
  category: string | null
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  customer_name: string
  customer_email: string
  customer_phone: string | null
  shipping_address: string
  total: number
  status: string
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  quantity: number
  price: number
  created_at: string
}

const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Classic Canvas Tote',
    description: 'A spacious canvas tote perfect for daily essentials and market runs.',
    price: 29.99,
    stock: 45,
    image_url: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80',
    category: 'Canvas',
    created_at: '2025-01-01T10:00:00.000Z',
    updated_at: '2025-01-01T10:00:00.000Z',
  },
  {
    id: 'prod-2',
    name: 'Leather Weekender',
    description: 'Premium leather tote built to carry everything you need for a weekend away.',
    price: 89.99,
    stock: 18,
    image_url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
    category: 'Leather',
    created_at: '2025-02-10T10:00:00.000Z',
    updated_at: '2025-02-10T10:00:00.000Z',
  },
  {
    id: 'prod-3',
    name: 'Minimalist Tote',
    description: 'Simple and elegant tote designed for modern, everyday use.',
    price: 39.99,
    stock: 32,
    image_url: 'https://images.unsplash.com/photo-1520975920689-fd73280214b7?auto=format&fit=crop&w=800&q=80',
    category: 'Minimalist',
    created_at: '2025-03-15T10:00:00.000Z',
    updated_at: '2025-03-15T10:00:00.000Z',
  },
  {
    id: 'prod-4',
    name: 'Eco-Friendly Shopper',
    description: 'Reusable shopper tote made from sustainable materials.',
    price: 24.99,
    stock: 60,
    image_url: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=800&q=80',
    category: 'Eco',
    created_at: '2025-04-20T10:00:00.000Z',
    updated_at: '2025-04-20T10:00:00.000Z',
  },
]

const FALLBACK_ORDER: Order = {
  id: 'offline-order',
  customer_name: 'Jane Doe',
  customer_email: 'jane.doe@example.com',
  customer_phone: '+1 (555) 010-1010',
  shipping_address: '123 Main St, City, Country',
  total: 159.97,
  status: 'pending',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

const FALLBACK_ORDER_ITEMS: (OrderItem & { products: Product })[] = [
  {
    id: 'offline-item-1',
    order_id: FALLBACK_ORDER.id,
    product_id: FALLBACK_PRODUCTS[0].id,
    quantity: 1,
    price: FALLBACK_PRODUCTS[0].price,
    created_at: new Date().toISOString(),
    products: FALLBACK_PRODUCTS[0],
  },
  {
    id: 'offline-item-2',
    order_id: FALLBACK_ORDER.id,
    product_id: FALLBACK_PRODUCTS[2].id,
    quantity: 2,
    price: FALLBACK_PRODUCTS[2].price,
    created_at: new Date().toISOString(),
    products: FALLBACK_PRODUCTS[2],
  },
]

function filterFallbackProducts(filters?: {
  category?: string
  search?: string
  limit?: number
  offset?: number
}) {
  let products = [...FALLBACK_PRODUCTS]

  if (filters?.category) {
    products = products.filter((product) => product.category === filters.category)
  }

  if (filters?.search) {
    const search = filters.search.toLowerCase()
    products = products.filter(
      (product) =>
        product.name.toLowerCase().includes(search) ||
        product.description.toLowerCase().includes(search),
    )
  }

  products = products.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  if (filters?.offset !== undefined || filters?.limit !== undefined) {
    const offset = filters?.offset ?? 0
    const limit = filters?.limit ?? products.length
    products = products.slice(offset, offset + limit)
  }

  return products
}

// Product queries
export async function getProducts(filters?: {
  category?: string
  search?: string
  limit?: number
  offset?: number
}) {
  if (!isSupabaseEnabled || !supabase) {
    return filterFallbackProducts(filters)
  }

  let query = supabase.from('products').select('*')

  if (filters?.category) {
    query = query.eq('category', filters.category)
  }

  if (filters?.search) {
    query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
  }

  if (filters?.limit) {
    query = query.limit(filters.limit)
  }

  if (filters?.offset) {
    query = query.range(filters.offset, (filters.offset + (filters.limit || 10)) - 1)
  }

  const { data, error } = await query.order('created_at', { ascending: false })

  if (error) throw error
  return data as Product[]
}

export async function getProductById(id: string) {
  if (!isSupabaseEnabled || !supabase) {
    return FALLBACK_PRODUCTS.find((product) => product.id === id) ?? FALLBACK_PRODUCTS[0]
  }

  const { data, error } = await supabase.from('products').select('*').eq('id', id).single()

  if (error) throw error
  return data as Product
}

export async function getProductCategories() {
  if (!isSupabaseEnabled || !supabase) {
    return Array.from(new Set(FALLBACK_PRODUCTS.map((product) => product.category).filter(Boolean))) as string[]
  }

  const { data, error } = await supabase
    .from('products')
    .select('category')
    .not('category', 'is', null)
    .order('category')

  if (error) throw error
  return [...new Set((data as any[]).map((d) => d.category))].filter(Boolean)
}

// Order queries
export async function createOrder(order: Omit<Order, 'id' | 'created_at' | 'updated_at'>) {
  if (!isSupabaseEnabled || !supabase) {
    return {
      ...FALLBACK_ORDER,
      ...order,
      id: FALLBACK_ORDER.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  }

  const { data, error } = await supabase
    .from('orders')
    .insert([{ ...order, status: 'pending' }])
    .select()
    .single()

  if (error) throw error
  return data as Order
}

export async function getOrderById(id: string) {
  if (!isSupabaseEnabled || !supabase) {
    return FALLBACK_ORDER
  }

  const { data, error } = await supabase.from('orders').select('*').eq('id', id).single()

  if (error) throw error
  return data as Order
}

export async function getOrders(limit = 50, offset = 0) {
  if (!isSupabaseEnabled || !supabase) {
    return [FALLBACK_ORDER]
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw error
  return data as Order[]
}

export async function updateOrderStatus(orderId: string, status: string) {
  if (!isSupabaseEnabled || !supabase) {
    return {
      ...FALLBACK_ORDER,
      status,
      updated_at: new Date().toISOString(),
    }
  }

  const { data, error } = await supabase
    .from('orders')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', orderId)
    .select()
    .single()

  if (error) throw error
  return data as Order
}

// Order items queries
export async function createOrderItems(items: Omit<OrderItem, 'id' | 'created_at'>[]) {
  if (!isSupabaseEnabled || !supabase) {
    return items.map((item, index) => ({
      ...item,
      id: `offline-item-${index + 1}`,
      created_at: new Date().toISOString(),
    }))
  }

  const { data, error } = await supabase.from('order_items').insert(items).select()

  if (error) throw error
  return data as OrderItem[]
}

export async function getOrderItems(orderId: string) {
  if (!isSupabaseEnabled || !supabase) {
    return FALLBACK_ORDER_ITEMS
  }

  const { data, error } = await supabase
    .from('order_items')
    .select('*, products(*)')
    .eq('order_id', orderId)

  if (error) throw error
  return data as (OrderItem & { products: Product })[]
}

// Stock management
export async function decrementProductStock(productId: string, quantity: number) {
  if (!isSupabaseEnabled || !supabase) {
    const product = FALLBACK_PRODUCTS.find((item) => item.id === productId) ?? FALLBACK_PRODUCTS[0]
    return {
      ...product,
      stock: Math.max(0, product.stock - quantity),
    }
  }

  const { data: product, error: fetchError } = await supabase
    .from('products')
    .select('stock')
    .eq('id', productId)
    .single()

  if (fetchError) throw fetchError

  if ((product as any).stock < quantity) {
    throw new Error('Insufficient stock')
  }

  const { data, error } = await supabase
    .from('products')
    .update({ stock: (product as any).stock - quantity })
    .eq('id', productId)
    .select()
    .single()

  if (error) throw error
  return data as Product
}
