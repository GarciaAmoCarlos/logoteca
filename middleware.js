// Acceso protegido a la web del catálogo (Vercel Routing Middleware, plan gratuito).
// La contraseña NO está en el repo: vive en la variable de entorno LOGOTECA_CLAVE del proyecto en Vercel.
// Usuario: cualquiera. Contraseña: el valor de LOGOTECA_CLAVE.
// Si la variable no existe, la web queda cerrada (nunca abierta por error).

export const config = {
  matcher: '/:path*',
};

function denegar(mensaje) {
  return new Response(mensaje, {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Logoteca", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    },
  });
}

function iguales(a, b) {
  // Comparación en tiempo constante respecto a la longitud de b.
  let diff = a.length ^ b.length;
  for (let i = 0; i < b.length; i++) diff |= (a.charCodeAt(i) || 0) ^ b.charCodeAt(i);
  return diff === 0;
}

export default function middleware(request) {
  const clave = process.env.LOGOTECA_CLAVE;
  if (!clave) return denegar('Logoteca cerrada: falta configurar la contraseña.');

  const cabecera = request.headers.get('authorization') || '';
  const [esquema, codificado] = cabecera.split(' ');
  if (esquema === 'Basic' && codificado) {
    let texto = '';
    try {
      texto = new TextDecoder().decode(Uint8Array.from(atob(codificado), (c) => c.charCodeAt(0)));
    } catch {
      return denegar('Acceso restringido.');
    }
    const i = texto.indexOf(':');
    const pass = i >= 0 ? texto.slice(i + 1) : '';
    if (iguales(pass, clave)) return; // continúa hacia el fichero estático
  }
  return denegar('Acceso restringido. Pide la contraseña a Carlos.');
}
