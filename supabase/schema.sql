-- TripWise Supabase Database Schema
-- Run in Supabase SQL Editor to enable cloud auth, trips, itineraries, and wishlists.

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  email text not null,
  avatar_url text,
  home_city text default 'Mumbai',
  travel_style text default 'Balanced Explorer',
  preferred_currency text default 'INR',
  budget_tier text default 'Mid-Range',
  updated_at timestamptz default now()
);

create table if not exists public.itineraries (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  origin_city text not null,
  destination text not null,
  start_date text,
  end_date text,
  travellers integer default 2,
  budget_tier text,
  payload jsonb not null,
  created_at timestamptz default now()
);

create table if not exists public.trips (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  origin_city text not null,
  destination text not null,
  start_date text not null,
  end_date text not null,
  travellers integer default 2,
  status text check (status in ('upcoming', 'ongoing', 'completed')) default 'upcoming',
  total_budget_inr integer default 0,
  itinerary_id text,
  payload jsonb,
  created_at timestamptz default now()
);

create table if not exists public.wishlists (
  id text primary key,
  user_id uuid references auth.users on delete cascade not null,
  category text not null,
  title text not null,
  subtitle text,
  image text,
  ref_id text,
  saved_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.itineraries enable row level security;
alter table public.trips enable row level security;
alter table public.wishlists enable row level security;

create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id);
create policy "Users manage own itineraries" on public.itineraries
  for all using (auth.uid() = user_id);
create policy "Users manage own trips" on public.trips
  for all using (auth.uid() = user_id);
create policy "Users manage own wishlists" on public.wishlists
  for all using (auth.uid() = user_id);
