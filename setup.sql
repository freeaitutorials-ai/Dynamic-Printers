-- Run this once in Supabase: SQL Editor > New query > paste > Run

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, phone text, email text, job_title text,
  role text not null default 'staff',      -- 'owner' or 'staff'
  status text not null default 'pending',  -- pending, approved, rejected
  created_at timestamptz not null default now()
);
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  customer text not null, service text, deadline date,
  status text not null default 'Pending',
  created_by uuid default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.jobs enable row level security;

create function public.is_approved() returns boolean language sql security definer set search_path=public stable as
$$ select exists(select 1 from public.profiles where id=auth.uid() and status='approved') $$;
create function public.is_owner() returns boolean language sql security definer set search_path=public stable as
$$ select exists(select 1 from public.profiles where id=auth.uid() and status='approved' and role='owner') $$;

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,email,full_name,phone,job_title)
  values (new.id,new.email,new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'phone',new.raw_user_meta_data->>'job_title');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Staff can read only their own profile; only the owner can read all and approve.
create policy "own profile" on public.profiles for select using (id = auth.uid());
create policy "owner reads profiles" on public.profiles for select using (public.is_owner());
create policy "owner updates profiles" on public.profiles for update using (public.is_owner()) with check (public.is_owner());

-- Only approved staff can use the job board; only the owner can delete.
create policy "staff read jobs" on public.jobs for select using (public.is_approved());
create policy "staff add jobs" on public.jobs for insert with check (public.is_approved());
create policy "staff update jobs" on public.jobs for update using (public.is_approved());
create policy "owner deletes jobs" on public.jobs for delete using (public.is_owner());

-- AFTER you create your own account on the website, run this to make yourself the owner:
-- update public.profiles set role='owner', status='approved' where email='freeaitutorials@gmail.com';
