import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const root=resolve('dist');
const args=process.argv.slice(2), port=Number(args[args.indexOf('--port')+1]) || 4322;
async function previewHeaders(){return Object.fromEntries((await readFile(resolve(root,'_headers'),'utf8')).split('\n').filter(line=>/^\s+\S/.test(line)).map(line=>{ const index=line.indexOf(':');return [line.slice(0,index).trim(),line.slice(index+1).trim()]; }));}
const mime={'.pdf':'application/pdf','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
const server=createServer(async(req,res)=>{
  const headers=await previewHeaders();
  try {
    const pathname=decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
    const file=resolve(root,'.'+(pathname.endsWith('/') ? pathname+'index.html' : pathname));
    if(!file.startsWith(root+sep) || /\/(?:\.|_headers)/.test(pathname)) throw new Error('Not found');
    const body=await readFile(file);
    res.writeHead(200,{...headers,'Content-Type':mime[extname(file)] || 'application/octet-stream','Cache-Control':'no-store'});
    res.end(req.method==='HEAD' ? undefined : body);
  } catch { res.writeHead(404,{...headers,'Content-Type':'text/plain; charset=utf-8'});res.end('Page not found. This preview contains the homepage only.'); }
});
server.listen(port,'127.0.0.1',()=>console.log(`Local preview: http://127.0.0.1:${port}`));
