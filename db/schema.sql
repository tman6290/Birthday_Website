create table if not exists guests (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  response text not null check (response in ('attending', 'declined')),
  full_name text not null,
  phone text,
  arrival text check (arrival in ('self_drive', 'driver', 'ride_hailing', 'drop_off')),
  needs_parking boolean not null default false,
  checked_in_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists guests_phone_key on guests (phone) where phone is not null;
alter table guests add column if not exists whatsapp_sent boolean not null default false;
alter table guests add column if not exists reminder_sent_at timestamptz;

-- Delivery reports from Meta's webhook (sent, delivered, read, failed with reason).
create table if not exists whatsapp_events (
  id bigint generated always as identity primary key,
  message_id text,
  status text,
  recipient text,
  errors jsonb,
  created_at timestamptz not null default now()
);

-- The guest list: only these WhatsApp numbers can accept. match_key is the
-- last 10 digits, so 0803…, 803… and +234803… all find the same entry.
create table if not exists invitees (
  phone text primary key,
  name text not null,
  match_key text not null
);
create index if not exists invitees_match_key on invitees (match_key);
