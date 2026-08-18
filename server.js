import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const server = http.createServer((req, res) => {
  if (req.url === '/log' && req.method === 'POST') {
    // Read the body (though we don't need it for this simple version)
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      // Get IP
      const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress).replace(/^::ffff:/, '');
      const time = new Date().toISOString();
      
      // Save to file
      fs.appendFile(path.join(__dirname, 'ips.txt'), `${ip} - ${time}\n`, (err) => {
        if (err) console.error('Error saving:', err);
        else console.log(`Logged: ${ip}`);
      });
      
      res.writeHead(200);
      res.end('OK');
    });
  } else if (req.url === '/' || req.url === '/index.html') {
    // Serve the HTML file
    fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('Error');
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
      }
    });
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
  console.log('Open http://localhost:3000 in your browser');
});