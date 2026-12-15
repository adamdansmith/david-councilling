import { siteOrigin } from './lib/blog.js';
export const onRequestGet=()=>new Response(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${siteOrigin}/sitemap.xml\n`,{headers:{'Content-Type':'text/plain; charset=utf-8'}});
