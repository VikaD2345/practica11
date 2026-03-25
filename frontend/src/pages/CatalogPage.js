import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { productsApi } from "../api";
import { useAuth } from "../context/AuthContext";

const FALLBACK = "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80";

export default function CatalogPage() {
  const { user, isSeller, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [form, setForm]           = useState({ title:"", category:"", description:"", price:"", image:"" });
  const [formErr, setFormErr]     = useState("");
  const [accessErr, setAccessErr] = useState("");

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    productsApi.getAll()
      .then((r) => setProducts(r.data))
      .catch((e) => { if (e.response?.status === 403) setAccessErr("Нет доступа к каталогу."); })
      .finally(() => setLoading(false));
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault(); setFormErr("");
    try {
      const r = await productsApi.create({ ...form, price: Number(form.price) });
      setProducts([...products, r.data]);
      setForm({ title:"", category:"", description:"", price:"", image:"" });
      setShowForm(false);
    } catch (err) { setFormErr(err.response?.data?.error || "Ошибка"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Удалить ноутбук?")) return;
    try { await productsApi.remove(id); setProducts(products.filter((p) => p.id !== id)); }
    catch (err) { alert(err.response?.data?.error || "Ошибка"); }
  };

  if (!user) return (
    <div style={s.gate}>
      <div style={s.gateIcon}>💻</div>
      <h2 style={s.gateTitle}>Каталог доступен только авторизованным</h2>
      <div style={s.gateBtns}>
        <Link to="/login"    style={s.gateBtn}>Войти</Link>
        <Link to="/register" style={{ ...s.gateBtn, background:"#4fc3f7" }}>Зарегистрироваться</Link>
      </div>
    </div>
  );

  if (loading)   return <div style={s.center}>Загрузка...</div>;
  if (accessErr) return <div style={{ ...s.center, color:"#c00" }}>{accessErr}</div>;

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Каталог ноутбуков</h1>
          <p style={s.sub}>{products.length} моделей • роль: <b>{user.role}</b></p>
        </div>
        {isSeller && (
          <button style={s.addBtn} onClick={() => setShowForm(!showForm)}>
            {showForm ? "✕ Отмена" : "+ Добавить ноутбук"}
          </button>
        )}
      </div>

      {showForm && isSeller && (
        <div style={s.formCard}>
          <h3 style={{ marginBottom:16, color:"#1a1a2e" }}>Новый ноутбук</h3>
          {formErr && <div style={s.err}>{formErr}</div>}
          <form onSubmit={handleCreate}>
            <div style={s.formGrid}>
              <input placeholder="Название"  value={form.title}       onChange={(e)=>setForm({...form,title:e.target.value})}       style={s.inp} required />
              <input placeholder="Категория" value={form.category}    onChange={(e)=>setForm({...form,category:e.target.value})}    style={s.inp} required />
              <input type="number" placeholder="Цена ₽" value={form.price} onChange={(e)=>setForm({...form,price:e.target.value})} style={s.inp} required min={1} />
              <input placeholder="URL фото (необязательно)" value={form.image} onChange={(e)=>setForm({...form,image:e.target.value})} style={s.inp} />
              <textarea placeholder="Описание" value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} style={{...s.inp,gridColumn:"1/-1",height:72,resize:"vertical"}} required />
            </div>
            <button type="submit" style={s.submit}>Добавить</button>
          </form>
        </div>
      )}

      <div style={s.grid}>
        {products.map((p) => (
          <div key={p.id} style={s.card}>
            <div style={s.imgWrap}>
              <img
                src={p.image || FALLBACK}
                alt={p.title}
                style={s.img}
                onError={(e) => { e.target.src = FALLBACK; }}
              />
              <span style={s.badge}>{p.category}</span>
            </div>
            <div style={s.cardBody}>
              <h3 style={s.pTitle}>{p.title}</h3>
              <p style={s.desc}>{p.description}</p>
              <div style={s.foot}>
                <span style={s.price}>{p.price.toLocaleString("ru-RU")} ₽</span>
                <div style={s.acts}>
                  <button style={s.viewBtn} onClick={() => navigate(`/products/${p.id}`)}>Подробнее</button>
                  {isAdmin && <button style={s.delBtn} onClick={() => handleDelete(p.id)}>🗑</button>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const s = {
  page:     { maxWidth:1200, margin:"0 auto", padding:"32px 24px" },
  center:   { textAlign:"center", marginTop:80, fontSize:18, color:"#888" },
  gate:     { textAlign:"center", marginTop:100, padding:24 },
  gateIcon: { fontSize:64, marginBottom:16 },
  gateTitle:{ fontSize:24, fontWeight:700, color:"#1a1a2e", marginBottom:24 },
  gateBtns: { display:"flex", gap:16, justifyContent:"center" },
  gateBtn:  { background:"#1a1a2e", color:"white", padding:"12px 28px", borderRadius:10, textDecoration:"none", fontWeight:700, fontSize:16 },
  header:   { display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 },
  title:    { fontSize:30, fontWeight:700, color:"#1a1a2e", margin:0 },
  sub:      { color:"#888", marginTop:6 },
  addBtn:   { background:"#1a1a2e", color:"white", border:"none", padding:"10px 22px", borderRadius:10, cursor:"pointer", fontWeight:600, fontSize:15 },
  formCard: { background:"white", borderRadius:16, padding:28, marginBottom:28, boxShadow:"0 2px 12px rgba(0,0,0,.08)" },
  formGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:14 },
  err:      { background:"#fee", color:"#c00", padding:"10px 14px", borderRadius:8, marginBottom:12, fontSize:14 },
  inp:      { padding:"10px 14px", border:"1px solid #ddd", borderRadius:8, fontSize:15, boxSizing:"border-box", width:"100%" },
  submit:   { background:"#4fc3f7", color:"white", border:"none", padding:"11px 28px", borderRadius:8, fontWeight:700, cursor:"pointer", fontSize:15 },
  grid:     { display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:28 },
  card:     { background:"white", borderRadius:20, overflow:"hidden", boxShadow:"0 4px 20px rgba(0,0,0,.08)", display:"flex", flexDirection:"column" },
  imgWrap:  { position:"relative", height:210, overflow:"hidden", background:"#e8ecf0" },
  img:      { width:"100%", height:"100%", objectFit:"cover", display:"block" },
  badge:    { position:"absolute", top:12, left:12, background:"rgba(26,26,46,.8)", backdropFilter:"blur(4px)", color:"white", padding:"4px 12px", borderRadius:20, fontSize:12, fontWeight:700 },
  cardBody: { padding:"20px 22px 22px", display:"flex", flexDirection:"column", flex:1 },
  pTitle:   { fontSize:17, fontWeight:700, color:"#1a1a2e", margin:"0 0 8px", lineHeight:1.3 },
  desc:     { color:"#777", fontSize:13, lineHeight:1.6, flex:1, marginBottom:16 },
  foot:     { display:"flex", justifyContent:"space-between", alignItems:"center" },
  price:    { fontSize:20, fontWeight:800, color:"#1a1a2e" },
  acts:     { display:"flex", gap:8 },
  viewBtn:  { background:"#1a1a2e", color:"white", border:"none", padding:"8px 16px", borderRadius:8, cursor:"pointer", fontSize:13, fontWeight:600 },
  delBtn:   { background:"#fee", border:"none", padding:"8px 10px", borderRadius:8, cursor:"pointer", fontSize:16 },
};
