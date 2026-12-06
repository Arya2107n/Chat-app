import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { clearMsg, register } from "../store/authSlice";

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { success, error, loading } = useSelector((s) => s.auth);
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "" });
  const [localErr, setLocalErr] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => { dispatch(clearMsg()); }, []);
  useEffect(() => {
    if (success) { const t = setTimeout(() => navigate("/login"), 1500); return () => clearTimeout(t); }
  }, [success]);

  const submit = (e) => {
    e.preventDefault();
    setLocalErr("");
    if (f.password !== f.confirm) return setLocalErr("Password match nahi ho raha");
    dispatch(register({ name: f.name, email: f.email, password: f.password }));
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h2>Register</h2>
        {success && <div className="alert ok">{success}</div>}
        {(error || localErr) && <div className="alert err">{error || localErr}</div>}
        <input placeholder="Naam" value={f.name} onChange={set("name")} required />
        <input type="email" placeholder="Email" value={f.email} onChange={set("email")} required />
        <input type="password" placeholder="Password" value={f.password} onChange={set("password")} required />
        <input type="password" placeholder="Confirm password" value={f.confirm} onChange={set("confirm")} required />
        <button disabled={loading}>{loading ? "Wait..." : "Register"}</button>
        <p>Pehle se account hai? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}
