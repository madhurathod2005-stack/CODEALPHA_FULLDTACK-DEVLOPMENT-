const express = require("express");
const router = express.Router();

let orders = [];

router.get("/orders", (req, res) => {
  res.render("orders", {
    orders
  });
});

router.post("/orders", (req, res) => {

  orders.push({
    id: Date.now(),
    date:
      new Date().toLocaleString()
  });

  res.redirect("/orders");
});

module.exports = router;