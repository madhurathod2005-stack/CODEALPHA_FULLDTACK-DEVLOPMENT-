const express = require("express");
const session = require("express-session");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

const authRoutes = require("./routes/authRoutes");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

app.set("view engine", "ejs");

app.use(
  session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: false
  })
);

app.use("/", authRoutes);

app.get("/", (req, res) => {
  res.redirect("/login");
});

const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer(app);

const io = new Server(server);

app.set("io", io);

io.on("connection", (socket) => {

    console.log("User Connected");

    socket.on("disconnect", () => {

        console.log("User Disconnected");

    });

});

server.listen(3000, () => {

    console.log("Server Running On Port 3000");

});
const projectRoutes =
require("./routes/projectRoutes");
app.use("/", projectRoutes);
const taskRoutes =
require("./routes/taskRoutes");
app.use("/", taskRoutes);