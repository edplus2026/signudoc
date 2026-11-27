-- Storage objects table for storing envelope PDFs, signed certificates, and thumbnails in Postgres
create table if not exists public.storage_objects (
  key text primary key,
  body bytea not null,
  content_type text not null default 'application/octet-stream',
  content_length integer not null,
  etag text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists storage_objects_created_at_idx on public.storage_objects (created_at);
