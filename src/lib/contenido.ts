import { getCollection } from 'astro:content';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

export interface Paquete {
  slug: string;
  nombre: string;
  tipo: 'cerrado' | 'personalizable';
  destacado: boolean;
  dato_tarjeta?: string;
  grilla?: { videos: number; estaticas: number; hasta?: number };
  informe_meses?: number;
  resumen: string;
  para_quien: string;
  detalle?: {
    piezas: string;
    historias: string;
    jornada: string;
    informe: string;
    calendarizacion: string;
  };
  incluye: { lead: string; text: string }[];
}

export async function getPaquetes(): Promise<Paquete[]> {
  const entries = await getCollection('paquetes');
  return entries
    .sort((a, b) => a.data.orden - b.data.orden)
    .map((e) => {
      const { orden, ...rest } = e.data;
      return { slug: e.id, ...rest };
    });
}

export async function getMarcas() {
  const entries = await getCollection('marcas');
  return entries
    .filter((e) => e.data.visible)
    .sort((a, b) => a.data.orden - b.data.orden)
    .map((e) => ({ slug: e.id, ...e.data }));
}

export async function getCondiciones() {
  const [e] = await getCollection('condiciones');
  return e.data;
}

export async function getAdicionales() {
  const [e] = await getCollection('adicionales');
  return e.data.items;
}

export type SeccionInicio = 'manifiesto' | 'marcas' | 'servicios' | 'trabajos' | 'a-medida' | 'como-se-trabaja';

// "para-quien" y "paquetes" eran secciones hasta diciembre de 2026. Se aceptan los valores viejos
// para no romper un inicio.json anterior: se convierten y se quitan repetidas.
const VIEJAS: Record<string, SeccionInicio> = { 'para-quien': 'marcas', paquetes: 'servicios' };
export async function getSeccionesInicio(): Promise<SeccionInicio[]> {
  const [e] = await getCollection('inicio');
  const hayTrabajos = (await getTrabajos()).length > 0;
  const tipos = e.data.secciones.map((s) => VIEJAS[s.tipo] ?? (s.tipo as SeccionInicio));
  return [...new Set(tipos)].filter((t) => t !== 'trabajos' || hayTrabajos);
}

const portadas = import.meta.glob<{ default: ImageMetadata }>('/src/assets/reels/*.{png,jpg,jpeg,webp}', { eager: true });

/** Reels visibles, en orden, con el nombre de su marca y la imagen fija ya optimizada. */
export async function getReels() {
  const marcas = new Map((await getMarcas()).map((m) => [m.slug, m]));
  const entries = await getCollection('reels');
  return Promise.all(
    entries
      .filter((e) => e.data.visible && marcas.has(e.data.marca))
      .sort((a, b) => a.data.orden - b.data.orden)
      .map(async (e) => {
        const foto = e.data.portada ? portadas[e.data.portada] : undefined;
        const portadaUrl = foto
          ? (await getImage({ src: foto.default, width: 540, height: 960, fit: 'cover', format: 'webp' })).src
          : undefined;
        return { ...e.data, marcaNombre: marcas.get(e.data.marca)!.nombre, portadaUrl };
      }),
  );
}
export type ReelPublicado = Awaited<ReturnType<typeof getReels>>[number];

/** Marcas visibles con al menos un reel. Sin ninguna, la sección Trabajos y su enlace no se muestran. */
export async function getTrabajos() {
  const reels = await getReels();
  return (await getMarcas())
    .map((marca) => ({ marca, reels: reels.filter((r) => r.marca === marca.slug && r.en_trabajos) }))
    .filter((t) => t.reels.length > 0);
}

export async function getManifiesto() {
  const [e] = await getCollection('inicio');
  return e.data.manifiesto;
}

export async function getWhatsapp() {
  const [e] = await getCollection('whatsapp');
  return e.data;
}

export async function getProceso() {
  const [e] = await getCollection('proceso');
  return e.data.pasos;
}

export async function getPreguntas() {
  const [e] = await getCollection('preguntas');
  return e.data.items;
}

export async function getPasosSiguientes() {
  const [e] = await getCollection('contacto');
  return e.data.pasos_siguientes.map((p) => p.texto);
}
