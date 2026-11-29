-- 輪郭: 初期スキーマ。全テーブルでRLS有効。anonロールには権限を与えない。
-- 注意: 匿名サインインのユーザーは authenticated ロールで、auth.uid() を持つ。

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  consented_at timestamptz,
  consent_version text,
  created_at timestamptz not null default now()
);
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scene text not null default 'その他',
  created_at timestamptz not null default now()
);
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
create table public.observations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  message_id uuid references public.messages(id) on delete cascade,
  scene text not null,
  quote text not null,
  concern text not null,
  judgment text not null,
  created_at timestamptz not null default now()
);
create table public.traits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  headline text not null,
  description text not null,
  scene_difference text,
  status text not null default 'active' check (status in ('active','confirmed','rejected')),
  user_restatement text,
  updated_at timestamptz not null default now()
);
create table public.trait_evidence (
  trait_id uuid not null references public.traits(id) on delete cascade,
  observation_id uuid not null references public.observations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (trait_id, observation_id)
);
-- 1日の送信数カウント（サーバー側の上限用）
create table public.daily_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  sent int not null default 0,
  primary key (user_id, day)
);

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.observations enable row level security;
alter table public.traits enable row level security;
alter table public.trait_evidence enable row level security;
alter table public.daily_usage enable row level security;

revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from authenticated;

-- 本人の行のみ。
grant select, insert, update, delete on public.profiles, public.conversations, public.messages to authenticated;
create policy own_profiles on public.profiles for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy own_conversations on public.conversations for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_messages on public.messages for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- observations / traits / trait_evidence の生成はEdge Function（service_role）のみ。
-- 利用者は読み取りと、traits への反応（status, user_restatement）の更新だけ。
grant select on public.observations, public.trait_evidence, public.daily_usage to authenticated;
grant select on public.traits to authenticated;
grant update (status, user_restatement) on public.traits to authenticated;
create policy own_observations_r on public.observations for select to authenticated using (user_id = (select auth.uid()));
create policy own_trait_evidence_r on public.trait_evidence for select to authenticated using (user_id = (select auth.uid()));
create policy own_usage_r on public.daily_usage for select to authenticated using (user_id = (select auth.uid()));
create policy own_traits_r on public.traits for select to authenticated using (user_id = (select auth.uid()));
create policy own_traits_u on public.traits for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant all on all tables in schema public to service_role;
