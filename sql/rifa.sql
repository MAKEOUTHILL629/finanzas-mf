-- Rifa Nintendo Switch 2: tabla independiente (no toca ninguna tabla de finanzas).
-- RLS activado SIN politicas: la API publica de Supabase (anon) no puede leerla ni escribirla.
-- Solo las funciones serverless de Vercel (conexion directa a Postgres) acceden.
create table if not exists public.rifa_numeros (
  numero         smallint primary key check (numero between 0 and 99),
  estado         text not null default 'disponible' check (estado in ('disponible','apartado','comprado')),
  nombre         text,
  telefono       text,
  nota           text,
  apartado_hasta timestamptz,
  actualizado_en timestamptz not null default now()
);
alter table public.rifa_numeros enable row level security;
insert into public.rifa_numeros (numero) select generate_series(0,99) on conflict do nothing;
