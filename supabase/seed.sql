-- Optional seed data for local development.
-- This file intentionally does not reference auth.users directly.

insert into public.businesses (
  id,
  name,
  city,
  category,
  currency,
  tone,
  languages
)
values (
  '11111111-1111-1111-1111-111111111111',
  'Acme Retail Co',
  'Mumbai',
  'Retail',
  'INR',
  'Friendly and practical',
  array['en', 'hi']::text[]
)
on conflict (id) do nothing;

insert into public.profiles (
  id,
  user_id,
  full_name,
  default_business_id
)
values (
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  'Demo Owner',
  '11111111-1111-1111-1111-111111111111'
)
on conflict (user_id) do nothing;

insert into public.memberships (
  id,
  business_id,
  user_id,
  role
)
values (
  '44444444-4444-4444-4444-444444444444',
  '11111111-1111-1111-1111-111111111111',
  '33333333-3333-3333-3333-333333333333',
  'owner'
)
on conflict (business_id, user_id) do nothing;

insert into public.creators (
  id,
  handle,
  platform,
  followers,
  engagement_rate,
  location,
  languages,
  fraud_risk_score,
  verified,
  metadata
)
values (
  '55555555-5555-5555-5555-555555555555',
  '@fitwithriya',
  'instagram',
  120000,
  0.041,
  'Mumbai',
  array['en', 'hi']::text[],
  0.08,
  true,
  '{"niche":"fitness"}'::jsonb
)
on conflict (id) do nothing;

insert into public.campaigns (
  id,
  business_id,
  name,
  objective,
  budget,
  commission_rate,
  status,
  brief
)
values (
  '66666666-6666-6666-6666-666666666666',
  '11111111-1111-1111-1111-111111111111',
  'Summer Fitness Push',
  'Drive high-intent leads for 8-week challenge',
  50000,
  0.15,
  'recruiting',
  'Short-form creator campaign targeting tier-1 and tier-2 metros.'
)
on conflict (id) do nothing;

insert into public.matches (
  id,
  business_id,
  campaign_id,
  creator_id,
  fit_score,
  rationale,
  predicted_roi,
  status
)
values (
  '77777777-7777-7777-7777-777777777777',
  '11111111-1111-1111-1111-111111111111',
  '66666666-6666-6666-6666-666666666666',
  '55555555-5555-5555-5555-555555555555',
  0.89,
  'Audience overlap and high conversion content style',
  3.2,
  'suggested'
)
on conflict (campaign_id, creator_id) do nothing;
