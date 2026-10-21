const Category = require('../models/Category');

exports.getAllCategories = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    const categories = await Category.find(filter).sort({ createdAt: 1 });
    return res.json({ success: true, data: categories });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi tải danh mục: ' + err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, slug, icon, co2_quota } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Tên danh mục không được để trống.' });
    }

    const cleanSlug = slug || name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
    const existing = await Category.findOne({ slug: cleanSlug });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Slug danh mục này đã tồn tại.' });
    }

    const newId = 'cat-' + Date.now();
    const category = await Category.create({
      id: newId,
      name: name.trim(),
      slug: cleanSlug,
      icon: icon || 'fa-tag',
      co2_quota: Number(co2_quota) || 10,
      status: 'active'
    });

    return res.status(201).json({ success: true, message: 'Thêm danh mục mới thành công.', data: category });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi tạo danh mục: ' + err.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, icon, co2_quota } = req.body;

    const category = await Category.findOneAndUpdate(
      { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] },
      { $set: { name, slug, icon, co2_quota: Number(co2_quota) } },
      { returnDocument: 'after' }
    );

    if (!category) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục để cập nhật.' });
    }

    return res.json({ success: true, message: 'Cập nhật danh mục thành công.', data: category });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Lỗi cập nhật: ' + err.message });
  }
};

exports.toggleCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const cat = await Category.findOne({ $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] });
    if (!cat) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy danh mục.' });
    }

    cat.status = cat.status === 'hidden' ? 'active' : 'hidden';
    await cat.save();

    return res.json({
      success: true,
      message: `Đã ${cat.status === 'active' ? 'kích hoạt' : 'tạm ẩn'} danh mục "${cat.name}".`,
      data: cat
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
