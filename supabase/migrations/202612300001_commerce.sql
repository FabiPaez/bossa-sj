-- Modelo comercial inicial. Revisar los permisos del entorno antes de aplicarlo.
create table public.profiles (
  id uuid primary key references auth.users(id),
  first_name text,
  last_name text,
  phone text,
  role text not null default 'CUSTOMER' check (role in ('ADMIN', 'CUSTOMER')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  parent_id uuid references public.categories(id),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (parent_id is distinct from id)
);
create index categories_parent_idx on public.categories(parent_id);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  slug text not null unique,
  description text not null default '',
  price numeric(14,2) not null check (price > 0),
  compare_at_price numeric(14,2) check (compare_at_price > 0),
  category_id uuid not null references public.categories(id),
  stock_quantity integer not null check (stock_quantity >= 0),
  is_featured boolean not null default false,
  status text not null default 'DRAFT' check (status in ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products(category_id);
create index products_status_created_idx on public.products(status, created_at desc);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id),
  storage_key text not null unique,
  public_url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create index product_images_product_idx on public.product_images(product_id);
create unique index product_images_primary_idx on public.product_images(product_id) where is_primary;

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  full_name text not null,
  phone text not null,
  street text not null,
  number text not null,
  apartment text,
  city text not null,
  province text not null,
  postal_code text not null,
  references_text text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index addresses_user_idx on public.addresses(user_id);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  user_id uuid references public.profiles(id),
  guest_name text not null,
  guest_email text not null,
  guest_phone text not null,
  shipping_address_snapshot jsonb not null,
  shipping_notes text,
  payment_method text not null check (payment_method in ('MERCADOPAGO_EXTERNAL', 'BANK_TRANSFER')),
  payment_status text not null default 'PENDING' check (payment_status in ('PENDING', 'PAID', 'REJECTED', 'NOT_APPLICABLE')),
  order_status text not null default 'PENDING' check (order_status in ('PENDING', 'CONFIRMED', 'PREPARING', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'CANCELLED')),
  subtotal numeric(14,2) not null check (subtotal >= 0),
  shipping_cost numeric(14,2) check (shipping_cost >= 0),
  total numeric(14,2) not null check (total >= 0),
  guest_access_token_hash text,
  idempotency_key uuid unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_user_idx on public.orders(user_id);
create index orders_created_idx on public.orders(created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  product_id uuid not null references public.products(id),
  product_name_snapshot text not null,
  sku_snapshot text not null,
  unit_price numeric(14,2) not null check (unit_price > 0),
  quantity integer not null check (quantity > 0),
  subtotal numeric(14,2) not null check (subtotal > 0)
);
create index order_items_order_idx on public.order_items(order_id);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  previous_status text,
  new_status text not null,
  changed_by uuid references public.profiles(id),
  notes text,
  created_at timestamptz not null default now()
);
create index order_status_history_order_idx on public.order_status_history(order_id);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id),
  order_id uuid references public.orders(id),
  movement_type text not null check (movement_type in ('ENTRY', 'RESERVATION', 'SALE', 'CANCELLATION', 'ADJUSTMENT')),
  quantity integer not null check (quantity <> 0),
  previous_stock integer not null check (previous_stock >= 0),
  resulting_stock integer not null check (resulting_stock >= 0),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index stock_movements_product_idx on public.stock_movements(product_id);

create table public.store_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
