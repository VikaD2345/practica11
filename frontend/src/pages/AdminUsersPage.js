import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { usersApi } from "../api";
import { useAuth } from "../context/AuthContext";

const ROLE_COLORS = { user:"#4caf50", seller:"#ff9800", admin:"#f44336" };

export default function AdminUsersPage() {
  const { isAdmin } = useAuth();
  const navigate    = useNavigate();
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [editId,  setEditId]  = useState(null);
  const [editForm,setEditForm]= useState({});

  useEffect(() => {
    if (!isAdmin) { navigate("/"); return; }
    usersApi.getAll()
      .then((r) => setUsers(r.data))
      .catch(() => setError("Ошибка загрузки пользователей"))
      .finally(() => setLoading(false));
  }, [isAdmin, navigate]);

  const startEdit = (u) => { setEditId(u.id); setEditForm({ first_name: u.first_name, last_name: u.last_name, email: u.email, role: u.role }); };

  const saveEdit = async (id) => {
    try {
      const r = await usersApi.update(id, editForm);
      setUsers(users.map((u) => u.id === id ? r.data : u));
      setEditId(null);
    } catch (err) { alert(err.response?.data?.error || "Ошибка"); }
  };

  const handleBlock = async (id) => {
    if (!window.confirm("Заблокировать пользователя?")) return;
    try {
      await usersApi.block(id);
      setUsers(users.map((u) => u.id === id ? { ...u, isBlocked: true } : u));
    } catch (err) { alert(err.response?.data?.error || "Ошибка"); }
  };

  if (loading) return <div style={s.center}>Загрузка...</div>;
  if (error)   return <div style={{ ...s.center, color:"#c00" }}>{error}</div>;

  return (
    <div style={s.page}>
      <h1 style={s.title}>👥 Управление пользователями</h1>
      <p style={s.sub}>Всего: {users.length}</p>

      <div style={s.table}>
        {/* Заголовок */}
        <div style={s.thead}>
          {["Имя / Фамилия","Email","Роль","Статус","Действия"].map((h) => (
            <div key={h} style={s.th}>{h}</div>
          ))}
        </div>

        {/* Строки */}
        {users.map((u) => (
          <div key={u.id} style={{ ...s.row, opacity: u.isBlocked ? 0.5 : 1 }}>
            {editId === u.id ? (
              // ── Режим редактирования ──
              <>
                <div style={s.cell}>
                  <input value={editForm.first_name} onChange={(e)=>setEditForm({...editForm,first_name:e.target.value})} style={s.inp} placeholder="Имя" />
                  <input value={editForm.last_name}  onChange={(e)=>setEditForm({...editForm,last_name:e.target.value})}  style={s.inp} placeholder="Фамилия" />
                </div>
                <div style={s.cell}>
                  <input value={editForm.email} onChange={(e)=>setEditForm({...editForm,email:e.target.value})} style={s.inp} />
                </div>
                <div style={s.cell}>
                  <select value={editForm.role} onChange={(e)=>setEditForm({...editForm,role:e.target.value})} style={s.inp}>
                    <option value="user">user</option>
                    <option value="seller">seller</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
                <div style={s.cell}>{u.isBlocked ? "🔴 Заблокирован" : "🟢 Активен"}</div>
                <div style={s.cell}>
                  <button style={s.saveBtn} onClick={()=>saveEdit(u.id)}>💾</button>
                  <button style={s.cancelBtn} onClick={()=>setEditId(null)}>✕</button>
                </div>
              </>
            ) : (
              // ── Режим просмотра ──
              <>
                <div style={s.cell}>
                  <strong>{u.first_name} {u.last_name}</strong>
                  <div style={s.uid}>{u.id}</div>
                </div>
                <div style={s.cell}>{u.email}</div>
                <div style={s.cell}>
                  <span style={{ ...s.roleBadge, background: ROLE_COLORS[u.role] || "#888" }}>{u.role}</span>
                </div>
                <div style={s.cell}>
                  {u.isBlocked ? <span style={s.blocked}>🔴 Заблокирован</span> : <span style={s.active}>🟢 Активен</span>}
                </div>
                <div style={s.cell}>
                  <button style={s.editBtn}  onClick={()=>startEdit(u)}>✏️</button>
                  {!u.isBlocked && (
                    <button style={s.blockBtn} onClick={()=>handleBlock(u.id)}>🚫</button>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const s = {
  page:      { maxWidth:1000, margin:"0 auto", padding:"32px 24px" },
  center:    { textAlign:"center", marginTop:80, color:"#888", fontSize:18 },
  title:     { fontSize:28, fontWeight:700, color:"#1a1a2e", margin:"0 0 6px" },
  sub:       { color:"#888", marginBottom:28 },
  table:     { background:"white", borderRadius:16, overflow:"hidden", boxShadow:"0 2px 12px rgba(0,0,0,.08)" },
  thead:     { display:"grid", gridTemplateColumns:"2fr 2fr 1fr 1fr 1.5fr", background:"#1a1a2e", color:"white", padding:"12px 20px", gap:12 },
  th:        { fontWeight:700, fontSize:14 },
  row:       { display:"grid", gridTemplateColumns:"2fr 2fr 1fr 1fr 1.5fr", padding:"14px 20px", gap:12, borderBottom:"1px solid #f5f5f5", alignItems:"center" },
  cell:      { fontSize:14, color:"#333" },
  uid:       { color:"#bbb", fontSize:11, marginTop:2 },
  roleBadge: { fontSize:11, fontWeight:700, color:"white", padding:"3px 10px", borderRadius:20 },
  active:    { color:"#4caf50", fontWeight:600, fontSize:13 },
  blocked:   { color:"#f44336", fontWeight:600, fontSize:13 },
  editBtn:   { background:"#e8f4fd", border:"none", padding:"6px 10px", borderRadius:6, cursor:"pointer", marginRight:6 },
  blockBtn:  { background:"#fee", border:"none", padding:"6px 10px", borderRadius:6, cursor:"pointer" },
  inp:       { width:"100%", padding:"6px 10px", border:"1px solid #ddd", borderRadius:6, fontSize:13, marginBottom:4, boxSizing:"border-box" },
  saveBtn:   { background:"#4caf50", color:"white", border:"none", padding:"6px 12px", borderRadius:6, cursor:"pointer", marginRight:6, fontWeight:700 },
  cancelBtn: { background:"#eee", border:"none", padding:"6px 10px", borderRadius:6, cursor:"pointer" },
};
