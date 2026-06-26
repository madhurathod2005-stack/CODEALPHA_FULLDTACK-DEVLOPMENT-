const express = require("express");
const router = express.Router();
const products = require("../data/products");

// Home Page
router.get("/", (req, res) => {
  res.render("index");
});

// Products Page
router.get("/products", (req, res) => {
  const search = req.query.search || "";

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  res.render("products", {
    products: filteredProducts,
    search
  });
});

// Product Details Page
router.get("/products/:id", (req, res) => {
  const product = products.find(
    p => p.id == req.params.id
  );

  if (!product) {
    return res.send("Product not found");
  }

  res.render("productDetails", {
    product
  });
});

module.exports = router;