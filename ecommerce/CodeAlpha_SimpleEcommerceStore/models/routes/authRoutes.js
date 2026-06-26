const express = require("express");
const router = express.Router();
const users = require("../data/users");

router.get("/register", (req, res) => {
  res.render("register");
});

router.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  users.push({
    id: Date.now(),
    name,
    email,
    password
  });

  res.redirect("/login");
});

router.get("/login", (req, res) => {
  res.render("login");
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    u => u.email === email && u.password === password
  );

  if (!user) {
    return res.send("Invalid Credentials");
  }

  req.session.user = user;

  res.redirect("/products");
});

module.exports = router;