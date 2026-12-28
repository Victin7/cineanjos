export const STORY_WIDTH=1080;
export const STORY_HEIGHT=1920;
export const SITE_URL=(import.meta.env['VITE_SITE_URL'] as string|undefined)?.replace(/\/$/,'')||'https://cineanjos.vercel.app';
export const SITE_HOST=SITE_URL.replace(/^https?:\/\//,'');
export interface StoryData {
  title:string;year:number|null;poster_path:string|null;backdrop_path:string|null;
  rating:number|null;liked:boolean;review_text:string|null;has_spoiler:boolean;
  username:string;avatar:string|null;logId:string;
}
export function storyExcerpt(text:string|null,spoiler:boolean) {
  if(spoiler||!text)return '';
  const value=text.replace(/\s+/g,' ').trim();
  const chars=Array.from(value);
  return chars.length>180?chars.slice(0,179).join('')+'…':value;
}
export function reviewLink(username:string,id:string) {
  return `${SITE_URL}/u/${encodeURIComponent(username)}/review/${encodeURIComponent(id)}`;
}
