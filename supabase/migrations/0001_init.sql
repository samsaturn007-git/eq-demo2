begin;

create extension if not exists pgcrypto;

-- Enums

do $$
begin
  if not exists (select 1 from pg_type where typname = 'membership_role') then
    create type public.membership_role as enum ('owner', 'admin', 'manager', 'support', 'finance');
  end if;
end
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'campaign_status') then
    create type public.campaign_status as enum ('draft', 'recruiting', 'live', 'completed', 'paused');
  end if;
end
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'match_status') then
    create type public.match_status as enum ('suggested', 'invited', 'accepted', 'declined', 'submitted', 'approved', 'posted');
  end if;
end
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'thread_channel') then
    create type public.thread_channel as enum ('whatsapp', 'instagram', 'email');
  end if;
end
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'thread_status') then
    create type public.thread_status as enum ('open', 'closed', 'needs_handoff');
  end if;
end
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'message_sender') then
    create type public.message_sender as enum ('customer', 'business', 'ai');
  end if;
end
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type public.order_status as enum ('placed', 'shipped', 'delivered', 'returned', 'cancelled');
  end if;
end
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'payout_status') then
    create type public.payout_status as enum ('pending', 'approved', 'paid', 'failed', 'held');
  end if;
end
$$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'automation_status') then
    create type public.automation_status as enum ('active', 'paused');
  end if;
end
$$;

-- Tables

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text,
  category text,
  currency text not null default 'INR',
  tone text,
  languages text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  full_name text,
  default_business_id uuid null references public.businesses (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid not null,
  role public.membership_role not null default 'owner',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, user_id)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  title text,
  price numeric,
  cogs numeric,
  inventory integer,
  tags text[] not null default '{}'::text[],
  images jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text,
  objective text,
  budget numeric,
  commission_rate numeric,
  status public.campaign_status not null default 'draft',
  start_at timestamptz,
  end_at timestamptz,
  brief text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.creators (
  id uuid primary key default gen_random_uuid(),
  handle text,
  platform text,
  followers integer,
  engagement_rate numeric,
  location text,
  languages text[] not null default '{}'::text[],
  fraud_risk_score numeric not null default 0,
  verified boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  creator_id uuid not null references public.creators (id),
  fit_score numeric,
  rationale text,
  predicted_roi numeric,
  status public.match_status not null default 'suggested',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (campaign_id, creator_id)
);

create table if not exists public.conversation_threads (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  channel public.thread_channel,
  customer_id text,
  status public.thread_status not null default 'open',
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  thread_id uuid not null references public.conversation_threads (id) on delete cascade,
  sender public.message_sender,
  text text,
  ai_confidence numeric,
  ai_prompt_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attribution_events (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  campaign_id uuid references public.campaigns (id),
  creator_id uuid references public.creators (id),
  customer_id text,
  event_type text,
  metadata jsonb not null default '{}'::jsonb,
  ts timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  external_order_id text,
  customer_id text,
  total numeric,
  status public.order_status not null default 'placed',
  attributed_creator_id uuid references public.creators (id),
  campaign_id uuid references public.campaigns (id),
  margin_estimate numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  creator_id uuid not null references public.creators (id),
  campaign_id uuid references public.campaigns (id),
  amount numeric,
  status public.payout_status not null default 'pending',
  razorpay_ref text,
  approved_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.automations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  name text,
  trigger jsonb not null default '{}'::jsonb,
  conditions jsonb not null default '{}'::jsonb,
  actions jsonb not null default '{}'::jsonb,
  status public.automation_status not null default 'paused',
  last_run_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_assets (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  type text,
  url text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_audit_logs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid,
  agent_type text,
  prompt_version text,
  input jsonb not null default '{}'::jsonb,
  output jsonb not null default '{}'::jsonb,
  confidence numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes

create index if not exists idx_memberships_user_business on public.memberships (user_id, business_id);
create index if not exists idx_products_business on public.products (business_id);
create index if not exists idx_campaigns_business on public.campaigns (business_id);
create index if not exists idx_matches_business on public.matches (business_id);
create index if not exists idx_threads_business on public.conversation_threads (business_id);
create index if not exists idx_messages_business on public.messages (business_id);
create index if not exists idx_attr_events_business on public.attribution_events (business_id);
create index if not exists idx_orders_business on public.orders (business_id);
create index if not exists idx_payouts_business on public.payouts (business_id);
create index if not exists idx_automations_business on public.automations (business_id);
create index if not exists idx_brand_assets_business on public.brand_assets (business_id);
create index if not exists idx_ai_audit_business on public.ai_audit_logs (business_id);

-- updated_at trigger function

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

drop trigger if exists set_businesses_updated_at on public.businesses;
create trigger set_businesses_updated_at before update on public.businesses for each row execute function public.set_updated_at();

drop trigger if exists set_memberships_updated_at on public.memberships;
create trigger set_memberships_updated_at before update on public.memberships for each row execute function public.set_updated_at();

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at before update on public.products for each row execute function public.set_updated_at();

drop trigger if exists set_campaigns_updated_at on public.campaigns;
create trigger set_campaigns_updated_at before update on public.campaigns for each row execute function public.set_updated_at();

drop trigger if exists set_creators_updated_at on public.creators;
create trigger set_creators_updated_at before update on public.creators for each row execute function public.set_updated_at();

drop trigger if exists set_matches_updated_at on public.matches;
create trigger set_matches_updated_at before update on public.matches for each row execute function public.set_updated_at();

drop trigger if exists set_conversation_threads_updated_at on public.conversation_threads;
create trigger set_conversation_threads_updated_at before update on public.conversation_threads for each row execute function public.set_updated_at();

drop trigger if exists set_messages_updated_at on public.messages;
create trigger set_messages_updated_at before update on public.messages for each row execute function public.set_updated_at();

drop trigger if exists set_attribution_events_updated_at on public.attribution_events;
create trigger set_attribution_events_updated_at before update on public.attribution_events for each row execute function public.set_updated_at();

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at before update on public.orders for each row execute function public.set_updated_at();

drop trigger if exists set_payouts_updated_at on public.payouts;
create trigger set_payouts_updated_at before update on public.payouts for each row execute function public.set_updated_at();

drop trigger if exists set_automations_updated_at on public.automations;
create trigger set_automations_updated_at before update on public.automations for each row execute function public.set_updated_at();

drop trigger if exists set_brand_assets_updated_at on public.brand_assets;
create trigger set_brand_assets_updated_at before update on public.brand_assets for each row execute function public.set_updated_at();

drop trigger if exists set_ai_audit_logs_updated_at on public.ai_audit_logs;
create trigger set_ai_audit_logs_updated_at before update on public.ai_audit_logs for each row execute function public.set_updated_at();

-- Helper functions for RLS

create or replace function public.has_business_membership(target_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.memberships m
    where m.business_id = target_business_id
      and m.user_id = auth.uid()
  );
$$;

create or replace function public.has_business_role(
  target_business_id uuid,
  allowed_roles public.membership_role[]
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.memberships m
    where m.business_id = target_business_id
      and m.user_id = auth.uid()
      and m.role = any(allowed_roles)
  );
$$;

-- RLS enablement

alter table public.businesses enable row level security;
alter table public.memberships enable row level security;
alter table public.products enable row level security;
alter table public.campaigns enable row level security;
alter table public.creators enable row level security;
alter table public.matches enable row level security;
alter table public.conversation_threads enable row level security;
alter table public.messages enable row level security;
alter table public.attribution_events enable row level security;
alter table public.orders enable row level security;
alter table public.payouts enable row level security;
alter table public.automations enable row level security;
alter table public.brand_assets enable row level security;
alter table public.ai_audit_logs enable row level security;
alter table public.profiles enable row level security;

-- memberships policies

drop policy if exists memberships_select_own on public.memberships;
create policy memberships_select_own
on public.memberships
for select
using (user_id = auth.uid());

drop policy if exists memberships_insert_owner_self on public.memberships;
create policy memberships_insert_owner_self
on public.memberships
for insert
to authenticated
with check (user_id = auth.uid() and role = 'owner');

drop policy if exists memberships_update_business_owner on public.memberships;
create policy memberships_update_business_owner
on public.memberships
for update
to authenticated
using (public.has_business_role(business_id, array['owner']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner']::public.membership_role[]));

drop policy if exists memberships_delete_business_owner on public.memberships;
create policy memberships_delete_business_owner
on public.memberships
for delete
to authenticated
using (public.has_business_role(business_id, array['owner']::public.membership_role[]));

-- businesses policies

drop policy if exists businesses_select_member on public.businesses;
create policy businesses_select_member
on public.businesses
for select
to authenticated
using (public.has_business_membership(id));

drop policy if exists businesses_insert_authenticated on public.businesses;
create policy businesses_insert_authenticated
on public.businesses
for insert
to authenticated
with check (auth.uid() is not null);

drop policy if exists businesses_update_owner on public.businesses;
create policy businesses_update_owner
on public.businesses
for update
to authenticated
using (public.has_business_role(id, array['owner']::public.membership_role[]))
with check (public.has_business_role(id, array['owner']::public.membership_role[]));

-- profiles policies

drop policy if exists profiles_select_self on public.profiles;
create policy profiles_select_self
on public.profiles
for select
to authenticated
using (user_id = auth.uid());

drop policy if exists profiles_insert_self on public.profiles;
create policy profiles_insert_self
on public.profiles
for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self
on public.profiles
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- creators policies

drop policy if exists creators_select_authenticated on public.creators;
create policy creators_select_authenticated
on public.creators
for select
to authenticated
using (true);

-- products policies

drop policy if exists products_select_member on public.products;
create policy products_select_member
on public.products
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists products_insert_member on public.products;
create policy products_insert_member
on public.products
for insert
to authenticated
with check (public.has_business_membership(business_id));

drop policy if exists products_update_manager_plus on public.products;
create policy products_update_manager_plus
on public.products
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

drop policy if exists products_delete_manager_plus on public.products;
create policy products_delete_manager_plus
on public.products
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

-- campaigns policies

drop policy if exists campaigns_select_member on public.campaigns;
create policy campaigns_select_member
on public.campaigns
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists campaigns_insert_member on public.campaigns;
create policy campaigns_insert_member
on public.campaigns
for insert
to authenticated
with check (public.has_business_membership(business_id));

drop policy if exists campaigns_update_manager_plus on public.campaigns;
create policy campaigns_update_manager_plus
on public.campaigns
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

drop policy if exists campaigns_delete_manager_plus on public.campaigns;
create policy campaigns_delete_manager_plus
on public.campaigns
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

-- matches policies

drop policy if exists matches_select_member on public.matches;
create policy matches_select_member
on public.matches
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists matches_insert_member on public.matches;
create policy matches_insert_member
on public.matches
for insert
to authenticated
with check (public.has_business_membership(business_id));

drop policy if exists matches_update_manager_plus on public.matches;
create policy matches_update_manager_plus
on public.matches
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

drop policy if exists matches_delete_manager_plus on public.matches;
create policy matches_delete_manager_plus
on public.matches
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

-- conversation_threads policies

drop policy if exists threads_select_member on public.conversation_threads;
create policy threads_select_member
on public.conversation_threads
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists threads_insert_member on public.conversation_threads;
create policy threads_insert_member
on public.conversation_threads
for insert
to authenticated
with check (public.has_business_membership(business_id));

drop policy if exists threads_update_manager_plus on public.conversation_threads;
create policy threads_update_manager_plus
on public.conversation_threads
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

drop policy if exists threads_delete_manager_plus on public.conversation_threads;
create policy threads_delete_manager_plus
on public.conversation_threads
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

-- messages policies

drop policy if exists messages_select_member on public.messages;
create policy messages_select_member
on public.messages
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists messages_insert_with_support on public.messages;
create policy messages_insert_with_support
on public.messages
for insert
to authenticated
with check (
  public.has_business_role(
    business_id,
    array['owner','admin','manager','support','finance']::public.membership_role[]
  )
);

drop policy if exists messages_update_manager_plus on public.messages;
create policy messages_update_manager_plus
on public.messages
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

drop policy if exists messages_delete_manager_plus on public.messages;
create policy messages_delete_manager_plus
on public.messages
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

-- attribution_events policies

drop policy if exists attribution_events_select_member on public.attribution_events;
create policy attribution_events_select_member
on public.attribution_events
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists attribution_events_insert_member on public.attribution_events;
create policy attribution_events_insert_member
on public.attribution_events
for insert
to authenticated
with check (public.has_business_membership(business_id));

drop policy if exists attribution_events_update_manager_plus on public.attribution_events;
create policy attribution_events_update_manager_plus
on public.attribution_events
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

drop policy if exists attribution_events_delete_manager_plus on public.attribution_events;
create policy attribution_events_delete_manager_plus
on public.attribution_events
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

-- orders policies

drop policy if exists orders_select_member on public.orders;
create policy orders_select_member
on public.orders
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists orders_insert_member on public.orders;
create policy orders_insert_member
on public.orders
for insert
to authenticated
with check (public.has_business_membership(business_id));

drop policy if exists orders_update_manager_plus on public.orders;
create policy orders_update_manager_plus
on public.orders
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

drop policy if exists orders_delete_manager_plus on public.orders;
create policy orders_delete_manager_plus
on public.orders
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

-- payouts policies

drop policy if exists payouts_select_member on public.payouts;
create policy payouts_select_member
on public.payouts
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists payouts_insert_member on public.payouts;
create policy payouts_insert_member
on public.payouts
for insert
to authenticated
with check (public.has_business_membership(business_id));

drop policy if exists payouts_update_finance_plus on public.payouts;
create policy payouts_update_finance_plus
on public.payouts
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','finance']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','finance']::public.membership_role[]));

drop policy if exists payouts_delete_manager_plus on public.payouts;
create policy payouts_delete_manager_plus
on public.payouts
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

-- automations policies

drop policy if exists automations_select_member on public.automations;
create policy automations_select_member
on public.automations
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists automations_insert_member on public.automations;
create policy automations_insert_member
on public.automations
for insert
to authenticated
with check (public.has_business_membership(business_id));

drop policy if exists automations_update_manager_plus on public.automations;
create policy automations_update_manager_plus
on public.automations
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

drop policy if exists automations_delete_manager_plus on public.automations;
create policy automations_delete_manager_plus
on public.automations
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

-- brand_assets policies

drop policy if exists brand_assets_select_member on public.brand_assets;
create policy brand_assets_select_member
on public.brand_assets
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists brand_assets_insert_member on public.brand_assets;
create policy brand_assets_insert_member
on public.brand_assets
for insert
to authenticated
with check (public.has_business_membership(business_id));

drop policy if exists brand_assets_update_manager_plus on public.brand_assets;
create policy brand_assets_update_manager_plus
on public.brand_assets
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

drop policy if exists brand_assets_delete_manager_plus on public.brand_assets;
create policy brand_assets_delete_manager_plus
on public.brand_assets
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

-- ai_audit_logs policies

drop policy if exists ai_audit_logs_select_member on public.ai_audit_logs;
create policy ai_audit_logs_select_member
on public.ai_audit_logs
for select
to authenticated
using (public.has_business_membership(business_id));

drop policy if exists ai_audit_logs_insert_member on public.ai_audit_logs;
create policy ai_audit_logs_insert_member
on public.ai_audit_logs
for insert
to authenticated
with check (public.has_business_membership(business_id));

drop policy if exists ai_audit_logs_update_manager_plus on public.ai_audit_logs;
create policy ai_audit_logs_update_manager_plus
on public.ai_audit_logs
for update
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]))
with check (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

drop policy if exists ai_audit_logs_delete_manager_plus on public.ai_audit_logs;
create policy ai_audit_logs_delete_manager_plus
on public.ai_audit_logs
for delete
to authenticated
using (public.has_business_role(business_id, array['owner','admin','manager']::public.membership_role[]));

commit;
