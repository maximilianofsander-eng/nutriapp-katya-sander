import { createClient } from '@supabase/supabase-js'

// Usa la clave "service_role" (secreta) SOLO del lado del servidor,
// para poder leer sin depender del login del profesional.
const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export async function handler(event) {
  const token = event.queryStringParameters?.token
  if (!token) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Falta el token.' }) }
  }

  try {
    const { data: pac, error } = await supabaseAdmin
      .from('pacientes')
      .select('nombre,apellido,peso,altura,grasa_corporal,masa_muscular,grasa_visceral,tmb,menu,fecha_registro,objetivo,objetivo_otro')
      .eq('token_publico', token)
      .single()

    if (error || !pac) {
      return { statusCode: 404, body: JSON.stringify({ error: 'Paciente no encontrado.' }) }
    }

    const { data: paciente_id_row } = await supabaseAdmin
      .from('pacientes')
      .select('id')
      .eq('token_publico', token)
      .single()

    const { data: consultas } = await supabaseAdmin
      .from('consultas')
      .select('fecha,peso,grasa_corporal,masa_muscular,grasa_visceral,tmb,notas')
      .eq('paciente_id', paciente_id_row.id)
      .order('fecha', { ascending: false })

    return {
      statusCode: 200,
      body: JSON.stringify({ paciente: pac, consultas: consultas || [] }),
    }
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: String(err) }) }
  }
}
