-- ============================================
-- NutriApp Katya Sander - Esquema de base de datos
-- Ejecutar en Supabase: SQL Editor → New query → pegar todo → Run
-- ============================================

-- Tabla de pacientes
create table if not exists pacientes (
  id uuid primary key default gen_random_uuid(),
  profesional_id uuid references auth.users(id) on delete cascade not null,
  nombre text not null,
  apellido text not null,
  fecha_nac date,
  sexo text,
  peso numeric,
  altura numeric,
  objetivo text[],
  objetivo_otro text,
  actividad text,
  alergias text,
  medicamentos text,
  antecedentes text,
  grasa_corporal numeric,
  masa_muscular numeric,
  grasa_visceral numeric,
  tmb numeric,
  agua_hoy int default 0,
  menu jsonb default '{}'::jsonb,
  fecha_registro timestamptz default now(),
  ultima_actualizacion timestamptz default now()
);

-- Tabla de consultas (historial)
create table if not exists consultas (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid references pacientes(id) on delete cascade not null,
  fecha date not null,
  motivo text not null,
  observaciones text,
  peso numeric,
  tension text,
  notas text,
  grasa_corporal numeric,
  masa_muscular numeric,
  grasa_visceral numeric,
  tmb numeric,
  creado_en timestamptz default now()
);

-- Tabla de archivos de laboratorio
create table if not exists archivos_lab (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid references pacientes(id) on delete cascade not null,
  nombre text not null,
  tipo text,
  url text not null,
  resumen text,
  fecha timestamptz default now()
);

-- Índices para consultas rápidas
create index if not exists idx_pacientes_profesional on pacientes(profesional_id);
create index if not exists idx_consultas_paciente on consultas(paciente_id);
create index if not exists idx_archivos_paciente on archivos_lab(paciente_id);

-- ============================================
-- Seguridad: cada profesional solo ve SUS pacientes
-- ============================================
alter table pacientes enable row level security;
alter table consultas enable row level security;
alter table archivos_lab enable row level security;

create policy "Ver propios pacientes" on pacientes
  for select using (auth.uid() = profesional_id);
create policy "Crear propios pacientes" on pacientes
  for insert with check (auth.uid() = profesional_id);
create policy "Editar propios pacientes" on pacientes
  for update using (auth.uid() = profesional_id);
create policy "Borrar propios pacientes" on pacientes
  for delete using (auth.uid() = profesional_id);

create policy "Ver consultas de propios pacientes" on consultas
  for select using (exists (select 1 from pacientes p where p.id = paciente_id and p.profesional_id = auth.uid()));
create policy "Crear consultas de propios pacientes" on consultas
  for insert with check (exists (select 1 from pacientes p where p.id = paciente_id and p.profesional_id = auth.uid()));
create policy "Borrar consultas de propios pacientes" on consultas
  for delete using (exists (select 1 from pacientes p where p.id = paciente_id and p.profesional_id = auth.uid()));

create policy "Ver archivos de propios pacientes" on archivos_lab
  for select using (exists (select 1 from pacientes p where p.id = paciente_id and p.profesional_id = auth.uid()));
create policy "Crear archivos de propios pacientes" on archivos_lab
  for insert with check (exists (select 1 from pacientes p where p.id = paciente_id and p.profesional_id = auth.uid()));
create policy "Borrar archivos de propios pacientes" on archivos_lab
  for delete using (exists (select 1 from pacientes p where p.id = paciente_id and p.profesional_id = auth.uid()));

-- ============================================
-- Storage para archivos de laboratorio (imágenes/PDFs)
-- ============================================
insert into storage.buckets (id, name, public) values ('lab-files', 'lab-files', false)
  on conflict (id) do nothing;

create policy "Subir propios archivos lab" on storage.objects
  for insert with check (bucket_id = 'lab-files' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Ver propios archivos lab" on storage.objects
  for select using (bucket_id = 'lab-files' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "Borrar propios archivos lab" on storage.objects
  for delete using (bucket_id = 'lab-files' and auth.uid()::text = (storage.foldername(name))[1]);
