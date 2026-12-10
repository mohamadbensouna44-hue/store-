import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("orders");
  const json = (d, status = 200) =>
    new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json" } });

  if (req.method === "POST") {
    let o;
    try { o = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    if (!o || !o.name || !o.phone || !Array.isArray(o.items) || !o.items.length) return json({ error: "invalid" }, 400);
    const id = "ORD-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
    const clean = {
      id, date: new Date().toISOString(),
      name: String(o.name).slice(0, 100), phone: String(o.phone).slice(0, 30),
      wilaya: String(o.wilaya || "").slice(0, 60), carrier: String(o.carrier || "").slice(0, 60),
      deliveryType: String(o.deliveryType || "").slice(0, 30), deskAddress: String(o.deskAddress || "").slice(0, 200),
      address: String(o.address || "").slice(0, 400), note: String(o.note || "").slice(0, 500),
      items: o.items.slice(0, 50).map(i => ({ name: String(i.name).slice(0, 120), price: Number(i.price) || 0, quantity: Number(i.quantity) || 1 })),
      subtotal: Number(o.subtotal) || 0, shipping: Number(o.shipping) || 0, total: Number(o.total) || 0,
      paymentMethod: String(o.paymentMethod || "").slice(0, 60), status: "جديد",
    };
    await store.setJSON(id, clean);
    return json({ ok: true, id });
  }

  if (req.method === "GET") {
    const key = process.env.ADMIN_KEY;
    if (!key || req.headers.get("x-admin-key") !== key) return json({ error: "unauthorized" }, 401);
    const { blobs } = await store.list();
    const out = {};
    for (const b of blobs) out[b.key] = await store.get(b.key, { type: "json" });
    return json(out);
  }

  return json({ error: "method not allowed" }, 405);
};

export const config = { path: "/api/orders" };
