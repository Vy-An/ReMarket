require('dotenv').config();
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');

// Kết nối CSDL MongoDB tập trung qua config/database
var connectDB = require('./config/database');
connectDB();

// Nhúng routers
var indexRouter = require('./routes/index');
var apiRouter = require('./routes/api');

var app = express();

// Cấu hình View Engine mặc định ban đầu của Express (chỉ giữ đúng 3 view mặc định: layout.hbs, index.hbs, error.hbs)
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

// Enable CORS cho Frontend độc lập (Live Server / Browser / Fetch API)
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With']
}));

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Phục vụ tệp tĩnh (ảnh sản phẩm, avatars tải lên) trong thư mục public
app.use(express.static(path.join(__dirname, 'public')));

// Phục vụ toàn bộ giao diện tĩnh Frontend trực tiếp từ máy chủ Express (hỗ trợ truy cập cả /frontend và /)
app.use(express.static(path.join(__dirname, '../frontend'), { index: false }));
app.use('/frontend', express.static(path.join(__dirname, '../frontend')));

// 1. Phục vụ route web mặc định ban đầu của Express (render index.hbs mặc định)
app.use('/', indexRouter);

// 2. Mount toàn bộ REST API tập trung tại /api (chỉ 1 prefix duy nhất)
app.use('/api', apiRouter);

// 3. Bắt lỗi 404 tập trung
app.use(function(req, res, next) {
  const isApi = req.originalUrl && req.originalUrl.startsWith('/api');
  if (isApi || req.xhr || (req.headers.accept && req.headers.accept.includes('application/json'))) {
    return res.status(404).json({
      success: false,
      message: `Endpoint API ${req.method} ${req.originalUrl} không tồn tại (404 Not Found).`
    });
  }
  res.status(404).render('error', {
    title: '404 - Không Tìm Thấy',
    message: 'Trang hoặc Endpoint bạn yêu cầu không tồn tại.',
    error: { status: 404 }
  });
});

// 4. Bắt lỗi hệ thống 500 tập trung
app.use(function(err, req, res, next) {
  console.error('[Server Error Handler]:', err);
  const isApi = req.originalUrl && req.originalUrl.startsWith('/api');
  if (isApi || req.xhr || (req.headers.accept && req.headers.accept.includes('application/json'))) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Lỗi xử lý yêu cầu phía máy chủ API.',
      error: req.app.get('env') === 'development' ? err.stack : undefined
    });
  }
  res.status(err.status || 500).render('error', {
    title: 'Lỗi Hệ Thống',
    message: err.message,
    error: req.app.get('env') === 'development' ? err : {}
  });
});

module.exports = app;
