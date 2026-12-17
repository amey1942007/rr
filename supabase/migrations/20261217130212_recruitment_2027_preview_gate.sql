create schema recruitment_2027_private;
revoke all on schema recruitment_2027_private from public, anon, authenticated;
grant usage on schema recruitment_2027_private to authenticated;

create table recruitment_2027_private.settings (
  singleton boolean primary key default true check (singleton),
  applications_open boolean not null default false
);
insert into recruitment_2027_private.settings (singleton) values (true);
revoke all on recruitment_2027_private.settings from public, anon, authenticated;

create function recruitment_2027_private.can_apply()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from recruitment_2027_private.settings where applications_open
  ) and exists (
    select 1 from auth.users where id = (select auth.uid()) and email_confirmed_at is not null
  );
$$;
revoke all on function recruitment_2027_private.can_apply() from public, anon, authenticated;
grant execute on function recruitment_2027_private.can_apply() to authenticated;

create policy recruitment_2027_applicants_open on public.recruitment_2027_applicants
  as restrictive for insert to authenticated with check ((select recruitment_2027_private.can_apply()));
create policy recruitment_2027_submissions_open on public.recruitment_2027_submissions
  as restrictive for insert to authenticated with check ((select recruitment_2027_private.can_apply()));
create policy recruitment_2027_upload_open on storage.objects
  as restrictive for insert to authenticated
  with check (bucket_id <> 'recruitment-2027' or (select recruitment_2027_private.can_apply()));
