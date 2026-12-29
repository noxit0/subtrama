# CLAUDE.md

Proyecto: sitio web de Subtrama (https://subtrama.com.ar).
Idioma de trabajo y de contenido: español (Argentina). Tono profesional y directo.

## Stack

- Generador: Astro (salida estática, sin adaptador de servidor).
- Hosting y CDN: Cloudflare Pages. Despliegue automático desde GitHub.
- DNS: Cloudflare. Dominio: subtrama.com.ar. www redirige al apex con 301.
- Repositorio: noxit0/subtrama (público, cuenta personal). Rama de producción: main.
- CMS: Sveltia CMS en /admin (backend GitHub, login con token, flujo editorial con pull requests). Configuración en public/admin/config.yml.
- Formulario de contacto: Cloudflare Pages Functions (functions/api/contacto.ts), Cloudflare Turnstile (antispam) y Resend (envío de correo). Ver la sección Formulario de contacto.
- Sistema operativo del mantenedor: Windows. Node.js 22.12 o superior.

## Estructura

- src/pages/: páginas del sitio (rutas por archivo): inicio, nosotros, contacto, privacidad, 404, servicios (índice con las cinco áreas, redes con la comparación de paquetes y [slug]) y paquetes ([slug]).
- src/pages/pedidos-online.astro: servicio de pedidos online para locales gastronómicos (texto en la misma página, no editable desde /admin; capturas en src/assets/pedidos). La plataforma está en otro repositorio y en gastro.subtrama.com.ar, cuya raíz redirige a esta página: no cambiar la URL sin actualizar esa redirección. Pendiente: capturas finales y video demo (constante videoDemo).
- src/components/: componentes .astro portados del sistema de diseño de marca.
- src/layouts/Base.astro: layout base (metadatos, Open Graph, canonical).
- src/content/: colecciones de contenido editables desde /admin: servicios, paquetes, marcas (JSON; los logos están en src/assets/marcas y Astro los optimiza al publicar) y ajustes (condiciones.json, adicionales.json, inicio.json con el orden de las secciones de la página de inicio (marcas, servicios, trabajos, a-medida, como-se-trabaja y manifiesto, opcional; los valores viejos para-quien y paquetes se aceptan y se convierten en marcas y servicios; trabajos y su enlace del menú aparecen solo si alguna marca visible tiene reels) y el objeto manifiesto (texto y parte destacada) que usa la pantalla de entrada, whatsapp.json con el botón flotante, proceso.json con los pasos de Cómo trabajamos (con enlace opcional por paso), preguntas.json con las preguntas frecuentes de Servicios y contacto.json con los pasos posteriores al envío). Esquemas en src/content.config.ts.
- src/content/reels: videos de clientes (JSON, colección Reels de /admin). El MP4 va en public/reels (vertical, sin sonido, hasta 5 MB) y la imagen fija en src/assets/reels. Alimentan la sección Trabajos (ReelsMarcas.astro) (los marcados en_trabajos) y, los marcados en_portada, el teléfono del inicio (HeroReels.astro). Los videos corren solo a la vista, tienen botón de pausa y no arrancan solos con movimiento reducido o ahorro de datos.
- src/lib/: lectura del contenido (contenido.ts, servicios.ts), formato de precios, la plantilla del correo de confirmación (correo-confirmacion.ts) y los datos estructurados de SEO (seo.ts: organización, migas, servicio y recorte de descripciones; Base.astro los emite como JSON-LD y cada página suma los suyos con la propiedad datos). public/_headers marca *.pages.dev como noindex.
- functions/api/contacto.ts: Pages Function que recibe el formulario (POST /api/contacto). No es una ruta de Astro: la compila Cloudflare Pages.
- src/data/: datos fijos (sitio.ts: datos de contacto y objeto formulario con activo y turnstileSiteKey; areas.ts: las cinco áreas de servicio y los servicios que se cotizan por separado, usados en inicio, Servicios, menú, pie, Contacto y correo).
- src/styles/: tokens.css, global.css y components.css.
- public/: archivos estáticos servidos tal cual (favicon, robots.txt, _redirects, logos; el PNG del logo lo usa el correo de confirmación porque Gmail no muestra SVG).
- astro.config.mjs: configuración de Astro (site: https://subtrama.com.ar).
- dist/, node_modules/ y .astro/: generados e ignorados por Git. No editar.

## Formulario de contacto

- Flujo: el navegador envía el formulario por fetch a /api/contacto con el token de Turnstile. La función valida el origen, el campo trampa (sitio_web), los datos, el consentimiento y el token de Turnstile en el servidor. Luego envía por Resend el aviso a la casilla de Subtrama (Reply-To del visitante) y una confirmación HTML al visitante (Reply-To a la casilla de Subtrama). La confirmación es de mejor esfuerzo: si falla, la consulta igual se considera recibida.
- Variables en Cloudflare Pages (Settings > Variables and Secrets; cargar en Production y en Preview; un cambio se aplica solo a despliegues nuevos): RESEND_API_KEY y TURNSTILE_SECRET_KEY (secretos); CONTACT_TO_EMAIL (casilla de destino) y CONTACT_FROM_EMAIL (remitente, formato Subtrama Web <web@mail.subtrama.com.ar>). Nunca escribir valores secretos en el repositorio ni en el chat.
- La Site Key de Turnstile es pública y está en src/data/sitio.ts. Con formulario.activo en false el formulario queda deshabilitado.
- Resend: dominio verificado mail.subtrama.com.ar (subdominio, para aislar la reputación del dominio raíz). Los registros DKIM y los dos CNAME (send.mail y rsend.mail) deben estar en DNS only (sin proxy) en Cloudflare. El remitente no tiene buzón; las respuestas van por Reply-To.
- La función solo acepta orígenes https://subtrama.com.ar y *.subtrama.pages.dev. Si cambia el dominio, actualizar ORIGENES_PERMITIDOS.
- El asunto y el título del correo de confirmación son el mismo texto (constante ASUNTO en src/lib/correo-confirmacion.ts).
- Política de privacidad en src/pages/privacidad.astro (Ley 25.326, responsable Subtrama, conservación de dos semanas). Un cambio en los datos que se piden o en los proveedores exige actualizarla. Las consultas se eliminan de la casilla (administracion@subtrama.com.ar, Google Workspace) pasadas las dos semanas.
- Casilla de destino y pública: administracion@subtrama.com.ar, en CONTACT_TO_EMAIL y en sitio.ts. Si cambia, actualizar los dos y la política de privacidad si cambia el proveedor.

## Comandos

- npm install: instala dependencias.
- npm run dev: servidor local en http://localhost:4321.
- npm run build: genera dist/. Debe terminar sin errores.
- npm run preview: sirve dist/ localmente.

## Reglas de trabajo

- No ejecutar git commit, git push, git pull, git checkout, git branch ni ningún otro comando de Git que modifique el repositorio o las ramas. El control de versiones lo gestiona el mantenedor con GitHub Desktop.
- Antes de editar, verificar con git status y git branch --show-current (solo lectura) que la rama activa no sea main. Si es main, detenerse y pedir al mantenedor que cree una rama nueva.
- Cada cambio se realiza en una rama nueva creada desde GitHub Desktop. La rama main está protegida: exige pull request y el chequeo de Cloudflare Pages.
- Al terminar un cambio, ejecutar npm run build y reportar el resultado. Si el entorno de Claude no es Windows, node_modules contiene binarios de Windows y el build falla: compilar en una copia temporal fuera de la carpeta del repositorio, sin modificar node_modules.
- Los comandos de Git de solo lectura se ejecutan con GIT_OPTIONAL_LOCKS=0 y sin git fetch, para no dejar archivos de bloqueo (.lock) en .git.
- Al cerrar cada cambio, proponer un summary y una description para el commit.
- No incluir node_modules/, dist/ ni .astro/ en cambios. No instalar dependencias sin informar el motivo.
- Los comandos de terminal para el mantenedor deben ser compatibles con Windows. En PowerShell, usar curl.exe en lugar de curl.
- Los archivos usan fin de línea LF (ver .gitattributes).
- Voz de marca: primera persona del plural, voseo respetuoso, registro formal, sin emojis (guía de voz 2.0 del 19/10/2026).
- Precios: no se publican en el sitio. Se informan por propuesta cuando el cliente se contacta. No agregar importes, vigencia ni nota de IVA a páginas ni a /admin.

## Convenciones de contenido y código

- Páginas en src/pages/ con lang="es" en el elemento html.
- Cada página define title y meta description.
- Estilos: preferir CSS con alcance de componente de Astro. Mantener el sitio estático y sin JavaScript innecesario.
- Branding: usar los roles de tokens.css. Salvia profunda (--brand-deep, clase .surface-deep) para bandas, hero, pie y tarjeta destacada; terracota solo para acciones (botón primary); texto y fondos crema y arena. No usar los tonos durazno, mostaza ni terracota de Card y Pill en páginas nuevas. Fuente: E:\Claude\Subtrama\Branding (guía de aplicación visual y tokens.json).
- Animaciones ligadas al scroll (animation-timeline): van en el estilo en línea de src/layouts/Base.astro, con propiedades separadas (animation-name, animation-duration: auto, animation-timeline). En los CSS que procesa Astro, el minificador une animation y animation-timeline en una regla que el navegador descarta. Toda animación respeta prefers-reduced-motion.
- Imágenes en public/ o src/assets/, con atributo alt.
- Si cambian las URL de páginas existentes, registrar redirecciones 301 en public/_redirects.

## Lista de verificación previa a publicar

- npm run build sin errores.
- sitemap y robots.txt presentes.
- Metadatos Open Graph.
- Puntaje de Lighthouse superior a 90.
- Acceso a /admin funcional (cuando exista el CMS).
- Redirecciones 301 en public/_redirects, si cambian URL.
- Si se tocó el formulario: prueba de envío en el preview (aviso a Subtrama y confirmación al visitante) y repetirla en producción.

## Estado

- Presentación (diciembre de 2026): Subtrama es una agencia digital, no solo community manager. Lema "Agencia digital" en el logo principal, la imagen og.png, el correo y los datos estructurados; reemplaza a "Espacio de marketing digital". Áreas: Estrategia y marca, Contenido, Redes y publicidad, Web y sistemas, Automatización e IA. La terracota en parte de los títulos (clase titular con em) es una excepción a la guía visual, que la reserva para acciones.
- Sitio público en https://subtrama.com.ar: 18 páginas (inicio, pedidos online, servicios con paquetes de redes y 7 de detalle, 3 de paquetes, nosotros, contacto, privacidad, 404). Paquetes Esencial, Impulso (cerrados) y A Medida, en src/content/paquetes, sin precios publicados; condiciones en src/content/ajustes/condiciones.json. Las URL anteriores (base, intermedio, personalizable, completo) redirigen por public/_redirects. Voz de empresa (primera persona del plural, voseo) aplicada en los textos, revisados contra la guía de voz 2.0 el 27/10/2026.
- Mejoras de experiencia: botón flotante de WhatsApp (número en src/data/sitio.ts, mensaje en whatsapp.json), cinta "Recomendado" (campo destacado) y realce al pasar el mouse, pasos de Cómo trabajamos, preguntas frecuentes con datos estructurados y pasos posteriores en Contacto. Todo editable desde /admin.
- Diseño de paquetes y servicios (rama cambio-paquetes-diseño): tarjetas de paquetes con grilla de piezas del mes (campo grilla: videos, estaticas, hasta) y carrusel horizontal en celular; comparación en Servicios con línea de tiempo de informes (campo informe_meses) y filas que cambian resaltadas; servicios agrupados en tres etapas del proceso (campo etapa; nombres y textos de las etapas en ETAPAS de src/lib/servicios.ts), sin numeración.
- Cloudflare Web Analytics activo (sin cookies) y documentado en la política de privacidad (PR #15 y #16).
- Formulario de contacto activo en producción con Turnstile y Resend, correo de confirmación HTML y política de privacidad publicada (PR #13 y #14).
- /admin probado por el mantenedor: orden de secciones de inicio, colecciones y carga de logos funcionan.
- Lighthouse del 2026-11-12 sobre el sitio publicado, ya con el rediseño, la pantalla de entrada y el SEO (inicio, servicios, informes, Impulso y contacto): rendimiento 98 a 100 en escritorio y celular, buenas prácticas y SEO en 100, desplazamiento de diseño (CLS) en 0. Accesibilidad entre 97 y 100: el inicio en escritorio marcó un contraste en una palabra de la pantalla de entrada, confirmado como falso positivo de la animación de aparición (17/11/2026). Se midió con npx lighthouse y Chrome local (la API anónima de PageSpeed suele agotar su cupo diario).
- SEO (fases 1 y 3, noviembre de 2026): títulos y descripciones con palabras clave ("community manager", Olavarría y la región), datos estructurados en todas las páginas (organización, sitio, migas de pan y servicio con zona y público), sitemap sin la política de privacidad y *.pages.dev con noindex. Zona de trabajo: Olavarría y la región. Rubros: comercios, talleres, industrias, pymes y profesionales. Search Console (propiedad de dominio) y Bing Webmaster verificados, con el sitemap aprobado. El perfil de empresa de Google está sin verificar: el formulario de dirección no ofrece la provincia de Buenos Aires. Search Console al 17/11/2026: sitemap correcto con 14 páginas, 17 indexadas (13 vigentes y 4 con nombres anteriores que ya redirigen por _redirects), 0 clics todavía; las páginas 404 (artículos de un sitio anterior y /home/), las variantes ?p=NNNN y ?paquete=, y /admin/ (bloqueado a propósito en robots.txt) no requieren acción.
- Inicio: orden por defecto Marcas, Servicios, Trabajos, Aplicaciones, webs y sistemas a medida, Cómo trabajamos. El inicio no muestra la aplicación gastronómica en particular (decisión del 28/12/2026): se llega por Servicios > Aplicaciones > Gastronomía. Las ilustraciones usan src/components/VentanaVisual.astro, genérica. Las tarjetas de paquetes se muestran en /servicios/redes/.
- Rediseño de marca (noviembre de 2026, PR #29 a #32 y fase 4): wordmark en salvia fuerte #48574E (logo original sin cambios de forma); rol --brand-deep #334139; botón primary en terracota; hero dividido; pantalla de entrada con la frase de marca (una vez por sesión, se salta en el momento con clic, toque, tecla o rueda; si no, se cierra sola cuando la frase queda completa (unos 6 s con la frase actual)); hilo conductor que se dibuja con el scroll (curva calculada en index.astro; línea fina en pantallas de menos de 1240 px); interacciones que suben alrededor del teléfono del hero; tarjetas de paquetes con filas comparables; WhatsApp en colores de marca; pie y bandas de cierre en salvia profunda; Servicios, Nosotros y detalles con el mismo lenguaje; og.png de 1200 × 630. Plan de diseño en Claude Docs ("Subtrama · Plan de diseño web").

## Pendientes conocidos

- SEO: retomar la verificación del perfil de empresa de Google (postal) cuando se resuelva la lista de provincias; cargar la URL de Instagram en src/data/sitio.ts cuando exista el perfil; revisar Search Console en 4 semanas (consultas e indexación) y ajustar los textos.
- Nosotros: sumar fotos de la jornada de registro cuando haya material.

- Si se suma una herramienta de medición, actualizar la política de privacidad. La búsqueda (Pagefind) se descartó por ahora: el sitio es chico.
- Instagram: perfil en desarrollo; URL pendiente en src/data/sitio.ts.
- Guía de voz 2.0 (E:\Claude\Subtrama\Branding\01-Fundamentos\guia-de-voz.md): textos revisados el 27/10/2026. La política de privacidad conserva oraciones largas por ser texto legal.
- Términos y condiciones: requieren revisión legal.
- Correo corporativo: administracion@subtrama.com.ar (Google Workspace), con MX de Google, SPF, DKIM (google._domainkey) y DMARC; subtrama.digital@gmail.com reenvía a ella. El DMARC queda en v=DMARC1; p=none; por decisión del 17/11/2026, sin rua. Para reevaluarlo (alrededor del 10/12/2026): sumar rua=mailto:administracion@subtrama.com.ar para recibir informes, verificar SPF, DKIM y DMARC en PASS desde Workspace y desde el formulario (Resend, mail.subtrama.com.ar) y pasar a p=quarantine con pct=25, luego pct=100.
- A la espera de material del mantenedor: reels de Bisbela, DC y Juntos por Vos para la sección Trabajos y el teléfono de la portada (se cargan en /admin, Reels, con permiso), fotos de la jornada de registro (para Nosotros y una galería) y testimonios.
- Hero del inicio: con reels marcados para la portada, el teléfono los reproduce; sin ellos, rota tres piezas genéricas con la paleta de marca, sin nombres de marcas, sobre las ondas del isotipo y con interacciones que suben (src/components/HeroVisual.astro). El informe de ejemplo, con datos ficticios, está en src/components/InformeEjemplo.astro y se muestra en /servicios/informes/.
- Método propio de Subtrama (tarea secundaria). No nombrar métodos de terceros.
- Portal de clientes: requiere backend; sin decidir.
- Chatbot con IA (idea de 17/11/2026, sin decidir y posterior a los pendientes actuales): función /api/chat en Pages Functions con Turnstile y límite de mensajes; motor a elegir entre Claude Haiku 5.5 (API de Anthropic) y Workers AI; Cloudflare AI Gateway para caché, límite de solicitudes y tope de gasto; base de conocimiento desde informacion-de-web.md; sin informar precios y con voz de empresa (voseo); aviso visible de que es una IA; derivación a Agendar reunión o WhatsApp; actualizar la política de privacidad con revisión legal; definir objetivo (preguntas frecuentes, captar consultas o ambas) y presupuesto mensual máximo.

## Registro

El registro de actividades de la migración está en REGISTRO.md, fuera del repositorio (carpeta local del mantenedor).
