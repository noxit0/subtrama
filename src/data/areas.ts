// Áreas de Subtrama. Se usan en el inicio, Servicios, el menú, el pie, Contacto y el correo de confirmación.
// Los servicios con `etapa` salen de src/content/servicios (editables desde /admin) y se contratan en paquete;
// los de `extras` se cotizan por separado y se editan acá.
import type { Etapa } from '../lib/servicios';

export interface ServicioExtra {
  slug: string; // Valor que envía el formulario de contacto.
  nombre: string;
  texto: string;
}
export interface Area {
  id: string; // Ancla en /servicios/.
  nombre: string;
  frase: string;
  puntos: string[];
  etapa?: Etapa;
  extras: ServicioExtra[];
}

export const areas: Area[] = [
  {
    id: 'estrategia',
    nombre: 'Estrategia y marca',
    frase: 'Miramos dónde está tu marca hoy y definimos qué contar, a quién y con qué identidad.',
    puntos: ['Análisis situacional', 'Kit de Marca', 'Diseño de marca'],
    etapa: 'diagnostico',
    extras: [{ slug: 'diseno-de-marca', nombre: 'Diseño de marca', texto: 'Logo, colores y tipografías con un criterio común.' }],
  },
  {
    id: 'contenido',
    nombre: 'Contenido',
    frase: 'Registramos tu trabajo y lo convertimos en videos, carruseles e historias.',
    puntos: ['Jornadas de registro', 'Video y diseño', 'Guiones y textos'],
    etapa: 'produccion',
    extras: [],
  },
  {
    id: 'redes',
    nombre: 'Redes y publicidad',
    frase: 'Publicamos según un calendario que aprobás y te mostramos qué pasó con cada pieza.',
    puntos: ['Community manager', 'Publicidad', 'Informes'],
    etapa: 'gestion',
    extras: [{ slug: 'publicidad', nombre: 'Publicidad', texto: 'Anuncios con un objetivo claro y un presupuesto que definís vos.' }],
  },
  {
    id: 'web',
    nombre: 'Web y sistemas',
    frase: 'Desarrollamos la herramienta que tu rubro necesita para vender y ordenar el trabajo de todos los días.',
    puntos: ['Páginas web', 'Sistemas', 'Aplicaciones por rubro'],
    extras: [
      { slug: 'paginas-web', nombre: 'Páginas web', texto: 'Un sitio propio que explica qué hacés y facilita que te contacten.' },
      { slug: 'sistemas', nombre: 'Sistemas', texto: 'Herramientas a medida para ordenar lo que hoy llevás en planillas o en papel.' },
    ],
  },
  {
    id: 'ia',
    nombre: 'Automatización e IA',
    frase: 'Pasamos las tareas repetidas a un sistema, para que tu equipo se ocupe del oficio.',
    puntos: ['Automatización', 'Agentes de IA'],
    extras: [
      { slug: 'automatizacion', nombre: 'Automatización', texto: 'Avisos, cargas y seguimientos que se resuelven sin hacerlos a mano.' },
      { slug: 'agentes-de-ia', nombre: 'Agentes de IA', texto: 'Asistentes que responden consultas o preparan información, con tu supervisión.' },
    ],
  },
];

// Aplicaciones por rubro: se listan en el menú y en el pie. Cada rubro nuevo se suma acá.
export const aplicaciones = [{ rubro: 'Gastronomía', href: '/pedidos-online/' }];

const PEDIDOS = { slug: 'pedidos-online', nombre: 'Pedidos online para gastronomía' };

/** Servicios que se cotizan por separado, para el formulario de contacto. */
export const serviciosAparte = [...areas.flatMap((a) => a.extras), PEDIDOS].map(({ slug, nombre }) => ({ slug, nombre }));

/** Nombre legible de lo elegido en el formulario (un servicio aparte o el slug de un paquete). */
export function nombreInteres(slug: string): string {
  return serviciosAparte.find((s) => s.slug === slug)?.nombre ?? slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
}
