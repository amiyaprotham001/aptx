create table public.provider_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  provider_id text not null check (provider_id = 'openai'),
  display_name text not null default 'OpenAI',
  encrypted_secret text not null,
  encryption_nonce text not null,
  encryption_tag text not null,
  key_version smallint not null check (key_version > 0),
  enabled boolean not null default true,
  last_validated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider_id)
);

alter table public.provider_connections enable row level security;

revoke all on table public.provider_connections from anon, authenticated;
grant select (
  id, user_id, provider_id, display_name, key_version, enabled,
  last_validated_at, created_at, updated_at
) on public.provider_connections to authenticated;
grant insert (
  user_id, provider_id, display_name, encrypted_secret,
  encryption_nonce, encryption_tag, key_version, enabled, last_validated_at
) on public.provider_connections to authenticated;
grant update (
  display_name, encrypted_secret, encryption_nonce, encryption_tag,
  key_version, enabled, last_validated_at, updated_at
) on public.provider_connections to authenticated;
grant delete on public.provider_connections to authenticated;

create policy "Users manage their own provider connections"
  on public.provider_connections for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.get_own_provider_secret(p_connection_id uuid)
returns table (
  encrypted_secret text,
  encryption_nonce text,
  encryption_tag text,
  key_version smallint
)
language sql
security definer
set search_path = ''
as $$
  select
    pc.encrypted_secret,
    pc.encryption_nonce,
    pc.encryption_tag,
    pc.key_version
  from public.provider_connections as pc
  where pc.id = p_connection_id
    and pc.user_id = (select auth.uid())
    and pc.enabled;
$$;

revoke all on function public.get_own_provider_secret(uuid)
  from public, anon, authenticated;
grant execute on function public.get_own_provider_secret(uuid) to authenticated;

create trigger set_provider_connections_updated_at
  before update on public.provider_connections
  for each row execute function public.set_updated_at();

create table public.ai_request_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  request_id uuid not null unique,
  provider_id text not null check (provider_id = 'openai'),
  model text,
  http_status smallint,
  duration_ms integer,
  created_at timestamptz not null default now()
);

create index ai_request_events_user_created_idx
  on public.ai_request_events (user_id, created_at desc);

alter table public.ai_request_events enable row level security;
revoke all on table public.ai_request_events from anon, authenticated;
grant select (
  id, request_id, provider_id, model, http_status, duration_ms, created_at
) on public.ai_request_events to authenticated;

create policy "Users can read their own AI request metadata"
  on public.ai_request_events for select
  to authenticated
  using ((select auth.uid()) = user_id);

create function public.start_ai_request(p_request_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := (select auth.uid());
  recent_count integer;
begin
  if caller_id is null then
    return false;
  end if;

  perform pg_advisory_xact_lock(hashtextextended(caller_id::text, 0));

  select count(*) into recent_count
  from public.ai_request_events
  where user_id = caller_id
    and created_at > now() - interval '1 minute';

  if recent_count >= 5 then
    return false;
  end if;

  insert into public.ai_request_events (
    user_id, request_id, provider_id, model
  ) values (caller_id, p_request_id, 'openai', null);

  return true;
end;
$$;

revoke all on function public.start_ai_request(uuid)
  from public, anon, authenticated;
grant execute on function public.start_ai_request(uuid) to authenticated;

create function public.finish_ai_request(
  p_request_id uuid,
  p_model text,
  p_response_status smallint,
  p_elapsed_ms integer
)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.ai_request_events
  set model = p_model,
      http_status = p_response_status,
      duration_ms = greatest(p_elapsed_ms, 0)
  where ai_request_events.request_id = p_request_id
    and ai_request_events.user_id = (select auth.uid());
$$;

revoke all on function public.finish_ai_request(uuid, text, smallint, integer)
  from public, anon, authenticated;
grant execute on function public.finish_ai_request(uuid, text, smallint, integer)
  to authenticated;
