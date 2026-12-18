import { useState } from "react";
import { api, db, fields, categories, type Item } from "./data";
import type { User } from "@supabase/supabase-js";
export function Login({ user, reset }: { user: User | null; reset: boolean }) {
  const [mode, set] = useState(reset ? "Nueva contraseña" : "Iniciar sesión");
  const [msg, say] = useState("");
  if (!db) return <p>El acceso a cuentas requiere conectar Supabase.</p>;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const { email, password, nombre } = Object.fromEntries(
          new FormData(e.currentTarget),
        ) as Record<string, string>;
        say("Procesando…");
        try {
          const { error } = user
            ? await db!.auth.updateUser(
                reset ? { password } : { data: { nombre } },
              )
            : mode === "Registro"
              ? await db!.auth.signUp({ email, password })
              : mode === "Recuperar contraseña"
                ? await db!.auth.resetPasswordForEmail(email)
                : await db!.auth.signInWithPassword({ email, password });
          if (error) throw error;
          if (reset) location.reload();
          say(
            user
              ? "Cambios guardados"
              : mode === "Iniciar sesión"
                ? ""
                : "Revisa tu correo para continuar.",
          );
        } catch (e) {
          say((e as Error).message);
        }
      }}
    >
      {user ? (
        <>
          <p>{user.email}</p>
          {!reset && (
            <input
              name="nombre"
              placeholder="Nombre"
              defaultValue={user.user_metadata.nombre}
            />
          )}
        </>
      ) : (
        <input
          required
          type="email"
          name="email"
          placeholder="Correo electrónico"
        />
      )}
      {(!user || reset) && mode !== "Recuperar contraseña" && (
        <input
          required
          minLength={8}
          type="password"
          name="password"
          placeholder="Contraseña (mínimo 8 caracteres)"
        />
      )}
      <button className="btn">
        {user && !reset ? "Guardar perfil" : mode}
      </button>
      {user ? (
        <button type="button" onClick={() => db!.auth.signOut()}>
          Cerrar sesión
        </button>
      ) : (
        ["Iniciar sesión", "Registro", "Recuperar contraseña"]
          .filter((x) => x !== mode)
          .map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => {
                set(x);
                say("");
              }}
            >
              {x}
            </button>
          ))
      )}
      <p role="status">{msg}</p>
    </form>
  );
}
export function Admin({
  items,
  reload,
  uid,
}: {
  items: Item[];
  reload: () => void;
  uid: string;
}) {
  const [kind, set] = useState("Producto"),
    [edit, pick] = useState<Item>(),
    [users, list] = useState<User[]>([]);
  async function manage(body = {}) {
    try {
      list(await api("users", body));
    } catch (e) {
      alert(e);
    }
  }
  return (
    <>
      <select
        value={kind}
        onChange={(e) => {
          set(e.target.value);
          pick(undefined);
          if (e.target.value === "Usuarios") manage();
        }}
      >
        {[...Object.keys(fields), "Usuarios"].map((x) => (
          <option key={x} value={x}>
            {x}{" "}
            {x === "Usuarios"
              ? ""
              : "(" + items.filter((i) => i.kind === x).length + ")"}
          </option>
        ))}
      </select>
      {kind === "Usuarios" ? (
        <>
          <button
            onClick={() => {
              const email = prompt("Correo para invitación");
              if (email) manage({ email });
            }}
          >
            Invitar usuario
          </button>
          {users.map((u) => (
            <article key={u.id}>
              {u.email}{" "}
              {u.id !== uid && (
                <>
                  <button
                    onClick={() => manage({ id: u.id, ban: !u.banned_until })}
                  >
                    {u.banned_until ? "Desbloquear" : "Bloquear"}
                  </button>
                  <button
                    onClick={() =>
                      confirm("¿Eliminar cuenta definitivamente?") &&
                      manage({ id: u.id, remove: true })
                    }
                  >
                    Eliminar
                  </button>
                </>
              )}
            </article>
          ))}
        </>
      ) : (
        <>
          {items
            .filter((x) => x.kind === kind)
            .map((x) => (
              <article key={x.id}>
                {x.data.nombre || x.data.codigo || x.kind} · {x.id} ·{" "}
                {x.created?.slice(0, 10)}
                <button onClick={() => pick(x)}>Editar</button>
                <button
                  onClick={async () => {
                    if (confirm("¿Eliminar registro?")) {
                      const { error } = await db!
                        .from("items")
                        .delete()
                        .eq("id", x.id);
                      if (error) alert(error.message);
                      else {
                        pick(undefined);
                        reload();
                      }
                    }
                  }}
                >
                  Eliminar
                </button>
              </article>
            ))}
          <form
            key={edit?.id || kind}
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = Object.fromEntries(new FormData(form));
              const owner = data.owner || null;
              delete data.owner;
              const { error } = await db!
                .from("items")
                .upsert({
                  id:
                    edit?.id ||
                    (kind === "Empresa" ? "empresa" : crypto.randomUUID()),
                  kind,
                  data,
                  owner,
                });
              if (error) alert(error.message);
              else {
                form.reset();
                pick(undefined);
                reload();
                alert("Guardado");
              }
            }}
          >
            <h3>
              {edit ? "Editar" : "Agregar"} · {kind}
            </h3>
            {["Licencia", "Venta"].includes(kind) && (
              <input
                name="owner"
                required
                placeholder="UUID del usuario"
                defaultValue={edit?.owner}
              />
            )}
            {fields[kind].split(" ").map((k) => (
              <label key={k}>
                {k}
                {k === "categoria" ? (
                  <select name={k} defaultValue={edit?.data[k]}>
                    {categories[kind].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                ) : (
                  <textarea
                    name={k}
                    defaultValue={edit?.data[k]}
                    rows={k === "texto" ? 8 : 1}
                  />
                )}
              </label>
            ))}
            <button className="btn">Guardar</button>
            <button type="reset" onClick={() => pick(undefined)}>
              Limpiar
            </button>
          </form>
        </>
      )}
    </>
  );
}
