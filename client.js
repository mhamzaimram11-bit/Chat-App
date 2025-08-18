import { io } from "socket.io-client";

const socket = io("http://localhost:3000/chat", {
  auth: { token: "YOUR_JWT_HERE" }, // ✅ Pass in handshake.auth
});

socket.on("connection_success", (data) => {
  console.log("Connected as user:", data.userId);
});

socket.on("connection_error", (msg) => {
  console.error("Connection failed:", msg);
});

socket.on("user_online", (data) => {
  console.log("User online:", data);
});

socket.on("user_offline", (data) => {
  console.log("User offline:", data);
});
