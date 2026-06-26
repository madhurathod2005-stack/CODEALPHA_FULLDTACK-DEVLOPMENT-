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