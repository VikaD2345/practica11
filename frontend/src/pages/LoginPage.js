import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form, setForm]     = useState({ email: "", password: "" });
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try { await login(form.email, form.password); navigate("/"); }
    catch (err) { setError(err.response?.data?.error || "Ошибка входа"); }
    finally { setLoading(false); }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <h2 style={s.title}>Вход в аккаунт</h2>
        <p style={s.hint}>
          Тест-аккаунты после регистрации:<br/>
          При регистрации роль <b>user</b>. Чтобы получить <b>seller</b> или <b>admin</b> —
          передай поле <code>"role":"seller"</code> при регистрации.
        </p>
        {error && <div style={s.err}>{error}</div>}
        <form onSubmit={submit}>
          <label style={s.label}>Email</label>
          <input name="email" type="email" value={form.email} onChange={handle} style={s.input} placeholder="you@mail.com" required />
          <label style={s.label}>Пароль</label>
          <input name="password" type="password" value={form.password} onChange={handle} style={s.input} placeholder="••••••" required />
          <button type="submit" style={s.btn} disabled={loading}>{loading ? "Входим..." : "Войти"}</button>
        </form>
        <p style={s.foot}>Нет аккаунта? <Link to="/register" style={s.a}>Зарегистрироваться</Link></p>
      </div>
    </div>
  );
}

const s = {
  page:  { minHeight:"100vh", background:"#f0f4f8", display:"flex", alignItems:"center", justifyContent:"center" },
  card:  { background:"white", borderRadius:16, padding:"36px 44px", width:420, boxShadow:"0 4px 24px rgba(0,0,0,.1)" },
  title: { textAlign:"center", marginBottom:10, color:"#1a1a2e", fontSize:24, fontWeight:700 },
  hint:  { background:"#f0f8ff", border:"1px solid #bee3f8", borderRadius:8, padding:"10px 14px", fontSize:13, color:"#555", marginBottom:20, lineHeight:1.6 },
  err:   { background:"#fee", color:"#c00", padding:"10px 14px", borderRadius:8, marginBottom:16, fontSize:14 },
  label: { display:"block", marginBottom:6, color:"#555", fontWeight:600, fontSize:14 },
  input: { width:"100%", padding:"10px 14px", border:"1px solid #ddd", borderRadius:8, fontSize:15, marginBottom:18, boxSizing:"border-box" },
  btn:   { width:"100%", padding:12, background:"#1a1a2e", color:"white", border:"none", borderRadius:8, fontSize:16, fontWeight:600, cursor:"pointer" },
  foot:  { textAlign:"center", marginTop:18, color:"#888", fontSize:14 },
  a:     { color:"#4fc3f7", fontWeight:600 },
};
