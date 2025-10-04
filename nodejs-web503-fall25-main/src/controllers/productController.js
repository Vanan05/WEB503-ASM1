const Product = require('../models/product');

// ✅ Create a new product
exports.createProduct = async (req, res) => {
  try {
    const { name, price, description, category } = req.body;

    const newProduct = new Product({
      name,
      price,
      description,
      category,
    });

    await newProduct.save();
    res.status(201).json({ message: '✅ Product created successfully', data: newProduct });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: '❌ Failed to create product', error: err.message });
  }
};

// ✅ Get all products (with pagination)
exports.getAllProducts = async (req, res) => {
  try {
    const page = parseInt(req.query._page) || 1;
    const limit = parseInt(req.query._limit) || 10;
    const skip = (page - 1) * limit;

    const [total, products] = await Promise.all([
      Product.countDocuments(),
      Product.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    ]);

    res.json({
      _page: page,
      _limit: limit,
      _total: total,
      _pages: Math.ceil(total / limit),
      data: products,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '❌ Server error', error: err.message });
  }
};

// ✅ Get product by ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: '❌ Product not found' });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: '❌ Invalid ID or server error', error: err.message });
  }
};

// ✅ Update product
exports.updateProduct = async (req, res) => {
  try {
    const { name, price, description, category } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { name, price, description, category } },
      { new: true, runValidators: true }
    );

    if (!product) return res.status(404).json({ message: '❌ Product not found' });
    res.json({ message: '✅ Product updated successfully', data: product });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: '❌ Invalid ID or data', error: err.message });
  }
};

// ✅ Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: '❌ Product not found' });
    res.json({ message: '🗑️ Product deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: '❌ Invalid ID or server error', error: err.message });
  }
};
