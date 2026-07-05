# NutriApp Katya Sander

Plataforma clínico-nutricional. React + Vite + Supabase + Netlify Functions.

## Configuración en Netlify (variables de entorno)

En el panel de Netlify del sitio: **Site configuration → Environment variables** → agregar:

| Variable | Valor |
|---|---|
| `VITE_SUPABASE_URL` | URL de tu proyecto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Clave `anon public` de Supabase |
| `ANTHROPIC_API_KEY` | Tu API key secreta de Anthropic (console.anthropic.com) |

## Base de datos

Ejecutar el contenido de `supabase/schema.sql` en el **SQL Editor** de Supabase (una sola vez).

Además, en Supabase → **Authentication → Providers**, confirmar que **Email** esté habilitado para poder crear el usuario profesional.
