import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { productsApi } from "../api";
import { useAuth } from "../context/AuthContext";

const FALLBACK = "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80";

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isSeller, isAdmin } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form,    setForm]    = useState({});
  const [error,   setError]   = useState("");

  useEffect(() => {
    productsApi.getById(id)
      .then((r) => { setProduct(r.data); setForm(r.data); })
      .catch((e) => {
        if (e.response?.status === 401) navigate("/login");
        else if (e.response?.status === 403) setError("Нет доступа");
        else setError("Товар не найден");
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const r = await productsApi.update(id, { ...form, price: Number(form.price) });
      setProduct(r.data); setEditing(false);
    } catch (err) { setError(err.response?.data?.error || "Ошибка"); }
  };

  const handleDelete = async () => {
    if (!window.confirm("Удалить?")) return;
    try { await productsApi.remove(id); navigate("/"); }
    catch (err) { setError(err.response?.data?.error || "Ошибка"); }
  };

  if (loading) return <div style={s.center}>Загрузка...</div>;
  if (error && !product) return <div style={s.center}>{error}</div>;

  return (
    <div style={s.page}>
      <button style={s.back} onClick={() => navigate("/")}>← Назад в каталог</button>

      <div style={s.layout}>
        {/* Левая колонка — фото */}
        <div style={s.imgCol}>
          <img
            src={product?.image || FALLBACK}
            alt={product?.title}
            style={s.img}
            onError={(e) => { e.target.src = FALLBACK; }}
          />
        </div>

        {/* Правая колонка — инфо / форма */}
        <div style={s.infoCol}>
          {error && <div style={s.err}>{error}</div>}

          {editing ? (
            <form onSubmit={handleUpdate}>
              <h2 style={s.editTitle}>Редактирование</h2>
              {[
                { key:"title",       label:"Название",    type:"text" },
                { key:"category",    label:"Категория",   type:"text" },
                { key:"price",       label:"Цена (₽)",    type:"number" },
                { key:"image",       label:"URL фото",    type:"text" },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label style={s.label}>{label}</label>
                  <input type={type} value={form[key] || ""} onChange={(e)=>setForm({...form,[key]:e.target.value})} style={s.input} required={key !== "image"} />
                </div>
              ))}
              <label style={s.label}>Описание</label>
              <textarea value={form.description || ""} onChange={(e)=>setForm({...form,description:e.target.value})} style={{...s.input,height:90,resize:"vertical"}} required />
              <div style={s.row}>
                <button type="submit" style={s.saveBtn}>💾 Сохранить</button>
                <button type="button" style={s.cancelBtn} onClick={()=>setEditing(false)}>Отмена</button>
              </div>
            </form>
          ) : (
            <>
              <span style={s.badge}>{product.category}</span>
              <h1 style={s.title}>{product.title}</h1>
              <p style={s.price}>{product.price.toLocaleString("ru-RU")} ₽</p>
              <hr style={s.hr}/>
              <h3 style={s.specTitle}>Описание</h3>
              <p style={s.desc}>{product.description}</p>
              <hr style={s.hr}/>
              <p style={s.idTxt}>ID: <code style={s.code}>{product.id}</code></p>
              <div style={s.row}>
                {isSeller && <button style={s.editBtn} onClick={()=>setEditing(true)}>✏️ Редактировать</button>}
                {isAdmin   && <button style={s.delBtn}  onClick={handleDelete}>🗑 Удалить</button>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const s = {
  page:      { maxWidth:1000, margin:"0 auto", padding:"32px 24px" },
  center:    { textAlign:"center", marginTop:80, color:"#888", fontSize:18 },
  back:      { background:"none", border:"none", color:"#4fc3f7", fontSize:15, cursor:"pointer", marginBottom:24, padding:0, fontWeight:600 },
  layout:    { display:"grid", gridTemplateColumns:"1fr 1fr", gap:40, alignItems:"start" },
  imgCol:    { borderRadius:20, overflow:"hidden", background:"#e8ecf0", aspectRatio:"4/3" },
  img:       { width:"100%", height:"100%", objectFit:"cover", display:"block" },
  infoCol:   { background:"white", borderRadius:20, padding:36, boxShadow:"0 4px 24px rgba(0,0,0,.1)" },
  err:       { background:"#fee", color:"#c00", padding:"10px 14px", borderRadius:8, marginBottom:16, fontSize:14 },
  badge:     { display:"inline-block", background:"#e8f4fd", color:"#1a6fa0", padding:"5px 14px", borderRadius:20, fontSize:13, fontWeight:600, marginBottom:16 },
  title:     { fontSize:26, fontWeight:700, color:"#1a1a2e", margin:"0 0 12px", lineHeight:1.3 },
  price:     { fontSize:34, fontWeight:800, color:"#4fc3f7", margin:"0 0 20px" },
  hr:        { border:"none", borderTop:"1px solid #f0f0f0", margin:"16px 0" },
  specTitle: { fontSize:15, fontWeight:700, color:"#1a1a2e", marginBottom:8 },
  desc:      { color:"#555", lineHeight:1.7, fontSize:15 },
  idTxt:     { color:"#aaa", fontSize:12, marginTop:8 },
  code:      { background:"#f5f5f5", padding:"2px 6px", borderRadius:4 },
  row:       { display:"flex", gap:12, marginTop:24 },
  editBtn:   { background:"#1a1a2e", color:"white", border:"none", padding:"10px 22px", borderRadius:10, cursor:"pointer", fontWeight:600, fontSize:15 },
  delBtn:    { background:"#fee", color:"#c00", border:"none", padding:"10px 20px", borderRadius:10, cursor:"pointer", fontWeight:600, fontSize:15 },
  editTitle: { fontSize:20, fontWeight:700, color:"#1a1a2e", marginBottom:18 },
  label:     { display:"block", marginBottom:5, color:"#555", fontWeight:600, fontSize:14 },
  input:     { width:"100%", padding:"9px 13px", border:"1px solid #ddd", borderRadius:8, fontSize:15, marginBottom:14, boxSizing:"border-box" },
  saveBtn:   { background:"#4fc3f7", color:"white", border:"none", padding:"10px 22px", borderRadius:10, cursor:"pointer", fontWeight:600, fontSize:15 },
  cancelBtn: { background:"#f5f5f5", color:"#555", border:"none", padding:"10px 18px", borderRadius:10, cursor:"pointer", fontWeight:600, fontSize:15 },
};
