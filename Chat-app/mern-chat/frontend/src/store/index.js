import { configureStore } from "@reduxjs/toolkit";
import auth from "./authSlice";
import messenger from "./messengerSlice";

export default configureStore({ reducer: { auth, messenger } });
