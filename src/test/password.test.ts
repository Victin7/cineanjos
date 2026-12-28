import {describe,it,expect} from 'vitest';
import {passwordScore} from '@/components/cine/auth-form';
describe('passwordScore',()=>{it('cresce com tamanho e variedade',()=>{expect(passwordScore('abc')).toBe(0);expect(passwordScore('abcdefgh')).toBe(1);expect(passwordScore('Abcdefgh12!x')).toBe(4);});});
