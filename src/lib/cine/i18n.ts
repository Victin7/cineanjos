import i18next from 'i18next';
import {initReactI18next} from 'react-i18next';
import pt from './locales/pt-BR.json';
import en from './locales/en.json';
import es from './locales/es.json';
import {resolveLocale,providerLocale} from './locale';
export const i18n = i18next.createInstance();
void i18n.use(initReactI18next).init({resources:{'pt-BR':{translation:pt},en:{translation:en},es:{translation:es}},lng:'pt-BR',fallbackLng:'pt-BR',keySeparator:false,nsSeparator:false,interpolation:{escapeValue:false}});
export const t = (key:string,values?:Record<string,unknown>):string => values?String(i18n.t(key,values)):String(i18n.t(key));
export const currentLocale=()=>resolveLocale(i18n.language);
export function number(value:number, decimals?:number){return new Intl.NumberFormat(providerLocale(currentLocale()),decimals===undefined?{}:{minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(value);}
export function date(value:string,options?:Intl.DateTimeFormatOptions){return new Intl.DateTimeFormat(providerLocale(currentLocale()),options).format(new Date(value.length===10?value+'T12:00:00':value));}
export function relativeDate(value:string){const seconds=(Date.parse(value)-Date.now())/1000;const unit: Intl.RelativeTimeFormatUnit=Math.abs(seconds)<60?'second':Math.abs(seconds)<3600?'minute':Math.abs(seconds)<86400?'hour':'day';const divider=unit==='second'?1:unit==='minute'?60:unit==='hour'?3600:86400;return new Intl.RelativeTimeFormat(providerLocale(currentLocale()),{numeric:'auto'}).format(Math.round(seconds/divider),unit);}
export function errorText(message:string){if(message.startsWith('[')||message.includes('Invalid')||message.includes('validation'))return t('Algo deu errado. Tente novamente ou volte para o início.');return t(message);}
