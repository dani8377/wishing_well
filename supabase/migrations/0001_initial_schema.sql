-- extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";

-- ─── fountains ──────────────────────────────────────────────────────────────
create table fountains (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  description text,
  is_active   boolean not null default true,
  geo_lock    jsonb,
  time_lock   jsonb,
  created_at  timestamptz not null default now()
);

create index idx_fountains_slug on fountains(slug);

-- ─── wishes ─────────────────────────────────────────────────────────────────
create table wishes (
  id            uuid primary key default gen_random_uuid(),
  fountain_id   uuid not null references fountains(id) on delete cascade,
  session_token text not null,
  body          text not null check (char_length(body) between 1 and 280),
  coin_count    integer not null default 1,
  is_fulfilled  boolean not null default false,
  fulfilled_at  timestamptz,
  fulfilled_by  text,
  is_hidden     boolean not null default false,
  created_at    timestamptz not null default now()
);

create index idx_wishes_fountain_created on wishes(fountain_id, created_at desc);
create index idx_wishes_fountain_coins   on wishes(fountain_id, coin_count desc, created_at desc);
create index idx_wishes_session          on wishes(session_token);
create index idx_wishes_body_trgm        on wishes using gin(body gin_trgm_ops);

-- ─── coins ──────────────────────────────────────────────────────────────────
create table coins (
  id             uuid primary key default gen_random_uuid(),
  wish_id        uuid not null references wishes(id) on delete restrict,
  fountain_id    uuid not null references fountains(id) on delete restrict,
  session_token  text not null,
  amount_cents   integer not null default 0,
  payment_id     text,
  payment_status text not null default 'mock'
                 check (payment_status in ('mock','pending','succeeded','refunded')),
  coin_metadata  jsonb,
  created_at     timestamptz not null default now()
);

create index idx_coins_wish     on coins(wish_id);
create index idx_coins_session  on coins(session_token);
create index idx_coins_payment  on coins(payment_id) where payment_id is not null;
create index idx_coins_fountain on coins(fountain_id, created_at desc);

-- trigger: keep wishes.coin_count in sync (first coin is counted at INSERT time via default=1)
create or replace function increment_wish_coin_count()
returns trigger language plpgsql as $$
begin
  update wishes set coin_count = coin_count + 1
  where id = new.wish_id;
  return new;
end;
$$;

-- only fire for coins added AFTER the wish already exists (support coins, not the first)
create trigger trg_support_coin_inserted
after insert on coins
for each row
when (new.coin_metadata->>'is_first' is distinct from 'true')
execute function increment_wish_coin_count();

-- ─── sessions ───────────────────────────────────────────────────────────────
create table sessions (
  token_hash    text primary key,
  fountain_id   uuid references fountains(id) on delete set null,
  first_seen_at timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  wish_count    integer not null default 0,
  coin_count    integer not null default 0
);

-- ─── comments (reserved for later) ─────────────────────────────────────────
create table comments (
  id            uuid primary key default gen_random_uuid(),
  wish_id       uuid not null references wishes(id) on delete cascade,
  session_token text not null,
  body          text not null check (char_length(body) between 1 and 500),
  is_hidden     boolean not null default false,
  created_at    timestamptz not null default now()
);

create index idx_comments_wish on comments(wish_id, created_at asc);

-- ─── fulfillments (reserved for later) ──────────────────────────────────────
create table fulfillments (
  id           uuid primary key default gen_random_uuid(),
  wish_id      uuid not null references wishes(id) on delete restrict,
  fulfilled_by text not null,
  note         text,
  evidence_url text,
  created_at   timestamptz not null default now()
);

create or replace function mark_wish_fulfilled()
returns trigger language plpgsql as $$
begin
  update wishes
  set is_fulfilled = true,
      fulfilled_at = new.created_at,
      fulfilled_by = new.fulfilled_by
  where id = new.wish_id;
  return new;
end;
$$;

create trigger trg_fulfillment_inserted
after insert on fulfillments
for each row execute function mark_wish_fulfilled();

-- ─── row-level security ──────────────────────────────────────────────────────
alter table fountains  enable row level security;
alter table wishes     enable row level security;
alter table coins      enable row level security;
alter table sessions   enable row level security;
alter table comments   enable row level security;
alter table fulfillments enable row level security;

create policy "fountains_read"  on fountains  for select using (true);
create policy "wishes_read"     on wishes     for select using (not is_hidden);
create policy "coins_read"      on coins      for select using (true);
-- sessions and other tables: service role only (API routes)

-- ─── realtime ────────────────────────────────────────────────────────────────
alter table wishes replica identity full;
alter table coins  replica identity full;

alter publication supabase_realtime add table wishes;
alter publication supabase_realtime add table coins;
