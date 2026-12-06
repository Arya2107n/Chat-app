import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { io } from "socket.io-client";
import { API } from "../api";
import { logout } from "../store/authSlice";
import {
  addMessage, bumpFriend, fetchFriends, fetchMessages, markSeenBy, sendMessage,
  setActive, setCurrentFriend, setSearch, setStatus, toggleTheme,
} from "../store/messengerSlice";

const EMOJIS = ["😀", "😂", "😍", "😎", "🥳", "😢", "😡", "👍", "🙏", "🔥", "❤️", "🎉"];
const ticks = { sent: "✓", delivered: "✓✓", seen: "✓✓" };
const time = (d) => new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function Messenger() {
  const dispatch = useDispatch();
  const store = useStore();
  const user = useSelector((s) => s.auth.user);
  const { friends, messages, currentFriend, activeUsers, search, theme } = useSelector((s) => s.messenger);
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [toast, setToast] = useState(null);
  const socket = useRef();
  const endRef = useRef();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => { dispatch(fetchFriends()); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  // ---------- socket setup ----------
  useEffect(() => {
    const s = io(API);
    socket.current = s;
    s.emit("addUser", user._id);

    s.on("activeUsers", (ids) => dispatch(setActive(ids)));

    s.on("getMessage", (msg) => {
      const { currentFriend, friends } = store.getState().messenger;
      const open = currentFriend?._id === msg.senderId;
      dispatch(addMessage(msg));
      dispatch(bumpFriend({ friendId: msg.senderId, msg, unread: !open }));
      s.emit("delivered", { messageId: msg._id, senderId: msg.senderId });
      if (open) {
        s.emit("seen", { senderId: msg.senderId, receiverId: user._id });
      } else {
        // notification toast
        const name = friends.find((f) => f._id === msg.senderId)?.name || "Kisi ne";
        setToast(`${name}: ${msg.text || "📷 Photo"}`);
        setTimeout(() => setToast(null), 3000);
      }
    });

    s.on("statusUpdate", (d) => dispatch(setStatus(d)));
    s.on("seenAll", ({ by }) => dispatch(markSeenBy(by)));
    return () => s.disconnect();
  }, []);

  const openChat = (f) => {
    dispatch(setCurrentFriend(f));
    dispatch(fetchMessages(f._id));
    socket.current.emit("seen", { senderId: f._id, receiverId: user._id });
  };

  const send = async (e) => {
    e.preventDefault();
    if (!currentFriend || (!text.trim() && !image)) return;
    const fd = new FormData();
    fd.append("receiverId", currentFriend._id);
    fd.append("text", text);
    if (image) fd.append("image", image);
    const msg = await dispatch(sendMessage(fd)).unwrap();
    dispatch(bumpFriend({ friendId: currentFriend._id, msg, unread: false }));
    socket.current.emit("sendMessage", msg);
    setText(""); setImage(null); setShowEmoji(false);
  };

  const shown = friends.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));
  const isOnline = (id) => activeUsers.includes(id);

  return (
    <div className="messenger">
      {toast && <div className="toast">🔔 {toast}</div>}

      {/* -------- sidebar -------- */}
      <aside className="sidebar">
        <div className="me">
          <strong>{user.name}</strong>
          <div>
            <button className="icon" onClick={() => dispatch(toggleTheme())} title="Theme">{theme === "light" ? "🌙" : "☀️"}</button>
            <button className="icon" onClick={() => dispatch(logout())} title="Logout">⏻</button>
          </div>
        </div>
        <input className="search" placeholder="Friend search..." value={search} onChange={(e) => dispatch(setSearch(e.target.value))} />
        <div className="friends">
          {shown.map((f) => (
            <div key={f._id} className={"friend" + (currentFriend?._id === f._id ? " active" : "")} onClick={() => openChat(f)}>
              <div className="avatar">{f.name[0].toUpperCase()}{isOnline(f._id) && <i className="dot" />}</div>
              <div className="info">
                <b>{f.name}</b>
                <small>{f.lastMessage ? (f.lastMessage.senderId === user._id ? "You: " : "") + (f.lastMessage.text || "📷 Photo") : "Chat shuru karo"}</small>
              </div>
              {f.unread > 0 && <span className="badge">{f.unread}</span>}
            </div>
          ))}
          {shown.length === 0 && <p className="empty">Koi friend nahi mila</p>}
        </div>
      </aside>

      {/* -------- chat area -------- */}
      <main className="chat">
        {!currentFriend ? (
          <div className="placeholder">👈 Kisi friend ko select karo</div>
        ) : (
          <>
            <header>
              <b>{currentFriend.name}</b>
              <small>{isOnline(currentFriend._id) ? "🟢 Active" : "⚪ Offline"}</small>
            </header>
            <div className="messages">
              {messages.map((m) => {
                const mine = m.senderId === user._id;
                return (
                  <div key={m._id} className={"msg" + (mine ? " mine" : "")}>
                    {m.image && <img src={API + m.image} alt="" />}
                    {m.text && <span>{m.text}</span>}
                    <small>
                      {time(m.createdAt)} {mine && <em className={m.status === "seen" ? "seen" : ""}>{ticks[m.status]}</em>}
                    </small>
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>

            {showEmoji && (
              <div className="emojis">
                {EMOJIS.map((e) => <button key={e} type="button" onClick={() => setText(text + e)}>{e}</button>)}
              </div>
            )}
            {image && <div className="preview">📎 {image.name} <button type="button" onClick={() => setImage(null)}>✕</button></div>}

            <form className="composer" onSubmit={send}>
              <button type="button" className="icon" onClick={() => setShowEmoji(!showEmoji)}>😊</button>
              <label className="icon">📷<input type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files[0])} /></label>
              <input placeholder="Message likho..." value={text} onChange={(e) => setText(e.target.value)} />
              <button className="send">Send</button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
