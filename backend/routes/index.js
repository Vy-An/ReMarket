var express = require('express');
var router = express.Router();

/* GET home page (Route web mặc định ban đầu của Express generator) */
router.get('/', function(req, res, next) {
  res.render('index', { 
    title: 'ReMarket Express Backend API',
    subtitle: 'Nền tảng Tái Sử Dụng & Mua Bán Đồ Cũ P2P'
  });
});

router.get('/app', function(req, res, next) {
  res.redirect('/index.html');
});

router.get('/admin', function(req, res, next) {
  res.redirect('/admin.html');
});

router.get('/login', function(req, res, next) {
  res.redirect('/auth.html');
});

module.exports = router;
