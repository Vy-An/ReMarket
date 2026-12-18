var express = require('express');
var router = express.Router();

/* GET home page (Route web mặc định ban đầu của Express generator) */
router.get('/', function(req, res, next) {
  res.render('index', { 
    title: 'ReMarket Express Backend API',
    subtitle: 'Nền tảng Tái Sử Dụng & Trao Đổi Đồ Cũ P2P'
  });
});

module.exports = router;
