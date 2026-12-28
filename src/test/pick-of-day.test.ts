import {describe,it,expect} from 'vitest';
import {pickOfDay} from '@/components/cine/home-extras';
import type {Title} from '@/lib/cine/types';
const mk=(id:number,vote:number,backdrop:string|null='/b.jpg'):Title=>({id,media_type:'movie',title:`T${id}`,poster_path:null,backdrop_path:backdrop,year:2026,overview:'Uma história.',vote_average:vote});
describe('pickOfDay',()=>{
  it('só escolhe títulos bem avaliados e com imagem',()=>{expect(pickOfDay([mk(1,5),mk(2,8,null)],'2026-12-28')).toBeUndefined();expect(pickOfDay([mk(1,5),mk(3,8)],'2026-12-28')?.id).toBe(3);});
  it('é igual para todos no mesmo dia e muda no dia seguinte',()=>{const pool=[mk(1,8),mk(2,8),mk(3,8)];expect(pickOfDay(pool,'2026-12-28')?.id).toBe(pickOfDay(pool,'2026-12-28')?.id);expect(pickOfDay(pool,'2026-12-29')?.id).not.toBe(pickOfDay(pool,'2026-12-28')?.id);});
});
