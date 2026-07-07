-- ============================================
-- Migración: acceso público de solo lectura por paciente
-- Ejecutar en Supabase: SQL Editor → New query → pegar → Run
-- ============================================

alter table pacientes add column if not exists token_publico uuid default gen_random_uuid() unique;

-- Por las dudas, aseguramos que todos los pacientes existentes tengan token
update pacientes set token_publico = gen_random_uuid() where token_publico is null;
