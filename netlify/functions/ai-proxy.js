// Función serverless: recibe pedidos del frontend y llama a la API de Anthropic
// usando la clave secreta guardada en las variables de entorno de Netlify.
// El navegador del usuario NUNCA ve la API key.

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' }
  }

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'ANTHROPIC_API_KEY no está configurada en Netlify.' }),
    }
  }

  try {
    const { system, messages, max_tokens } = JSON.parse(event.body || '{}')

    if (!messages) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Falta "messages" en el pedido.' }) }
    }

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: max_tokens || 1000,
        ...(system ? { system } : {}),
        messages,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      return { statusCode: res.status, body: JSON.stringify({ error: data }) }
    }

    const text = data.content?.find((b) => b.type === 'text')?.text || ''

    return {
      statusCode: 200,
      body: JSON.stringify({ text }),
    }
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: String(err) }) }
  }
}
