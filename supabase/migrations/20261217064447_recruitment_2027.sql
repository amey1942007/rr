create table public.recruitment_2027_applicants (
  user_id uuid primary key references auth.users (id) on delete cascade,
  entry_number text not null unique check (entry_number ~ '^[A-Z0-9-]{3,32}$'),
  full_name text not null check (length(full_name) between 1 and 120),
  mobile text not null check (mobile ~ '^\+?[0-9 ()-]{7,24}$'),
  hostel text not null check (length(hostel) between 1 and 120),
  birth_date date not null check (birth_date >= date '1900-01-01' and birth_date <= current_date),
  experience text not null default '' check (length(experience) <= 2000),
  societies text not null check (length(societies) between 1 and 2000),
  project_idea text not null default '' check (length(project_idea) <= 2000),
  weekly_hours smallint not null check (weekly_hours between 0 and 168),
  created_at timestamptz not null default now()
);

create table public.recruitment_2027_submissions (
  id uuid primary key,
  user_id uuid not null references public.recruitment_2027_applicants (user_id) on delete cascade,
  challenge text not null check (challenge in ('kinematics','drone','launcher','cad','pdb','filters')),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 32768),
  files jsonb not null default '{}' check (jsonb_typeof(files) = 'object' and octet_length(files::text) <= 2048),
  created_at timestamptz not null default now()
);

create index recruitment_2027_submissions_owner_idx on public.recruitment_2027_submissions (user_id, created_at desc);
alter table public.recruitment_2027_applicants enable row level security;
alter table public.recruitment_2027_submissions enable row level security;
revoke all on public.recruitment_2027_applicants, public.recruitment_2027_submissions from anon, authenticated;
grant select, insert on public.recruitment_2027_applicants, public.recruitment_2027_submissions to authenticated;

create policy recruitment_2027_applicants_read on public.recruitment_2027_applicants
  for select to authenticated using ((select auth.uid()) = user_id);
create policy recruitment_2027_applicants_create on public.recruitment_2027_applicants
  for insert to authenticated with check ((select auth.uid()) = user_id
    and lower(coalesce((select auth.jwt())->>'email','')) ~ '^[^@]+@gmail\.com$');
create policy recruitment_2027_submissions_read on public.recruitment_2027_submissions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy recruitment_2027_submissions_create on public.recruitment_2027_submissions
  for insert to authenticated with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recruitment-2027', 'recruitment-2027', false, 52428800,
  array['application/pdf','application/zip','application/x-zip-compressed','application/octet-stream','video/mp4','video/webm','video/quicktime']);

create policy recruitment_2027_upload on storage.objects for insert to authenticated
with check (
  bucket_id = 'recruitment-2027'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and name ~ '^[^/]+/(launcher|cad|pdb)/[0-9a-f-]{36}/(solution\.pdf|parts\.zip|assembly\.f3z|video\.(mp4|webm|mov))$'
  and case (storage.foldername(name))[2]
    when 'launcher' then storage.filename(name) = 'solution.pdf'
    when 'cad' then storage.filename(name) in ('parts.zip','assembly.f3z')
    when 'pdb' then storage.filename(name) in ('video.mp4','video.webm','video.mov')
    else false end
  and exists (select 1 from public.recruitment_2027_applicants a where a.user_id = (select auth.uid()))
);
create policy recruitment_2027_private_files on storage.objects for select to authenticated
  using (bucket_id = 'recruitment-2027' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy recruitment_2027_cleanup_files on storage.objects for delete to authenticated
  using (bucket_id = 'recruitment-2027' and (storage.foldername(name))[1] = (select auth.uid())::text
    and not exists (select 1 from public.recruitment_2027_submissions s
      where s.user_id = (select auth.uid()) and s.id::text = (storage.foldername(name))[3]));
