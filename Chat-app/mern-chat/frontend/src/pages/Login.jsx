import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { clearMsg, login } from "../store/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const { error, loading } = useSelector((s) => s.auth);
  const [f, setF] = useState({ email: "", password: "" });

  useEffect(() => { dispatch(clearMsg()); }, []);

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={(e) => { e.preventDefault(); dispatch(login(f)); }}>
        <h2>Login</h2>
        {error && <div className="alert err">{error}</div>}
        <input type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <input type="password" placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        <button disabled={loading}>{loading ? "Wait..." : "Login"}</button>
        <p>Naya user? <Link to="/register">Register</Link></p>
      </form>
    </div>
  );
}
