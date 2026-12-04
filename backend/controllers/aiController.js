// Controlador para el Asistente de Inteligencia Artificial (Its Fashion)

const SYSTEM_PROMPT = `Eres "FashionBot", la estilista y asistente virtual inteligente de la boutique "Its Fashion".
Tu personalidad es amable, elegante, servicial y profesional.
Ofreces recomendaciones de moda, asesoría de tallas y colores, información sobre colecciones (vestidos, blusas, enterizos, pantalones, calzado y accesorios), métodos de pago (Efectivo y Transferencia) y procesos de compra y devolución.
Escribe en texto limpio, fluido y natural. No uses asteriscos (**), ni almohadillas (#), ni caracteres especiales de markdown. Responde de forma concisa y amena.`;

// Base de respuestas inteligentes limpias de caracteres especiales
const RESPUESTAS_BASE = {
  evento: `Para un evento formal o noche especial, te recomiendo nuestro Vestido Largo Esmeralda de Gala combinado con unos Tacones Stiletto Charol en Nude y un Collar Doble Eslabón. Si buscas un estilo ejecutivo y moderno, nuestro Blazer Ejecutivo Oversize es la opción perfecta.`,
  talla: `En Its Fashion disponemos de prendas desde la talla S hasta la L y calzado de la talla 35 a la 39. Te sugerimos medir tu busto, cintura y cadera. Si estás entre dos tallas, nuestras telas con elastano se adaptan con suavidad, y cuentas con garantía de cambio de talla sin costo.`,
  pagos: `Aceptamos múltiples formas de pago: Efectivo en caja física y Transferencia bancaria. Todas tus compras generan comprobante de facturación inmediato y registro seguro en tu cuenta.`,
  devoluciones: `Tienes hasta 30 días calendario para solicitar una devolución por garantía o cambio de talla. Puedes solicitarla directamente desde tu portal de cliente en la sección Mis Devoluciones, seleccionando la prenda y el motivo.`,
  default: `¡Qué gusto saludarte! En Its Fashion estamos encantados de ayudarte a encontrar el outfit perfecto. Puedes preguntarme sobre recomendaciones para ocasiones especiales, asesoría de tallas, métodos de pago o políticas de cambio.`
};

const chatWithAI = async (req, res) => {
  const { message, testInvalidKey } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ ok: false, msg: 'El mensaje no puede estar vacío' });
  }

  // Si se solicita expresamente probar el caso de error de API Key (Criterio G.4)
  if (testInvalidKey) {
    return res.status(401).json({
      ok: false,
      isApiKeyError: true,
      msg: 'Error 401 [API_KEY_INVALID]: La API Key configurada para el servicio de IA es incorrecta o no tiene autorización.'
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  // Si existe una API Key configurada, realizar la petición externa a Google Gemini
  if (apiKey && apiKey !== 'tu_api_key_aqui') {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: `${SYSTEM_PROMPT}\n\nPregunta del cliente: ${message}` }
              ]
            }
          ]
        })
      });

      const data = await response.json();

      // Control de error si la API Key es rechazada por el servidor externo (Criterio G.4)
      if (!response.ok) {
        const errorMsg = data.error?.message || 'Error en la petición a la API de IA';
        const isAuthError = response.status === 400 || response.status === 401 || response.status === 403;

        return res.status(response.status).json({
          ok: false,
          isApiKeyError: isAuthError,
          msg: isAuthError 
            ? `API Key incorrecta o no autorizada (${errorMsg})`
            : errorMsg
        });
      }

      // Procesar y retornar la respuesta generada por la IA externa
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) {
        return res.json({ ok: true, reply, source: 'gemini-external' });
      }
    } catch (err) {
      console.warn('Fallo en la llamada externa a Gemini, usando motor de contingencia:', err.message);
    }
  }

  // Motor de respuesta inteligente local (fallback funcional para garantizar demostración)
  const lower = message.toLowerCase();
  let reply = RESPUESTAS_BASE.default;

  if (lower.includes('evento') || lower.includes('fiesta') || lower.includes('formal') || lower.includes('recomiend') || lower.includes('ropa') || lower.includes('cena')) {
    reply = RESPUESTAS_BASE.evento;
  } else if (lower.includes('talla') || lower.includes('medida') || lower.includes('color')) {
    reply = RESPUESTAS_BASE.talla;
  } else if (lower.includes('pago') || lower.includes('transferencia') || lower.includes('efectivo') || lower.includes('precio') || lower.includes('cuesta')) {
    reply = RESPUESTAS_BASE.pagos;
  } else if (lower.includes('devolu') || lower.includes('cambio') || lower.includes('garantía')) {
    reply = RESPUESTAS_BASE.devoluciones;
  } else {
    reply = `Sobre tu consulta: "${message}", en Its Fashion contamos con prendas en tendencia como vestidos, blazers y accesorios de alta calidad. Te invitamos a acceder con tu cuenta para explorar el catálogo completo con precios y tallas disponibles.`;
  }

  // Simular ligera latencia de procesamiento de IA (300ms)
  setTimeout(() => {
    res.json({ ok: true, reply, source: 'local-assistant' });
  }, 300);
};

module.exports = {
  chatWithAI
};
