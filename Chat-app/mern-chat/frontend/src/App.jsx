import { Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Messenger from "./pages/Messenger";

export default function App() {
  const user = useSelector((s) => s.auth.user);
  return (
    <Routes>
      <Route path="/" element={user ? <Messenger /> : <Navigate to="/login" />} />
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
    </Routes>
  );
}
