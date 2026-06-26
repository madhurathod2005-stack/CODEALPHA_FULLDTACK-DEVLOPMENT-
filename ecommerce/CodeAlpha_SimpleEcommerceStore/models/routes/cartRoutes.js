const express = require("express");
const router = express.Router();
const products = require("../data/products");

let cart = [];

router.get("/cart", (req, res) => {
  res.render("cart", { cart });
});

router.post("/cart/add/:id", (req, res) => {
  cart.push(req.params.id);
  res.redirect("/cart");
});

module.exports = router;