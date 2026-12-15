// Local-only preview of the built artifact, matching Hosting cleanUrls.
import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve('dist');
const types = {'.mp4':'video/mp4','.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.ico':'image/x-icon'};
createServer(async (request,response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if(pathname.endsWith('.html')&&!/^\/(?:google|naver)[\w-]+\.html$/.test(pathname)) {
      const clean=pathname.endsWith('/index.html')?pathname.slice(0,-10):pathname.slice(0,-5);
      response.writeHead(301, {Location:clean+new URL(request.url,'http://localhost').search}).end();return;
    }
    const relative = pathname.replace(/^\/+/, '');
    let file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep) && file !== root) { response.writeHead(403).end(); return; }
    if (!path.extname(file) && file !== root) {
      try { if ((await stat(file + '.html')).isFile()) file += '.html'; } catch {}
    }
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    const bytes = await readFile(file);
    response.writeHead(200, {'Content-Type':types[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-store'}).end(bytes);
  } catch {
    response.writeHead(404, {'Content-Type':'text/html; charset=utf-8'}).end(await readFile(path.join(root, '404.html')));
  }
}).listen(4174, '127.0.0.1', () => console.log('Company artifact preview ready: http://127.0.0.1:4174'));
