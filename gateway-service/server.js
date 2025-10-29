const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Proxy to student-info-service
app.use('/api/students', createProxyMiddleware({
  target: process.env.INFO_SERVICE_URL || 'http://localhost:3001',
  changeOrigin: true,
  pathRewrite: {
    '^/api/students': '/students'
  }
}));

// Proxy to student-grades-service
app.use('/api/grades', createProxyMiddleware({
  target: process.env.GRADES_SERVICE_URL || 'http://localhost:3002',
  changeOrigin: true,
  pathRewrite: {
    '^/api/grades': '/grades'
  }
}));

app.listen(PORT, () => {
  console.log(`Gateway Service running on port ${PORT}`);
});
