import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ROLE_STYLE = {
  user:   { bg:"#e8f5e9", color:"#2e7d32", icon:"👤", label:"Пользователь" },
  seller: { bg:"#fff3e0", color:"#e65100", icon:"🛍",  label:"Продавец" },
  admin:  { bg:"#fce4ec", color:"#c62828", icon:"👑",  label:"Администратор" },
};

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const rs = user ? (ROLE_STYLE[user.role] || ROLE_STYLE.user) : null;

  return (
    <nav style={s.nav}>
      <Link to="/" style={s.brand}>💻 LaptopShop</Link>

      <div style={s.links}>
        <Link to="/" style={s.link}>Каталог</Link>
        {isAdmin && <Link to="/admin/users" style={s.link}>👥 Пользователи</Link>}

        {user ? (
          <div style={s.userArea}>
            {/* Бейдж роли */}
            <div style={{ ...s.roleBadge, background: rs.bg, color: rs.color }}>
              {rs.icon} {rs.label}
            </div>
            <Link to="/profile" style={s.link}>
              <div style={s.avatar}>{user.first_name[0]}{user.last_name?.[0] || ""}</div>
            </Link>
            <button onClick={() => { logout(); navigate("/login"); }} style={s.logoutBtn}>
              Выйти
            </button>
          </div>
        ) : (
          <>
            <Link to="/login"    style={s.link}>Войти</Link>
            <Link to="/register" style={s.accentBtn}>Регистрация</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const s = {
  nav:       { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 32px", background:"#1a1a2e", position:"sticky", top:0, zIndex:100, boxShadow:"0 2px 12px rgba(0,0,0,.4)" },
  brand:     { fontSize:22, fontWeight:700, color:"#4fc3f7", textDecoration:"none" },
  links:     { display:"flex", gap:16, alignItems:"center" },
  link:      { color:"#ccc", textDecoration:"none", fontSize:15 },
  userArea:  { display:"flex", alignItems:"center", gap:12 },
  roleBadge: { fontSize:13, fontWeight:700, padding:"5px 14px", borderRadius:20, display:"flex", alignItems:"center", gap:5 },
  avatar:    { width:36, height:36, background:"#4fc3f7", color:"#1a1a2e", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:800, textDecoration:"none" },
  accentBtn: { color:"white", background:"#4fc3f7", padding:"7px 16px", borderRadius:8, textDecoration:"none", fontWeight:600, fontSize:14 },
  logoutBtn: { background:"transparent", border:"1px solid #555", color:"#ccc", padding:"7px 14px", borderRadius:8, cursor:"pointer", fontSize:14 },
};
