/**
 * Viajes: de dónde a dónde, qué llevar y qué hacer antes de salir.
 * Cada viaje tiene dos listas (`llevar` y `tarea`) con secciones, y lo hecho
 * se marca con fecha como en la lista de la compra, para poder desmarcarlo.
 */
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { elementoViaje, viaje, type ElementoViaje, type ListaViaje, type Viaje } from "@/db/schema";
import { normalizar } from "./alimentos";
import { fechaMadrid } from "./fechas";

export type Categoria = { id: string; nombre: string; icono: string; palabras: string[] };

/** Secciones de cada lista, en el orden en que se muestran */
export const CATEGORIAS_VIAJE: Record<ListaViaje, Categoria[]> = {
  llevar: [
    {
      id: "bebe",
      nombre: "Bebé",
      icono: "🍼",
      palabras: [
        "bañera", "trona", "cuna", "carrito", "carro", "silla de coche", "silla del coche", "maxicosi", "mochila portabebe", "portabebe",
        "fular", "pañal", "toallita", "chupete", "biberon", "tetina", "esterilizador", "sacaleches", "babero", "muselina",
        "termometro", "aspirador nasal", "suero", "juguete", "sonajero", "mordedor", "manta", "saco", "vigilabebe", "cambiador",
        "hamaca", "parque", "niña", "niño", "bebe", "carmen", "dodot",
      ],
    },
    {
      id: "ropa",
      nombre: "Ropa",
      icono: "👕",
      palabras: [
        "camiseta", "camisa", "pantalon", "vaquero", "falda", "vestido", "jersey", "sudadera", "chaqueta", "abrigo", "plumas",
        "chubasquero", "pijama", "body", "bodies", "calcetin", "media", "braga", "calzoncillo", "sujetador", "ropa interior",
        "zapato", "zapatilla", "bota", "sandalia", "chancla", "bañador", "bikini", "gorro", "gorra", "bufanda", "guante",
        "cinturon", "leggings", "polo", "traje", "ropa",
      ],
    },
    {
      id: "aseo",
      nombre: "Aseo y botiquín",
      icono: "🧴",
      palabras: [
        "cepillo", "pasta de dientes", "dentifrico", "champu", "gel", "jabon", "desodorante", "colonia", "perfume", "crema",
        "protector solar", "after sun", "maquillaje", "peine", "secador", "cuchilla", "maquinilla", "compresa", "tampon",
        "lentillas", "gafas", "medicamento", "medicina", "paracetamol", "ibuprofeno", "apiretal", "dalsy", "tirita", "botiquin",
        "neceser", "toalla", "repelente", "suero fisiologico", "vaselina", "pomada",
      ],
    },
    {
      id: "comida",
      nombre: "Comida",
      icono: "🥪",
      palabras: [
        "comida", "potito", "papilla", "cereales", "agua", "leche", "fruta", "galleta", "bocadillo", "sandwich", "snack", "picoteo", "zumo", "cafe",
        "infusion", "pan", "embutido", "queso", "yogur", "tupper", "nevera", "termo", "cantimplora", "cubierto", "servilleta",
      ],
    },
    {
      id: "papeles",
      nombre: "Papeles y tecnología",
      icono: "🪪",
      palabras: [
        "dni", "pasaporte", "carnet", "tarjeta", "libro de familia", "seguro", "billete", "reserva", "entrada", "llave", "cartera",
        "dinero", "efectivo", "cargador", "movil", "telefono", "tablet", "ordenador", "portatil", "auriculares", "bateria",
        "powerbank", "cable", "adaptador", "enchufe", "camara",
      ],
    },
    { id: "otros", nombre: "Otros", icono: "📦", palabras: [] },
  ],
  tarea: [
    {
      id: "antes",
      nombre: "Antes del viaje",
      icono: "🗓️",
      palabras: ["reservar", "reserva", "comprar", "pedir", "renovar", "confirmar", "imprimir", "check in", "checkin", "revisar", "lavar", "cita", "avisar", "recoger", "cambiar"],
    },
    {
      id: "salida",
      nombre: "Al salir de casa",
      icono: "🚪",
      palabras: ["cerrar", "apagar", "desenchufar", "basura", "regar", "persiana", "ventana", "gas", "agua", "luz", "nevera", "alarma", "llave", "termostato", "calefaccion"],
    },
    { id: "otros", nombre: "Otras", icono: "📌", palabras: [] },
  ],
};

export const LISTAS: Record<ListaViaje, { nombre: string; icono: string; hecho: string; marcar: string; desmarcar: string; vacio: string; placeholder: string }> = {
  llevar: {
    nombre: "Qué llevar",
    icono: "🧳",
    hecho: "en la maleta",
    marcar: "Marcar como metido en la maleta",
    desmarcar: "Sacar de la maleta",
    vacio: "Todavía no habéis apuntado nada que llevar.",
    placeholder: "Bañera de la niña, trona y pijamas",
  },
  tarea: {
    nombre: "Tareas",
    icono: "✅",
    hecho: "hechas",
    marcar: "Marcar como hecha",
    desmarcar: "Marcar como pendiente",
    vacio: "No hay tareas. Apunta lo que tengáis que hacer antes de salir.",
    placeholder: "Reservar hotel, regar las plantas",
  },
};

/** Ideas de un toque para no olvidar nada, viajando con un bebé */
export const SUGERENCIAS: Record<ListaViaje, { nombre: string; categoria: string }[]> = {
  llevar: [
    { nombre: "Bañera de la niña", categoria: "bebe" },
    { nombre: "Trona", categoria: "bebe" },
    { nombre: "Cuna de viaje", categoria: "bebe" },
    { nombre: "Carrito", categoria: "bebe" },
    { nombre: "Silla del coche", categoria: "bebe" },
    { nombre: "Pañales", categoria: "bebe" },
    { nombre: "Toallitas", categoria: "bebe" },
    { nombre: "Chupetes", categoria: "bebe" },
    { nombre: "Biberones", categoria: "bebe" },
    { nombre: "Termómetro", categoria: "bebe" },
    { nombre: "Juguetes", categoria: "bebe" },
    { nombre: "Bodies", categoria: "ropa" },
    { nombre: "Pijamas", categoria: "ropa" },
    { nombre: "Calcetines", categoria: "ropa" },
    { nombre: "Chaqueta", categoria: "ropa" },
    { nombre: "Potitos", categoria: "comida" },
    { nombre: "Agua", categoria: "comida" },
    { nombre: "Cepillo de dientes", categoria: "aseo" },
    { nombre: "Protector solar", categoria: "aseo" },
    { nombre: "Medicinas", categoria: "aseo" },
    { nombre: "DNI", categoria: "papeles" },
    { nombre: "Tarjeta sanitaria", categoria: "papeles" },
    { nombre: "Cargadores", categoria: "papeles" },
  ],
  tarea: [
    { nombre: "Reservar alojamiento", categoria: "antes" },
    { nombre: "Revisar el coche", categoria: "antes" },
    { nombre: "Poner lavadoras", categoria: "antes" },
    { nombre: "Vaciar la nevera", categoria: "antes" },
    { nombre: "Sacar la basura", categoria: "salida" },
    { nombre: "Regar las plantas", categoria: "salida" },
    { nombre: "Bajar las persianas", categoria: "salida" },
    { nombre: "Cerrar el gas y el agua", categoria: "salida" },
  ],
};

export const esLista = (v: unknown): v is ListaViaje => v === "llevar" || v === "tarea";

export const categoriaDe = (lista: ListaViaje, id: string) =>
  CATEGORIAS_VIAJE[lista].find((c) => c.id === id) ?? CATEGORIAS_VIAJE[lista][CATEGORIAS_VIAJE[lista].length - 1];

/** Adivina la sección por palabras clave («bañera de la niña» → Bebé). Si no sabe, «otros». */
export function adivinarCategoria(lista: ListaViaje, nombre: string): string {
  const texto = ` ${normalizar(nombre)} `;
  for (const c of CATEGORIAS_VIAJE[lista]) {
    // Cada palabra se busca al principio de una palabra del texto, admitiendo plurales («pañales», «calcetines»)
    if (c.palabras.some((p) => texto.includes(` ${normalizar(p)}`))) return c.id;
  }
  return "otros";
}

/** «aceite, sal y leche» → ["Aceite", "Sal", "Leche"] (sin repetir) */
export function separarNombres(texto: string): string[] {
  const nombres = texto
    .split(/\s*(?:,|;|\sy\s|\n)\s*/i)
    .map((n) => n.trim())
    .filter(Boolean)
    .map((n) => n.charAt(0).toUpperCase() + n.slice(1, 80));
  return [...new Map(nombres.map((n) => [normalizar(n), n])).values()];
}

/** «Madrid → Valencia» */
export const ruta = (v: Pick<Viaje, "origen" | "destino">) => `${v.origen} → ${v.destino}`;

/** «5 dic – 8 dic», «5 dic» o null */
const fmtCorto = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "UTC" });
const corto = (f: string) => {
  const [y, m, d] = f.split("-").map(Number);
  return fmtCorto.format(new Date(Date.UTC(y, m - 1, d))).replace(".", "");
};
export function fechasViaje(v: Pick<Viaje, "fechaIda" | "fechaVuelta">): string | null {
  if (v.fechaIda && v.fechaVuelta && v.fechaVuelta !== v.fechaIda) return `${corto(v.fechaIda)} – ${corto(v.fechaVuelta)}`;
  if (v.fechaIda) return corto(v.fechaIda);
  if (v.fechaVuelta) return `vuelta el ${corto(v.fechaVuelta)}`;
  return null;
}

/** Un viaje ha pasado cuando su última fecha conocida es anterior a hoy */
export function yaPasado(v: Pick<Viaje, "fechaIda" | "fechaVuelta">, hoy = fechaMadrid()): boolean {
  const fin = v.fechaVuelta ?? v.fechaIda;
  return !!fin && fin < hoy;
}

/** «Faltan 3 días», «Es mañana», «Estáis de viaje»… */
export function cuentaAtras(v: Pick<Viaje, "fechaIda" | "fechaVuelta">, hoy = fechaMadrid()): string | null {
  if (!v.fechaIda) return null;
  const dias = Math.round((Date.parse(v.fechaIda) - Date.parse(hoy)) / 86_400_000);
  if (dias > 1) return `Faltan ${dias} días`;
  if (dias === 1) return "Es mañana";
  if (dias === 0) return "Es hoy";
  if (!yaPasado(v, hoy)) return "Estáis de viaje";
  return null;
}

export type Progreso = { total: number; hechos: number };
export type ViajeConProgreso = Viaje & { llevar: Progreso; tarea: Progreso };

/** Viajes del hogar con su progreso: próximos (por fecha) y pasados (el más reciente primero) */
export async function viajesDe(hogarId: string) {
  const viajes = await db.select().from(viaje).where(eq(viaje.hogarId, hogarId)).orderBy(asc(viaje.fechaIda), asc(viaje.createdAt));
  const elementos = viajes.length
    ? await db
        .select({ viajeId: elementoViaje.viajeId, lista: elementoViaje.lista, hechoEn: elementoViaje.hechoEn })
        .from(elementoViaje)
        .where(inArray(elementoViaje.viajeId, viajes.map((v) => v.id)))
    : [];
  const conProgreso: ViajeConProgreso[] = viajes.map((v) => ({ ...v, llevar: { total: 0, hechos: 0 }, tarea: { total: 0, hechos: 0 } }));
  const porId = new Map(conProgreso.map((v) => [v.id, v]));
  for (const e of elementos) {
    const p = porId.get(e.viajeId)?.[e.lista];
    if (!p) continue;
    p.total++;
    if (e.hechoEn) p.hechos++;
  }
  const hoy = fechaMadrid();
  // Sin fecha van detrás de los que tienen fecha
  const proximos = conProgreso
    .filter((v) => !yaPasado(v, hoy))
    .sort((a, b) => (a.fechaIda ?? "9999").localeCompare(b.fechaIda ?? "9999") || a.createdAt.getTime() - b.createdAt.getTime());
  const pasados = conProgreso.filter((v) => yaPasado(v, hoy)).reverse();
  return { proximos, pasados };
}

export async function viajeDelHogar(hogarId: string, id: string) {
  const [v] = await db.select().from(viaje).where(and(eq(viaje.id, id), eq(viaje.hogarId, hogarId)));
  return v ?? null;
}

export async function elementosDe(viajeId: string): Promise<ElementoViaje[]> {
  return db.select().from(elementoViaje).where(eq(elementoViaje.viajeId, viajeId)).orderBy(asc(elementoViaje.createdAt));
}

/** Copia las dos listas de otro viaje, todo sin marcar */
export async function copiarListas(hogarId: string, desdeId: string, haciaId: string, usuarioId: string) {
  const origen = await viajeDelHogar(hogarId, desdeId);
  if (!origen) return 0;
  const elementos = await elementosDe(origen.id);
  if (!elementos.length) return 0;
  const ahora = new Date();
  await db.insert(elementoViaje).values(
    elementos.map((e) => ({
      viajeId: haciaId,
      hogarId,
      lista: e.lista,
      categoria: e.categoria,
      nombre: e.nombre,
      cantidad: e.cantidad,
      creadoPor: usuarioId,
      createdAt: ahora,
      updatedAt: ahora,
    })),
  );
  return elementos.length;
}
