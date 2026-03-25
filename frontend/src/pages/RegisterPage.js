import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLES = [
  { value:"user",   label:"👤 Пользователь", desc:"Просмотр каталога" },
  { value:"seller", label:"🛍 Продавец",      desc:"Добавление и редактирование товаров" },
  { value:"admin",  label:"👑 Администратор", desc:"Полный доступ + управление пользователями" },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email:"", first_name:"", last_name:"", password:"", role:"user" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      // ✅ Передаём role отдельным аргументом
      await register(form.email, form.first_name, form.last_name, form.password, form.role);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Ошибка регистрации");
    } finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <h2 style={s.title}>Регистрация</h2>
        {error && <div style={s.err}>{error}</div>}
        <form onSubmit={submit}>
          <div style={s.row2}>
            <div>
              <label style={s.label}>Имя</label>
              <input name="first_name" value={form.first_name} onChange={handle} style={s.input} placeholder="Иван" required />
            </div>
            <div>
              <label style={s.label}>Фамилия</label>
              <input name="last_name" value={form.last_name} onChange={handle} style={s.input} placeholder="Иванов" required />
            </div>
          </div>

          <label style={s.label}>Email</label>
          <input name="email" type="email" value={form.email} onChange={handle} style={s.input} placeholder="you@mail.com" required />

          <label style={s.label}>Пароль</label>
          <input name="password" type="password" value={form.password} onChange={handle} style={s.input} placeholder="Минимум 6 символов" required minLength={6} />

          {/* Выбор роли — карточки */}
          <label style={s.label}>Роль</label>
          <div style={s.roleGrid}>
            {ROLES.map((r) => (
              <div
                key={r.value}
                onClick={() => setForm({ ...form, role: r.value })}
                style={{
                  ...s.roleCard,
                  ...(form.role === r.value ? s.roleCardActive : {}),
                }}
              >
                <div style={s.roleEmoji}>{r.label}</div>
                <div style={s.roleDesc}>{r.desc}</div>
              </div>
            ))}
          </div>

          <button type="submit" style={s.btn} disabled={loading}>
            {loading ? "Создаём аккаунт..." : "Зарегистрироваться"}
          </button>
        </form>
        <p style={s.foot}>Есть аккаунт? <Link to="/login" style={s.a}>Войти</Link></p>
      </div>
    </div>
  );
}

const s = {
  page:          { minHeight:"100vh", background:"#f0f4f8", display:"flex", alignItems:"center", justifyContent:"center", padding:24 },
  card:          { background:"white", borderRadius:16, padding:"36px 44px", width:460, boxShadow:"0 4px 24px rgba(0,0,0,.1)" },
  title:         { textAlign:"center", marginBottom:22, color:"#1a1a2e", fontSize:24, fontWeight:700 },
  err:           { background:"#fee", color:"#c00", padding:"10px 14px", borderRadius:8, marginBottom:16, fontSize:14 },
  row2:          { display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:0 },
  label:         { display:"block", marginBottom:6, marginTop:14, color:"#555", fontWeight:600, fontSize:14 },
  input:         { width:"100%", padding:"10px 14px", border:"1px solid #ddd", borderRadius:8, fontSize:15, boxSizing:"border-box" },
  roleGrid:      { display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginTop:6, marginBottom:20 },
  roleCard:      { border:"2px solid #e8e8e8", borderRadius:12, padding:"14px 10px", textAlign:"center", cursor:"pointer", transition:"all .15s" },
  roleCardActive:{ border:"2px solid #4fc3f7", background:"#f0f9ff" },
  roleEmoji:     { fontSize:14, fontWeight:700, color:"#1a1a2e", marginBottom:6 },
  roleDesc:      { fontSize:11, color:"#888", lineHeight:1.4 },
  btn:           { width:"100%", padding:12, background:"#1a1a2e", color:"white", border:"none", borderRadius:8, fontSize:16, fontWeight:600, cursor:"pointer", marginTop:4 },
  foot:          { textAlign:"center", marginTop:18, color:"#888", fontSize:14 },
  a:             { color:"#4fc3f7", fontWeight:600 },
};
