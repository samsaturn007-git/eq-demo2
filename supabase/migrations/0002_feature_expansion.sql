begin;

create table if not exists public.business_goals (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  goal_type text not null default 'monthly_revenue',
  target_value numeric not null,
  period_start date not null,
  period_end date not null,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.strategy_plans (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid,
  prompt text not null,
  confidence numeric,
  plan jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.canned_responses (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  title text not null,
  body text not null,
  category text,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  user_id uuid,
  name text not null,
  email text not null,
  role text not null default 'member',
  status text not null default 'invited',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint team_members_role_check check (role in ('owner', 'admin', 'member')),
  constraint team_members_status_check check (status in ('active', 'invited'))
);

create table if not exists public.automation_runs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  automation_id uuid not null references public.automations (id) on delete cascade,
  trigger_event text not null,
  conditions_met boolean not null default false,
  action_taken text not null,
  status text not null default 'success',
  response_time_ms integer,
  executed_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint automation_runs_status_check check (status in ('success', 'failed', 'skipped'))
);

create table if not exists public.workspace_settings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references public.businesses (id) on delete cascade,
  settings jsonb not null default '{
    "aiInboxAssist": true,
    "payoutDoubleApproval": false,
    "strategyAi": true,
    "automationSuggestions": true,
    "emailNotifications": true,
    "slackNotifications": false,
    "digestEmails": true
  }'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_business_goals_business on public.business_goals (business_id);
create index if not exists idx_strategy_plans_business on public.strategy_plans (business_id);
create index if not exists idx_canned_responses_business on public.canned_responses (business_id);
create index if not exists idx_team_members_business on public.team_members (business_id);
create index if not exists idx_automation_runs_business on public.automation_runs (business_id);
create index if not exists idx_automation_runs_automation on public.automation_runs (automation_id);


drop trigger if exists set_business_goals_updated_at on public.business_goals;
create trigger set_business_goals_updated_at before update on public.business_goals for each row execute function public.set_updated_at();

drop trigger if exists set_strategy_plans_updated_at on public.strategy_plans;
create trigger set_strategy_plans_updated_at before update on public.strategy_plans for each row execute function public.set_updated_at();

drop trigger if exists set_canned_responses_updated_at on public.canned_responses;
create trigger set_canned_responses_updated_at before update on public.canned_responses for each row execute function public.set_updated_at();

drop trigger if exists set_team_members_updated_at on public.team_members;
create trigger set_team_members_updated_at before update on public.team_members for each row execute function public.set_updated_at();

drop trigger if exists set_automation_runs_updated_at on public.automation_runs;
create trigger set_automation_runs_updated_at before update on public.automation_runs for each row execute function public.set_updated_at();

drop trigger if exists set_workspace_settings_updated_at on public.workspace_settings;
create trigger set_workspace_settings_updated_at before update on public.workspace_settings for each row execute function public.set_updated_at();

commit;
