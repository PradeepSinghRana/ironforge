-- ========== 1. Tables ==========
create table public.products (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  name             text not null,
  description      text not null default '',
  price            integer not null check (price >= 0),          -- paise (₹1 = 100)
  compare_at_price integer check (compare_at_price >= 0),
  category         text not null check (category in ('supplements','equipment','apparel','accessories')),
  image_url        text,
  stock            integer not null default 0 check (stock >= 0),
  rating           numeric(2,1) not null default 4.5 check (rating between 0 and 5),
  featured         boolean not null default false,
  created_at       timestamptz not null default now()
);

create table public.orders (
  id            uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email         text not null,
  phone         text not null,
  address       text not null,
  city          text not null,
  postal_code   text not null,
  total         integer not null default 0 check (total >= 0),
  status        text not null default 'pending'
                check (status in ('pending','processing','shipped','delivered','cancelled')),
  created_at    timestamptz not null default now()
);

create table public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders(id) on delete cascade,
  product_id   uuid references public.products(id) on delete set null,
  product_name text not null,
  category     text not null,
  quantity     integer not null check (quantity > 0),
  unit_price   integer not null check (unit_price >= 0)
);

create index on public.products (category);
create index on public.orders (created_at desc);
create index on public.order_items (order_id);

-- ========== 2. Security ==========
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

grant select on public.products to anon, authenticated;
grant all on public.products, public.orders, public.order_items to service_role;

create policy "Anyone can view products"
  on public.products for select to anon, authenticated using (true);
-- orders / order_items have no policies: only the server (secret key) can access them.

-- ========== 3. Transactional checkout ==========
create or replace function public.place_order(p_customer jsonb, p_items jsonb)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_item     jsonb;
  v_qty      int;
  v_product  public.products%rowtype;
  v_total    int := 0;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty';
  end if;

  insert into public.orders (customer_name, email, phone, address, city, postal_code)
  values (p_customer->>'name', p_customer->>'email', p_customer->>'phone',
          p_customer->>'address', p_customer->>'city', p_customer->>'postal_code')
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::int;

    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
    for update;

    if not found then
      raise exception 'A product in your cart no longer exists';
    end if;
    if v_qty is null or v_qty < 1 then
      raise exception 'Invalid quantity for %', v_product.name;
    end if;
    if v_product.stock = 0 then
      raise exception 'Sorry, % is sold out', v_product.name;
    end if;
    if v_product.stock < v_qty then
      raise exception 'Only % left of %', v_product.stock, v_product.name;
    end if;

    update public.products set stock = stock - v_qty where id = v_product.id;

    insert into public.order_items (order_id, product_id, product_name, category, quantity, unit_price)
    values (v_order_id, v_product.id, v_product.name, v_product.category, v_qty, v_product.price);

    v_total := v_total + v_qty * v_product.price;
  end loop;

  update public.orders set total = v_total where id = v_order_id;
  return v_order_id;
end;
$$;

revoke execute on function public.place_order(jsonb, jsonb) from public, anon, authenticated;
grant  execute on function public.place_order(jsonb, jsonb) to service_role;

-- ========== 4. Seed products ==========
insert into public.products (slug, name, description, price, compare_at_price, category, stock, rating, featured) values
('whey-isolate-chocolate-2kg', 'Whey Isolate Protein · Chocolate 2 kg', '27 g of fast-absorbing protein per scoop with under 1 g of sugar. Mixes smooth in water or milk.', 549900, 629900, 'supplements', 40, 4.8, true),
('creatine-monohydrate-300g', 'Creatine Monohydrate 300 g', 'Pure micronised creatine monohydrate. 3 g a day for more strength and better recovery.', 129900, null, 'supplements', 85, 4.9, true),
('pre-workout-ignite', 'Ignite Pre-Workout · Fruit Punch', 'Caffeine, citrulline and beta-alanine for focused, high-energy sessions. 30 servings.', 219900, null, 'supplements', 25, 4.6, false),
('bcaa-recovery', 'BCAA Recovery 2:1:1 · Watermelon', 'Branched-chain amino acids with electrolytes to sip during long sessions.', 179900, 199900, 'supplements', 6, 4.4, false),
('adjustable-dumbbells-24kg', 'Adjustable Dumbbells 24 kg (Pair)', 'Dial from 2.5 kg to 24 kg in seconds. Replaces a full rack of dumbbells.', 1899900, 2199900, 'equipment', 8, 4.7, true),
('olympic-barbell-20kg', 'Olympic Barbell 20 kg', '2.2 m bar with medium knurl and smooth bronze bushings for squats, presses and pulls.', 1449900, null, 'equipment', 12, 4.8, true),
('kettlebell-16kg', 'Cast Iron Kettlebell 16 kg', 'Single-piece cast iron with a wide, powder-coated handle for swings and snatches.', 349900, null, 'equipment', 30, 4.7, false),
('resistance-band-set', 'Resistance Band Set (5 Levels)', 'Five loop bands from light to heavy for warm-ups, mobility and assisted pull-ups.', 149900, null, 'equipment', 60, 4.5, true),
('performance-training-tee', 'Performance Training Tee', 'Lightweight, quick-dry fabric with a tapered athletic fit and flatlock seams.', 119900, null, 'apparel', 120, 4.5, false),
('flex-training-shorts', 'Flex Training Shorts 7"', 'Four-way stretch shorts with a zip pocket and a liner built for squats.', 149900, 179900, 'apparel', 75, 4.6, true),
('seamless-gym-hoodie', 'Seamless Gym Hoodie', 'Brushed-back fleece hoodie with a relaxed fit for warm-ups and rest days.', 299900, null, 'apparel', 0, 4.7, false),
('leather-lifting-belt', 'Leather Lifting Belt 10 mm', 'Single-prong 10 mm leather belt for heavy squats and deadlifts.', 329900, null, 'accessories', 18, 4.8, true),
('steel-shaker-bottle', 'Steel Shaker Bottle 750 ml', 'Double-wall insulated steel shaker with a leak-proof lid and mixing ball.', 89900, null, 'accessories', 9, 4.4, true),
('lifting-straps', 'Padded Lifting Straps (Pair)', 'Cotton straps with neoprene padding to hold heavy pulls when your grip fades.', 69900, null, 'accessories', 50, 4.6, false);

-- ========== 5. (Optional) demo orders so the dashboard has data ==========
do $$
declare
  v_order_id uuid;
  v_product  public.products%rowtype;
  v_qty      int;
  v_total    int;
begin
  for i in 1..150 loop
    insert into public.orders (customer_name, email, phone, address, city, postal_code, status, created_at)
    values ('Demo Customer ' || i, 'demo' || i || '@example.com', '9000000000', '1 Demo Street',
            'Demo City', '000000',
            (array['delivered','delivered','delivered','shipped','processing','pending','cancelled'])[1 + floor(random() * 7)::int],
            now() - random() * interval '45 days')
    returning id into v_order_id;

    v_total := 0;
    for j in 1..(1 + floor(random() * 3)::int) loop
      select * into v_product from public.products order by random() limit 1;
      v_qty := 1 + floor(random() * 2)::int;
      insert into public.order_items (order_id, product_id, product_name, category, quantity, unit_price)
      values (v_order_id, v_product.id, v_product.name, v_product.category, v_qty, v_product.price);
      v_total := v_total + v_qty * v_product.price;
    end loop;

    update public.orders set total = v_total where id = v_order_id;
  end loop;
end $$;
