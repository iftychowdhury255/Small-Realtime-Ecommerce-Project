const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const connectDB = require("./db");
const productrouter = require("./productrouter");
const orderrouter = require("./orderrouter");

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

// Connect MongoDB
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/upload", express.static(path.join(__dirname, "public/uploads")));

// Routes
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/OrderProduct", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "Order.html"));
});

app.use("/api/products", productrouter);
app.use("/api/orders", orderrouter);

// Socket.io
io.on("connection", (socket) => {
  console.log("New socket connected:", socket.id);

  socket.on("currentstock", (product) => {
    console.log("Stock update received:", product);
    io.emit("productupdate", product);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

// Server start
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
