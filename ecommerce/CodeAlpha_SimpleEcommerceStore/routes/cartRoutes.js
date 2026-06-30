const express = require("express");
const router = express.Router();
const products = require("../data/products");

let cart = [];

// View Cart
router.get("/cart", (req, res) => {
  let total = 0;

  cart.forEach(item => {
    total += item.product.price * item.quantity;
  });

  res.render("cart", {
    cart,
    total
  });
});

// Add Product to Cart
router.post("/cart/:id", (req, res) => {
  const product = products.find(
    p => p.id == req.params.id
  );

  if (!product) {
    return res.redirect("/products");
  }

  const existingItem = cart.find(
    item => item.product.id == product.id
  );

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      product,
      quantity: 1
    });
  }

  res.redirect("/cart");
});

// Increase Quantity
router.post("/cart/increase/:id", (req, res) => {
  const item = cart.find(
    item => item.product.id == req.params.id
  );

  if (item) {
    item.quantity++;
  }

  res.redirect("/cart");
});

// Decrease Quantity
router.post("/cart/decrease/:id", (req, res) => {
  const item = cart.find(
    item => item.product.id == req.params.id
  );

  if (item) {
    item.quantity--;

    if (item.quantity <= 0) {
      cart = cart.filter(
        c => c.product.id != req.params.id
      );
    }
  }

  res.redirect("/cart");
});

// Remove Product
router.post("/cart/remove/:id", (req, res) => {
  cart = cart.filter(
    item => item.product.id != req.params.id
  );

  res.redirect("/cart");
});

module.exports = router;