import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
const env = process.env;
export default async function api(req: Request) {
  const reply = (data: unknown, status = 200) =>
    Response.json(data, { status });
  if (req.method !== "POST") return reply({}, 405);
  try {
    const db = createClient(
      env.VITE_SUPABASE_URL!,
      env.SUPABASE_SERVICE_ROLE_KEY!,
    );
    const action = new URL(req.url).searchParams.get("a");
    if (action === "contact") {
      const { nombre, email, mensaje } = await req.json();
      if (
        ![nombre, email, mensaje].every(
          (x) => typeof x === "string" && x.trim() && x.length <= 3000,
        ) ||
        !/^\S+@\S+\.\S+$/.test(email)
      )
        return reply({}, 400);
      await db
        .from("items")
        .insert({ kind: "Mensaje", data: { nombre, email, mensaje } })
        .throwOnError();
      return reply({});
    }
    if (action === "hook") {
      const stripe = new Stripe(env.STRIPE_SECRET_KEY!);
      const event = stripe.webhooks.constructEvent(
        await req.text(),
        req.headers.get("stripe-signature")!,
        env.STRIPE_WEBHOOK_SECRET!,
      );
      if (
        [
          "checkout.session.completed",
          "checkout.session.async_payment_succeeded",
        ].includes(event.type)
      ) {
        const s = event.data.object as Stripe.Checkout.Session;
        if (s.payment_status === "paid" && s.metadata?.app === "tecnobeto") {
          const owner = s.metadata.user;
          const data = {
            producto: s.metadata.product,
            nombre: s.metadata.name,
          };
          await db
            .from("items")
            .upsert(
              [
                {
                  id: s.id,
                  owner,
                  kind: "Venta",
                  data: {
                    ...data,
                    importe: s.amount_total,
                    moneda: s.currency,
                  },
                },
                {
                  id: "lic-" + s.id,
                  owner,
                  kind: "Licencia",
                  data: {
                    ...data,
                    clave: crypto.randomUUID(),
                    estado: "activa",
                  },
                },
              ],
              { ignoreDuplicates: true },
            )
            .throwOnError();
        }
      }
      return reply({});
    }
    const token = req.headers.get("Authorization")?.split(" ")[1];
    if (!token) return reply({}, 401);
    const {
      data: { user },
    } = await db.auth.getUser(token);
    if (!user?.email_confirmed_at) return reply({}, 403);
    const b = await req.json();
    if (action === "users" && user.app_metadata.role === "admin") {
      const admin = db.auth.admin;
      if (b.id && b.id !== user.id) {
        const result = b.remove
          ? await admin.deleteUser(b.id)
          : await admin.updateUserById(b.id, {
              ban_duration: b.ban ? "87600h" : "none",
            });
        if (result.error) throw result.error;
      } else if (b.email) {
        const result = await admin.inviteUserByEmail(b.email);
        if (result.error) throw result.error;
      }
      const list = await admin.listUsers({ perPage: 1000 });
      if (list.error) throw list.error;
      return reply(
        list.data.users.map(({ id, email, banned_until }) => ({
          id,
          email,
          banned_until,
        })),
      );
    }
    const { data: item } = await db
      .from("items")
      .select()
      .eq("id", b.id)
      .single()
      .throwOnError();
    if (action === "download" && item.kind === "Descarga") {
      const { data } = await db
        .from("items")
        .select()
        .eq("owner", user.id)
        .eq("kind", "Licencia")
        .contains("data", { producto: item.data.producto, estado: "activa" })
        .throwOnError();
      if (!data.length) return reply({}, 403);
      const link = await db.storage
        .from("pro")
        .createSignedUrl(item.data.archivo, 120);
      if (link.error) throw link.error;
      return reply({ url: link.data.signedUrl });
    }
    if (action !== "buy" || item.kind !== "Producto" || !item.data.priceId)
      return reply({}, 400);
    const stripe = new Stripe(env.STRIPE_SECRET_KEY!);
    let discounts;
    if (b.code) {
      const { data } = await db
        .from("items")
        .select()
        .eq("kind", "Cupón")
        .contains("data", { codigo: b.code })
        .single();
      if (!data?.data.promotionId) return reply({}, 400);
      discounts = [{ promotion_code: data.data.promotionId }];
    }
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [{ price: item.data.priceId, quantity: 1 }],
      discounts,
      metadata: {
        app: "tecnobeto",
        product: item.id,
        user: user.id,
        name: item.data.nombre,
      },
      success_url: env.SITE_URL + "/#Cuenta",
      cancel_url: env.SITE_URL + "/#Aplicaciones",
    });
    return reply({ url: session.url });
  } catch {
    return reply(
      {
        error: "Operación no disponible. Revisa los datos y la configuración.",
      },
      500,
    );
  }
}
