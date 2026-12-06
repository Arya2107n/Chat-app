import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../api";

export const fetchFriends = createAsyncThunk("m/friends", () => api("/messenger/friends"));
export const fetchMessages = createAsyncThunk("m/messages", (id) => api("/messenger/messages/" + id));
export const sendMessage = createAsyncThunk("m/send", (formData) =>
  api("/messenger/messages", { method: "POST", body: formData })
);

const slice = createSlice({
  name: "messenger",
  initialState: {
    friends: [],
    messages: [],
    currentFriend: null,
    activeUsers: [],
    search: "",
    theme: localStorage.getItem("theme") || "light",
  },
  reducers: {
    setCurrentFriend(s, a) {
      s.currentFriend = a.payload;
      s.messages = [];
      const f = s.friends.find((x) => x._id === a.payload._id);
      if (f) f.unread = 0;
    },
    // real-time se aaya message: sirf tab list me jodo jab wahi chat khuli ho
    addMessage(s, a) {
      if (s.currentFriend?._id === a.payload.senderId) s.messages.push(a.payload);
    },
    // sidebar me last message + unread update
    bumpFriend(s, a) {
      const { friendId, msg, unread } = a.payload;
      const f = s.friends.find((x) => x._id === friendId);
      if (!f) return;
      f.lastMessage = msg;
      if (unread) f.unread = (f.unread || 0) + 1;
      s.friends.sort((x, y) => new Date(y.lastMessage?.createdAt || 0) - new Date(x.lastMessage?.createdAt || 0));
    },
    setActive: (s, a) => { s.activeUsers = a.payload; },
    setSearch: (s, a) => { s.search = a.payload; },
    toggleTheme(s) { s.theme = s.theme === "light" ? "dark" : "light"; },
    setStatus(s, a) {
      const m = s.messages.find((x) => x._id === a.payload.messageId);
      if (m && m.status !== "seen") m.status = a.payload.status;
    },
    markSeenBy(s, a) {
      s.messages.forEach((m) => { if (m.receiverId === a.payload) m.status = "seen"; });
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchFriends.fulfilled, (s, a) => { s.friends = a.payload; });
    b.addCase(fetchMessages.fulfilled, (s, a) => { s.messages = a.payload; });
    b.addCase(sendMessage.fulfilled, (s, a) => { s.messages.push(a.payload); });
  },
});

export const { setCurrentFriend, addMessage, bumpFriend, setActive, setSearch, toggleTheme, setStatus, markSeenBy } = slice.actions;
export default slice.reducer;
