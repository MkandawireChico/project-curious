-- Project Curious response storage. Safe to run in the existing classic-computers-dev project.
create extension if not exists pgcrypto;

create table if not exists public.curious_responses (
  id uuid primary key default gen_random_uuid(),
  respondent_name text not null check (char_length(trim(respondent_name)) between 1 and 80),
  answers jsonb not null check (jsonb_typeof(answers) = 'object'),
  consent_given boolean not null default false check (consent_given = true),
  created_at timestamptz not null default now()
);

alter table public.curious_responses enable row level security;

grant insert on public.curious_responses to anon, authenticated;
grant select on public.curious_responses to authenticated;

create policy "Anyone can submit a consented response"
on public.curious_responses
for insert
to anon, authenticated
with check (consent_given = true);

create policy "Only project owner can read responses"
on public.curious_responses
for select
to authenticated
using ((auth.jwt() ->> 'email') = 'chicomkandawire0@gmail.com');

create index if not exists curious_responses_created_at_idx
on public.curious_responses (created_at desc);
