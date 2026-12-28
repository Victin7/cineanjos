import {describe,expect,it} from 'vitest';
import {brazilReleaseDate,brazilToday,upcomingOnly,daysUntil,monthShift,weekStart,type ReleaseTitle} from '@/lib/cine/releases';
import {STORY_WIDTH,STORY_HEIGHT,storyExcerpt,reviewLink} from '@/lib/cine/story';

const payload=(dates:{type:number;release_date:string}[])=>({results:[{iso_3166_1:'US',release_dates:[{type:3,release_date:'2026-11-01'}]},{iso_3166_1:'BR',release_dates:dates}]});
describe('Brazilian cinema dates',()=>{
  it('prefers Brazilian type 3 over type 2',()=>{
    expect(brazilReleaseDate(payload([{type:2,release_date:'2026-11-02'},{type:3,release_date:'2026-11-13T00:00:00Z'}]))).toBe('2026-11-13');
  });
  it('falls back to Brazilian type 2 only when type 3 is absent',()=>{
    expect(brazilReleaseDate(payload([{type:2,release_date:'2026-11-13'},{type:4,release_date:'2026-11-01'}]))).toBe('2026-11-13');
    expect(brazilReleaseDate(payload([{type:4,release_date:'2026-11-01'}]))).toBeNull();
  });
  it('includes today, excludes past dates and orders future dates',()=>{
    const title=(id:number,date:string):ReleaseTitle=>({id,br_release_date:date,media_type:'movie',title:'Movie',poster_path:null,backdrop_path:null,year:2026,overview:'',vote_average:0});
    expect(upcomingOnly([title(3,'2026-11-13'),title(1,'2026-10-25'),title(2,'2026-10-26')],'2026-10-26').map(t=>t.id)).toEqual([2,3]);
  });
  it('uses the current day in São Paulo, not UTC',()=>{
    expect(brazilToday(new Date('2026-10-26T02:38:00Z'))).toBe('2026-10-25');
  });
  it('counts five days until the release date',()=>{
    expect(daysUntil('2026-11-13','2026-11-08')).toBe(5);
    expect(daysUntil('2026-11-13','2026-11-13')).toBe(0);
  });
  it('navigates across years and groups by Monday',()=>{
    expect(monthShift('2026-12',1)).toBe('2027-01');
    expect(monthShift('2027-01',-1)).toBe('2026-12');
    expect(weekStart('2026-11-13')).toBe('2026-11-09');
  });
});
describe('Story export rules',()=>{
  it('exports at 1080 × 1920',()=>{
    expect([STORY_WIDTH,STORY_HEIGHT]).toEqual([1080,1920]);
  });
  it('never includes review text flagged as a spoiler',()=>{
    expect(storyExcerpt('The ending reveals everything',true)).toBe('');
    expect(storyExcerpt('A wonderful film',false)).toBe('A wonderful film');
  });
  it('limits the excerpt to 180 Unicode characters including ellipsis',()=>{
    const excerpt=storyExcerpt('🎬'.repeat(200),false);
    expect(Array.from(excerpt)).toHaveLength(180);
    expect(excerpt.endsWith('…')).toBe(true);
  });
  it('links to the public review on CineAnjos',()=>{
    expect(reviewLink('victor','review-id')).toBe('https://cineanjos.vercel.app/u/victor/review/review-id');
  });
});