import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
export type Visual = { image?: string; secondary_image?: string; source?: string; alt?: string; caption?: string };
export type Block = {
  _block: string;
  title?: string;
  text?: string;
  visual?: Visual;
  visuals?: Visual[];
  before?: Visual;
  after?: Visual;
  caption?: string;
  items?: {title?: string; text?: string; value?: string; label?: string}[];
  side?: string;
  url?: string;
};
export type Project = {
  name: string; title: string; home_title?: string; summary: string; intro: string;
  timeline?: string; responsibilities?: string; order: number; published: boolean;
  cover: Visual; sections: Block[]; slug: string;
};
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export function siteUrl(path: string): string {
  if (/^(https?:\/\/|mailto:|#)/i.test(path)) return path;
  return base + '/' + path.replace(/^\//, '');
}
export function imageUrl(visual?: Visual): string {
  return visual?.image ? siteUrl(visual.image) : visual?.source ? siteUrl(visual.source) : '';
}
export function renderText(value?: string): string {
  const html = marked.parse(value || '', { async: false }) as string;
  return sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'figure', 'figcaption'],
    allowedAttributes: {...sanitizeHtml.defaults.allowedAttributes, img: ['src','alt','title','loading'], a: ['href','title']},
    allowedSchemes: ['http','https','mailto'],
    transformTags: { img: (tag, attrs) => ({tagName: tag, attribs:{...attrs,src:siteUrl(attrs.src || ''),loading:'lazy'}}) }
  });
}
const data = import.meta.glob('../../content/case-studies/*.json', { eager: true, import: 'default' }) as Record<string,Omit<Project,'slug'>>;
export const projects = Object.entries(data).map(([path, project])=>({...project,slug:path.split('/').pop()!.replace(/\.json$/,'')})).filter(p=>p.published).sort((a,b)=>a.order-b.order);
export function anchors(blocks: Block[]) {
  const seen = new Map<string, number>();
  return blocks.map(block=>{
    if(block._block !== 'section') return '';
    const key=(block.title || 'section').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'section';
    const count=(seen.get(key)||0)+1; seen.set(key,count);
    return count === 1 ? key : key+'-'+count;
  });
}
export function videoEmbed(value?: string) {
  if(!value) return '';
  try { const u=new URL(value); const host=u.hostname;
    if(host==='vimeo.com'||host==='player.vimeo.com') {const match=u.pathname.match(/\/(?:video\/)?(\d+)(?:\/|$)/); return match?'https://player.vimeo.com/video/'+match[1]:'';}
    if(host==='youtu.be'||host==='www.youtube.com'||host==='youtube.com'||host==='www.youtube-nocookie.com') {
      const id = host==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.split('/').pop();
      return id && /^[\w-]{11}$/.test(id)?'https://www.youtube-nocookie.com/embed/'+id:'';
    }
  } catch{}
  return '';
}
