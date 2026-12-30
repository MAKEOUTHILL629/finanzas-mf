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

-- Registro de pago y de quien vendio (lo llena el administrador).
alter table public.rifa_numeros
  add column if not exists medio_pago       text,     -- Nequi, Daviplata, Bre-B, efectivo...
  add column if not exists cuenta_destino   text,     -- a que cuenta llego la plata
  add column if not exists pago_desde       text,     -- desde que numero o cuenta pagaron
  add column if not exists monto            integer,  -- pesos, por numero
  add column if not exists fecha_pago       date,
  add column if not exists vendedor         text,     -- quien ayudo a venderlo
  add column if not exists vendedor_detalle text,
  add column if not exists dinero_entregado boolean not null default false; -- el vendedor ya entrego la plata
