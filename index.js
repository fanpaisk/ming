const http = require('http');
const fs = require('fs');
const path = require('path');

const host = '127.0.0.1';
const port = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

function resolvePath(urlPath) {
  const pathname = new URL(urlPath, `http://${host}:${port}`).pathname;
  const safePath = path.normalize(pathname).replace(/^(\.\.[\\/])+/, '');
  const filePath = safePath === '/' || safePath === '\\' ? 'index.html' : safePath;
  return path.join(publicDir, filePath);
}

const server = http.createServer((req, res) => {
  const targetPath = resolvePath(req.url || '/');

  fs.readFile(targetPath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Server Error');
      return;
    }

    const extension = path.extname(targetPath);
    const contentType = mimeTypes[extension] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

server.listen(port, host, () => {
  console.log(`Fortune frontend running at http://${host}:${port}`);
});
