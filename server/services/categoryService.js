const Category = require('../models/Category');
const Product = require('../models/Product');
const { uploadBufferToCloudinary, deleteFromCloudinary } = require('../utils/cloudinaryUpload');

const getCategories = async () => {
  return Category.find({ isActive: true }).sort({ name: 1 });
};

const getCategoryWithCount = async () => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 }).lean();
  const counts = await Product.aggregate([
    { $match: { status: 'approved', isActive: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
  return categories.map((c) => ({ ...c, productCount: countMap.get(c._id.toString()) || 0 }));
};

const createCategory = async (data, file) => {
  const existing = await Category.findOne({ name: { $regex: `^${data.name}$`, $options: 'i' } });
  if (existing) throw Object.assign(new Error('Category already exists'), { statusCode: 400 });

  let image = {};
  if (file) {
    image = await uploadBufferToCloudinary(file.buffer, 'ecommerce/categories');
  }
  return Category.create({ ...data, image });
};

const updateCategory = async (id, data, file) => {
  const category = await Category.findById(id);
  if (!category) throw Object.assign(new Error('Category not found'), { statusCode: 404 });

  if (data.name) category.name = data.name;
  if (data.description !== undefined) category.description = data.description;
  if (data.isActive !== undefined) category.isActive = data.isActive;

  if (file) {
    if (category.image?.publicId) await deleteFromCloudinary(category.image.publicId);
    category.image = await uploadBufferToCloudinary(file.buffer, 'ecommerce/categories');
  }

  await category.save();
  return category;
};

const deleteCategory = async (id) => {
  const inUse = await Product.countDocuments({ category: id });
  if (inUse > 0) {
    throw Object.assign(
      new Error('Cannot delete category with existing products. Deactivate it instead.'),
      { statusCode: 400 }
    );
  }
  const category = await Category.findByIdAndDelete(id);
  if (!category) throw Object.assign(new Error('Category not found'), { statusCode: 404 });
  return true;
};

module.exports = { getCategories, getCategoryWithCount, createCategory, updateCategory, deleteCategory };
