import { useEffect, useState } from "react";
import { Download } from "lucide-react";

function DriveDownload() {
  return (
    <a
      className="btn shrink-0"
      href="https://drive.google.com/drive/folders/126pnWL_5zolFXW2hSPVfiwclFaArt1fk?usp=sharing"
      target="_blank"
      rel="noopener noreferrer"
    >
      <Download size={18} /> Descargar en Drive
    </a>
  );
}
import { createRoot } from "react-dom/client";
import { motion } from "framer-motion";
import {
  Search,
  Sun,
  Moon,
  UserRound,
  Menu,
  ArrowRight,
  Layers,
  Languages,
  ChevronRight,
  MessageCircle,
  Code2,
  ScanText,
  Boxes,
  Sparkles,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import {
  nav,
  services,
  icons,
  ai,
  db,
  api,
  safe,
  categories,
  type Item,
} from "./data";
import { Login, Admin } from "./Account";
import local from "./local.json";
import Chip from "./Chip";
import "@fontsource-variable/inter";
import "@fontsource/orbitron/latin-800.css";
import "./style.css";
const route = () => {
  try {
    return decodeURIComponent(location.hash.slice(1)) || "Inicio";
  } catch {
    return "404";
  }
};
function App() {
  const [path, go] = useState(route),
    [menu, toggle] = useState(false),
    [light, theme] = useState(localStorage.theme === "light");
  const [page, id] = path.split("/");
  const [items, save] = useState<Item[]>(db ? [] : (local as Item[])),
    [user, login] = useState<User | null>(null),
    [reset, recover] = useState(location.hash.includes("type=recovery"));
  const [filter, set] = useState("Todos"),
    [q, query] = useState(""),
    [status, say] = useState(""),
    [loading, wait] = useState(!!db);
  const admin = user?.app_metadata.role === "admin";
  useEffect(() => {
    const change = () => {
      go(route());
      toggle(false);
      set("Todos");
      query("");
      say("");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    db?.auth.onAuthStateChange((event, s) => {
      login(s?.user || null);
      if (event === "PASSWORD_RECOVERY") {
        recover(true);
        location.hash = "Cuenta";
      } else if (!location.hash || location.hash.includes("access_token="))
        go(route());
      if (!s) recover(false);
      if (event === "SIGNED_IN" && location.hash === "") go("Cuenta");
    });
    return () => window.removeEventListener("hashchange", change);
  }, []);
  async function load() {
    if (!db) return;
    const { data, error } = await db
      .from("items")
      .select()
      .order("created", { ascending: false });
    wait(false);
    if (error) say("No se pudo cargar el contenido. " + error.message);
    else save(data);
  }
  useEffect(() => {
    load();
  }, [user, page]);
  const group = (kind: string) => items.filter((x) => x.kind === kind);
  const company = group("Empresa")[0]?.data || {};
  const home = page === "Inicio";
  const match = (s: string) => s.toLowerCase().includes(q.trim().toLowerCase());
  async function redirect(action: string, x: Item) {
    if (!user) {
      location.hash = "Cuenta";
      return;
    }
    try {
      const code =
        action === "buy" && confirm("¿Tienes un cupón de descuento?")
          ? prompt("Código")
          : null;
      const { url } = await api(action, { id: x.id, code });
      if (safe(url)) location.assign(url);
    } catch (e) {
      alert(e);
    }
  }
  function card(x: Item, detail = false) {
    const d = x.data,
      product = x.kind === "Producto",
      post = x.kind === "Blog";
    const href = "#" + (post ? "Artículo" : x.kind) + "/" + x.id;
    return (
      <article key={x.id} className={product ? "product" : ""}>
        {product &&
          (safe(d.logo) ? (
            <img src={d.logo} alt="" />
          ) : (
            <div className="appicon">
              <Languages size={47} />
            </div>
          ))}
        <div className="grow">
          {(safe(d.imagen) || d.imagen === "/tb.svg") && (
            <img src={d.imagen} alt={d.nombre} />
          )}
          <small>
            {d.categoria} {d.destacado === "sí" && "· Destacado"}
          </small>
          <h3>{d.nombre}</h3>
          <p>{d.descripcion}</p>
          {d.funciones?.split(",").map((f) => (
            <span className="tag" key={f}>
              {f}
            </span>
          ))}
          {product && detail && (
            <>
              {d.capturas
                ?.split(",")
                .filter(safe)
                .map((s) => (
                  <img key={s} src={s} alt={"Captura de " + d.nombre} />
                ))}
              {Object.entries({
                Versión: d.version,
                Requisitos: d.requisitos,
                Precio: d.precio,
                Actualizaciones: d.historial,
              }).map(([k, v]) => (
                <p key={k}>
                  {k} · {v || "Por confirmar"}
                </p>
              ))}
              {safe(d.demo) ? (
                <a className="btn" href={d.demo}>
                  Descargar DEMO
                </a>
              ) : x.id !== "byte" ? (
                <p>DEMO pendiente de publicación</p>
              ) : null}
              {d.priceId && d.precio ? (
                <button className="btn" onClick={() => redirect("buy", x)}>
                  Comprar PRO · {d.precio}
                </button>
              ) : (
                <a className="btn" href={"#Contacto/" + x.id}>
                  Consultar disponibilidad PRO
                </a>
              )}
            </>
          )}
          {post && detail && (
            <>
              <p>{d.texto}</p>
              <a
                href={
                  "https://www.facebook.com/sharer/sharer.php?u=" +
                  encodeURIComponent(location.href)
                }
              >
                Facebook
              </a>{" "}
              ·{" "}
              <a
                href={
                  "https://wa.me/?text=" + encodeURIComponent(location.href)
                }
              >
                WhatsApp
              </a>{" "}
              ·{" "}
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(location.href);
                    alert("Enlace copiado");
                  } catch {
                    prompt("Enlace", location.href);
                  }
                }}
              >
                Copiar enlace
              </button>
            </>
          )}
          {x.kind === "Proyecto" && (
            <p>
              {d.tecnologias} · {d.estado}{" "}
              {safe(d.github) && <a href={d.github}>GitHub</a>}
            </p>
          )}
          {x.id === "byte-drive" ? (
            <DriveDownload />
          ) : (
            x.kind === "Descarga" && (
              <>
                <p>{[d.version, d.tamaño, d.fecha, d.sistema].join(" · ")}</p>
                {d.producto ? (
                  <button onClick={() => redirect("download", x)}>
                    Descargar PRO
                  </button>
                ) : (
                  safe(d.url) && <a href={d.url}>Descargar</a>
                )}
              </>
            )
          )}
          {x.kind === "Venta" && (
            <p>
              {x.created?.slice(0, 10)} · {d.importe} unidades mínimas de{" "}
              {d.moneda}
            </p>
          )}
          {x.kind === "Licencia" && (
            <p>
              {d.clave} · {d.estado}
            </p>
          )}
        </div>
        {product && x.id === "byte" && <DriveDownload />}
        {!detail && (product || post) && (
          <a className="btn outlineBtn" href={href}>
            {product ? "Ver aplicación" : "Leer artículo"}{" "}
            <ArrowRight size={17} />
          </a>
        )}
      </article>
    );
  }
  function catalog(kind: string) {
    const rows = group(kind).filter(
      (x) =>
        (filter === "Todos" || x.data.categoria === filter) &&
        match(Object.values(x.data).join(" ")),
    );
    if (
      kind === "Descarga" &&
      filter === "Todos" &&
      match("ByteTranslate Google Drive")
    ) {
      rows.unshift({
        id: "byte-drive",
        kind,
        data: { nombre: "ByteTranslate" },
      });
    }
    return (
      <>
        {categories[kind] && (
          <>
            <input
              type="search"
              placeholder="Buscar…"
              value={q}
              onChange={(e) => query(e.target.value)}
            />
            {["Todos", ...categories[kind]].map((c) => (
              <button
                className={filter === c ? "active" : ""}
                key={c}
                onClick={() => set(c)}
              >
                {c}
              </button>
            ))}
          </>
        )}
        {rows.length ? (
          rows
            .sort(
              (a, b) =>
                Number(b.data.destacado === "sí") -
                Number(a.data.destacado === "sí"),
            )
            .map((x) => card(x))
        ) : (
          <p>Sin publicaciones en esta categoría.</p>
        )}
      </>
    );
  }
  const error = (
    <>
      <h2>404 · Página no encontrada</h2>
      <a href="#Inicio">Volver al inicio</a>
    </>
  );
  function body() {
    switch (page) {
      case "Inicio":
        return (
          <>
            <section className="hero">
              <Chip />
              <div className="copy">
                <small>
                  <i /> Tecnología que transforma tu mundo
                </small>
                <h1>
                  TECNO<b>BETO</b>
                </h1>
                <p>Innovación, software y tecnología sin límites</p>
                <div className="flex gap-4 flex-wrap">
                  <a className="btn" href="#Aplicaciones">
                    <Layers size={19} />
                    Explorar aplicaciones
                  </a>
                  <a className="btn outlineBtn" href="#Servicios">
                    Conocer nuestros servicios <ArrowRight size={18} />
                  </a>
                </div>
              </div>
            </section>
            <div className="heading">
              <h2>Productos destacados</h2>
              <a href="#Aplicaciones">
                Ver todas las aplicaciones <ChevronRight size={17} />
              </a>
            </div>
            {group("Producto")
              .slice(0, 3)
              .map((x) => card(x))}
            <h2>Novedades tecnológicas</h2>
            {group("Blog")
              .slice(0, 3)
              .map((x) => card(x))}
          </>
        );
      case "Aplicaciones":
        return catalog("Producto");
      case "Blog":
        return catalog("Blog");
      case "Descargas":
        return catalog("Descarga");
      case "Proyectos":
        return catalog("Proyecto");
      case "Producto":
      case "Artículo": {
        const row = items.find(
          (x) =>
            x.id === id && x.kind === (page === "Artículo" ? "Blog" : page),
        );
        return row ? card(row, true) : error;
      }
      case "Servicios":
      case "Inteligencia artificial": {
        const ia = page !== "Servicios";
        return (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {(ia ? ai.map((x) => [x, ""]) : services).map(
                ([title, desc], n) => {
                  const Icon = ia
                    ? [
                        Languages,
                        Sparkles,
                        Boxes,
                        ScanText,
                        Code2,
                        MessageCircle,
                      ][n]
                    : icons[n];
                  return (
                    <motion.article
                      initial={{ opacity: 0.3, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      key={title}
                    >
                      <Icon color="#288aff" />
                      <h3>{title}</h3>
                      <p>{desc}</p>
                      <a href={"#Contacto/" + title}>Solicitar cotización →</a>
                    </motion.article>
                  );
                },
              )}
            </div>
            {ia && (
              <>
                <h2>Próximos lanzamientos</h2>
                <p>Sin fechas anunciadas.</p>
              </>
            )}
          </>
        );
      }
      case "Buscar":
        return (
          <>
            <input
              autoFocus
              placeholder="Buscar en TECNOBETO"
              onChange={(e) => query(e.target.value)}
            />
            {[...nav, ...services.map((x) => x[0]), ...ai]
              .filter(match)
              .map((x) => (
                <a
                  className="block py-2"
                  key={x}
                  href={
                    "#" +
                    (nav.includes(x) ? x : ai.includes(x) ? nav[3] : nav[2])
                  }
                >
                  {x}
                </a>
              ))}
            {items
              .filter(
                (x) =>
                  ["Producto", "Blog", "Proyecto", "Descarga"].includes(
                    x.kind,
                  ) && match(Object.values(x.data).join(" ")),
              )
              .map((x) => card(x))}
          </>
        );
      case "Nosotros":
        return (
          <>
            <p>
              En TECNOBETO desarrollamos software y soluciones digitales.
              Combinamos desarrollo web, automatización e inteligencia
              artificial para resolver tareas cotidianas como traducir texto
              desde una captura de pantalla.
            </p>
            <a href="#Servicios">Conoce nuestros servicios →</a>
          </>
        );
      case "Cuenta":
        return (
          <>
            <Login key={String(reset)} user={user} reset={reset} />
            {admin && <a href="#Administración">Administración →</a>}
            {user &&
              ["Venta", "Licencia", "Descarga"].map((kind, i) => (
                <div key={kind}>
                  <h3>
                    {
                      [
                        "Historial de compras",
                        "Aplicaciones y licencias",
                        "Descargas disponibles",
                      ][i]
                    }
                  </h3>
                  {group(kind)
                    .filter((x) =>
                      kind === "Descarga"
                        ? !x.data.producto ||
                          group("Licencia").some(
                            (l) =>
                              l.owner === user.id &&
                              l.data.producto === x.data.producto &&
                              l.data.estado === "activa",
                          )
                        : x.owner === user.id,
                    )
                    .map((x) => card(x))}
                </div>
              ))}
          </>
        );
      case "Administración":
        return admin ? (
          <Admin items={items} reload={load} uid={user!.id} />
        ) : (
          error
        );
      case "Contacto":
        return (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              try {
                say("Enviando…");
                await api("contact", Object.fromEntries(new FormData(form)));
                form.reset();
                say("Mensaje enviado.");
              } catch (e) {
                say(String(e));
              }
            }}
          >
            {company.soporte && (
              <a href={"mailto:" + company.soporte}>{company.soporte}</a>
            )}
            <input required name="nombre" placeholder="Nombre" />
            <input
              required
              name="email"
              type="email"
              placeholder="Correo electrónico"
            />
            <textarea
              required
              maxLength={3000}
              rows={6}
              name="mensaje"
              placeholder="¿Cómo podemos ayudarte?"
              defaultValue={
                id
                  ? "Solicito información sobre " +
                    (items.find((x) => x.id === id)?.data.nombre || id) +
                    ". "
                  : ""
              }
            />
            {db ? (
              <button className="btn">Enviar mensaje</button>
            ) : (
              <p>Envío pendiente de conectar el servidor.</p>
            )}
          </form>
        );
      case "Privacidad":
      case "Términos":
      case "Reembolsos":
        return (
          <p>
            {company[page === "Términos" ? "terminos" : page.toLowerCase()] ||
              "Documento pendiente de publicación."}
          </p>
        );
      default:
        return error;
    }
  }
  return (
    <div className={light ? "site day" : "site"}>
      <header>
        <div className="bar">
          <a className="brand" href="#Inicio">
            <img width="42" alt="" src="/tb.svg" />
            TECNO<b>BETO</b>
          </a>
          <nav className={menu ? "open" : ""}>
            {nav.map((x) => (
              <a
                key={x}
                onClick={() => toggle(false)}
                className={page === x ? "current" : ""}
                href={"#" + x}
              >
                {x}
              </a>
            ))}
          </nav>
          <a href="#Buscar" aria-label="Buscar">
            <Search />
          </a>
          <button
            aria-label="Cambiar tema"
            onClick={() => {
              localStorage.theme = light ? "dark" : "light";
              theme(!light);
            }}
          >
            {light ? <Moon /> : <Sun />}
          </button>
          <a className="account" href="#Cuenta" aria-label="Cuenta">
            <UserRound />
          </a>
          <button
            className="burger"
            aria-label="Menú"
            aria-expanded={menu}
            onClick={() => toggle(!menu)}
          >
            <Menu />
          </button>
        </div>
      </header>
      <motion.main
        key={path}
        initial={{ opacity: 0.4 }}
        animate={{ opacity: 1 }}
      >
        {!home && <h2>{page}</h2>}
        {loading ? "Cargando…" : body()}
        <p role="status">{status}</p>
      </motion.main>
      <footer>
        © TECNOBETO{" "}
        {["Privacidad", "Términos", "Reembolsos", "Contacto"].map((x) => (
          <a key={x} href={"#" + x}>
            {x}
          </a>
        ))}
        {["Facebook", "Instagram", "YouTube", "GitHub"].map(
          (x) =>
            safe(company[x]) && (
              <a key={x} href={company[x]}>
                {x}
              </a>
            ),
        )}
      </footer>
      {/^\d{8,15}$/.test(company.whatsapp) && (
        <a
          className="wa"
          aria-label="WhatsApp"
          href={"https://wa.me/" + company.whatsapp}
        >
          <MessageCircle />
        </a>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
