import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_INFO = {
  user: {
    icon: "👤", label: "Пользователь",
    color: "#2e7d32", bg: "#e8f5e9",
    perms: ["✅ Просмотр каталога ноутбуков", "✅ Просмотр детальной страницы товара", "❌ Добавление товаров", "❌ Редактирование товаров", "❌ Удаление товаров", "❌ Управление пользователями"],
  },
  seller: {
    icon: "🛍", label: "Продавец",
    color: "#e65100", bg: "#fff3e0",
    perms: ["✅ Просмотр каталога ноутбуков", "✅ Просмотр детальной страницы товара", "✅ Добавление товаров", "✅ Редактирование товаров", "❌ Удаление товаров", "❌ Управление пользователями"],
  },
  admin: {
    icon: "👑", label: "Администратор",
    color: "#c62828", bg: "#fce4ec",
    perms: ["✅ Просмотр каталога ноутбуков", "✅ Просмотр детальной страницы товара", "✅ Добавление товаров", "✅ Редактирование товаров", "✅ Удаление товаров", "✅ Управление пользователями"],
  },
};

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) { navigate("/login"); return null; }

  const info = ROLE_INFO[user.role] || ROLE_INFO.user;

  return (
    <div style={s.page}>
      <div style={s.wrapper}>

        {/* Левая карточка — данные */}
        <div style={s.card}>
          <div style={{ ...s.avatarBig, background: info.bg, color: info.color }}>
            {info.icon}
          </div>
          <h2 style={s.name}>{user.first_name} {user.last_name}</h2>
          <div style={{ ...s.rolePill, background: info.bg, color: info.color }}>
            {info.icon} {info.label}
          </div>
          <hr style={s.hr}/>
          {[["Email", user.email], ["Имя", user.first_name], ["Фамилия", user.last_name], ["ID", user.id]].map(([k, v]) => (
            <div key={k} style={s.infoRow}>
              <span style={s.infoLabel}>{k}</span>
              <span style={s.infoVal}>{k === "ID" ? <code style={s.code}>{v}</code> : v}</span>
            </div>
          ))}
          <button onClick={() => { logout(); navigate("/login"); }} style={s.out}>
            Выйти из аккаунта
          </button>
        </div>

        {/* Правая карточка — права */}
        <div style={s.card}>
          <h3 style={s.permTitle}>Права доступа</h3>
          <p style={s.permSub}>Что вы можете делать с ролью <b>{info.label}</b>:</p>
          <div style={s.permList}>
            {info.perms.map((p, i) => (
              <div key={i} style={{ ...s.permItem, color: p.startsWith("✅") ? "#2e7d32" : "#aaa" }}>
                {p}
              </div>
            ))}
          </div>
          <hr style={s.hr}/>
          <h4 style={s.compTitle}>Все роли в системе</h4>
          {Object.entries(ROLE_INFO).map(([role, ri]) => (
            <div key={role} style={{ ...s.roleRow, border: role === user.role ? `2px solid ${ri.color}` : "2px solid #f0f0f0", background: role === user.role ? ri.bg : "white" }}>
              <span style={{ fontSize:20 }}>{ri.icon}</span>
              <div>
                <div style={{ fontWeight:700, color: ri.color, fontSize:14 }}>{ri.label}</div>
                <div style={{ fontSize:12, color:"#888" }}>
                  {role === "user" ? "Только просмотр"
                  : role === "seller" ? "Просмотр + управление товарами"
                  : "Полный доступ"}
                </div>
              </div>
              {role === user.role && <span style={{ marginLeft:"auto", fontSize:12, fontWeight:700, color:ri.color }}>← вы</span>}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

const s = {
  page:      { minHeight:"100vh", background:"#f0f4f8", padding:"40px 24px" },
  wrapper:   { maxWidth:820, margin:"0 auto", display:"grid", gridTemplateColumns:"1fr 1fr", gap:28, alignItems:"start" },
  card:      { background:"white", borderRadius:20, padding:32, boxShadow:"0 4px 24px rgba(0,0,0,.08)" },
  avatarBig: { width:72, height:72, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:36, margin:"0 auto 16px" },
  name:      { textAlign:"center", fontSize:22, fontWeight:700, color:"#1a1a2e", margin:"0 0 10px" },
  rolePill:  { display:"inline-flex", alignItems:"center", gap:6, fontSize:14, fontWeight:700, padding:"6px 18px", borderRadius:20, margin:"0 auto 20px", display:"flex", justifyContent:"center" },
  hr:        { border:"none", borderTop:"1px solid #f0f0f0", margin:"20px 0" },
  infoRow:   { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 0", borderBottom:"1px solid #f5f5f5", fontSize:14 },
  infoLabel: { color:"#aaa", fontWeight:600 },
  infoVal:   { color:"#333", maxWidth:200, wordBreak:"break-all", textAlign:"right" },
  code:      { background:"#f5f5f5", padding:"2px 6px", borderRadius:4, fontSize:11 },
  out:       { marginTop:22, width:"100%", background:"#fee", color:"#c00", border:"none", padding:12, borderRadius:10, fontWeight:700, fontSize:15, cursor:"pointer" },
  permTitle: { fontSize:18, fontWeight:700, color:"#1a1a2e", margin:"0 0 6px" },
  permSub:   { color:"#888", fontSize:13, marginBottom:18 },
  permList:  { display:"flex", flexDirection:"column", gap:10 },
  permItem:  { fontSize:14, fontWeight:500 },
  compTitle: { fontSize:15, fontWeight:700, color:"#1a1a2e", margin:"0 0 12px" },
  roleRow:   { display:"flex", alignItems:"center", gap:12, padding:"12px 14px", borderRadius:12, marginBottom:10 },
};
