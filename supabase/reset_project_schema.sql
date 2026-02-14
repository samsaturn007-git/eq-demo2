-- WARNING: destructive reset for this project's public-schema objects.
-- Run in Supabase SQL Editor (or psql as postgres) against the linked project.

begin;

-- Drop helper functions first.
drop function if exists public.has_business_role(uuid, public.membership_role[]) cascade;
drop function if exists public.has_business_membership(uuid) cascade;
drop function if exists public.set_updated_at() cascade;

-- Drop tables (cascade handles policies, triggers, indexes, foreign keys).
drop table if exists public.ai_audit_logs cascade;
drop table if exists public.brand_assets cascade;
drop table if exists public.automations cascade;
drop table if exists public.payouts cascade;
drop table if exists public.orders cascade;
drop table if exists public.attribution_events cascade;
drop table if exists public.messages cascade;
drop table if exists public.conversation_threads cascade;
drop table if exists public.matches cascade;
drop table if exists public.creators cascade;
drop table if exists public.campaigns cascade;
drop table if exists public.products cascade;
drop table if exists public.memberships cascade;
drop table if exists public.profiles cascade;
drop table if exists public.businesses cascade;

-- Drop enum types used by this project.
drop type if exists public.automation_status cascade;
drop type if exists public.payout_status cascade;
drop type if exists public.order_status cascade;
drop type if exists public.message_sender cascade;
drop type if exists public.thread_status cascade;
drop type if exists public.thread_channel cascade;
drop type if exists public.match_status cascade;
drop type if exists public.campaign_status cascade;
drop type if exists public.membership_role cascade;

commit;

-- Ensure the migration can run again if this version was already marked applied.
delete from supabase_migrations.schema_migrations
where version = '0001';

-- Ask PostgREST to refresh its schema cache.
select pg_notify('pgrst', 'reload schema');
