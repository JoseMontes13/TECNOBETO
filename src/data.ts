import { createClient } from "@supabase/supabase-js";
import {
  Globe,
  Monitor,
  Smartphone,
  Bot,
  BrainCircuit,
  Gamepad2,
  Database,
  Headphones,
  Blocks,
} from "lucide-react";
const env = import.meta.env;
export const db =
  env.VITE_SUPABASE_URL && env.VITE_SUPABASE_KEY
    ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_KEY)
    : null;
export const nav = [
  "Inicio",
  "Aplicaciones",
  "Servicios",
  "Inteligencia artificial",
  "Proyectos",
  "Blog",
  "Descargas",
  "Nosotros",
  "Contacto",
];
export const icons = [
  Globe,
  Monitor,
  Smartphone,
  Bot,
  BrainCircuit,
  Gamepad2,
  Database,
  Headphones,
  Blocks,
];
export const services = [
  ["Desarrollo web", "Sitios y tiendas adaptados a cualquier pantalla."],
  ["Aplicaciones de escritorio", "Software para tus procesos de trabajo."],
  ["Aplicaciones móviles", "Experiencias para teléfonos y tabletas."],
  [
    "Automatización con Python",
    "Procesamiento de archivos e informes recurrentes.",
  ],
  ["Inteligencia artificial", "Análisis de texto e imágenes."],
  ["Videojuegos", "Prototipos y experiencias interactivas."],
  ["Bases de datos", "Modelado de datos y consultas."],
  ["Soporte técnico", "Diagnóstico y solución de incidencias."],
  ["Soluciones personalizadas", "Integración de herramientas para tu negocio."],
];
export const ai = [
  "Traductores inteligentes",
  "Generadores de contenido",
  "Automatización de tareas",
  "Reconocimiento de imágenes",
  "Herramientas OCR",
  "Asistentes virtuales",
];
export const categories: Record<string, string[]> = {
  Proyecto: [
    "Software",
    "Páginas web",
    "Aplicaciones móviles",
    "Videojuegos",
    "Inteligencia artificial",
  ],
  Blog: [
    "Noticias de tecnología",
    "Programación",
    "Inteligencia artificial",
    "Tutoriales",
    "Software",
    "Hardware",
    "Ciberseguridad",
  ],
  Descarga: [
    "Aplicaciones gratuitas",
    "Versiones DEMO",
    "Actualizaciones",
    "Manuales de usuario",
    "Instaladores para Windows",
    "Recursos para desarrolladores",
  ],
};
export const fields: Record<string, string> = {
  Producto:
    "nombre descripcion funciones logo capturas requisitos version precio priceId demo historial",
  Blog: "nombre categoria descripcion texto imagen destacado",
  Proyecto: "nombre categoria descripcion imagen tecnologias estado github",
  Descarga:
    "nombre categoria url version tamaño fecha sistema producto archivo",
  Empresa:
    "soporte whatsapp Facebook Instagram YouTube GitHub privacidad terminos reembolsos",
  Cupón: "codigo promotionId",
  Mensaje: "nombre email mensaje",
  Licencia: "nombre producto clave estado",
  Venta: "nombre producto importe moneda",
};
export type Item = {
  id: string;
  kind: string;
  data: Record<string, string>;
  owner?: string;
  created?: string;
};
export async function api(action: string, body: object = {}) {
  const token = (await db?.auth.getSession())?.data.session?.access_token;
  const res = await fetch("/.netlify/functions/api?a=" + action, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + (token || ""),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok || !res.headers.get("content-type")?.includes("json"))
    throw Error(
      "Operación no disponible. Comprueba los datos y la conexión al servidor.",
    );
  return res.json();
}
export function safe(url: string) {
  return /^https:\/\//i.test(url) ? url : undefined;
}
