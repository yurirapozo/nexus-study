export const archives=[
 {id:'obmep',name:'OBMEP',description:'Matemática · nível 2 (8º e 9º ano)',url:'https://www.obmep.org.br/provas.htm',pages:['https://www.obmep.org.br/provas.htm','https://www.obmep.org.br/banco.htm']},
 {id:'enem',name:'ENEM / Inep',description:'Linguagens e matemática · ensino médio',url:'https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos',pages:[2026,2025,2024].map(y=>`https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos/${y}`)},
 {id:'fuvest',name:'Fuvest',description:'Vestibular · questões avançadas',url:'https://www.fuvest.br/acervo-vestibular/',pages:[2026,2025,2024].map(y=>`https://www.fuvest.br/acervo-vestibular-${y}/`)}
] as const;
export type ArchiveId=typeof archives[number]['id'];
export type AtlasDocument={title:string;url:string;catalogUrl:string;archive:ArchiveId;kind:'prova'|'gabarito'|'material'};
export function allowedPdf(raw:string,archive:ArchiveId){try{const u=new URL(raw);if(u.protocol!=='https:'||u.port||u.username||u.password||u.search||!u.pathname.toLowerCase().endsWith('.pdf'))return false;
 if(archive==='enem')return u.hostname==='download.inep.gov.br'&&u.pathname.startsWith('/enem/provas_e_gabaritos/');
 if(archive==='fuvest')return (u.hostname==='www.fuvest.br'||u.hostname==='fuvest.br')&&u.pathname.startsWith('/wp-content/uploads/');
 return (u.hostname==='www.obmep.org.br'||u.hostname==='obmep.org.br'||u.hostname==='www.impa.br'||u.hostname==='impa.br')&&/^\/(?:provas|docs|banco|uploads|wp-content\/uploads|images)\//i.test(u.pathname);
 }catch{return false;}}
function text(s:string){return s.replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();}
function normalize(s:string){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
export function extractDocuments(html:string,page:string,archive:ArchiveId):AtlasDocument[]{const seen=new Set<string>();const docs:AtlasDocument[]=[];
 for(const m of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a\s*>/gi)){try{const u=new URL((m[1]??m[2]??m[3]).replace(/&amp;/g,'&'),page);u.hash='';if(!allowedPdf(u.href,archive)||seen.has(u.href))continue;seen.add(u.href);const file=decodeURIComponent(u.pathname.split('/').pop()||'PDF');const label=text(m[4]);const context=normalize(label+' '+file);const kind=/gabarito|solu[cç][aã]o|respostas|_gb_/i.test(context)?'gabarito':/prova|caderno|_pv_|fase/i.test(context)?'prova':'material';docs.push({title:(label.length>3?label+' · ':'')+file,url:u.href,catalogUrl:page,archive,kind});}catch{/* malformed link */}}
 return docs;}
export function filterDocuments(docs:AtlasDocument[],query:string,kind:string){const terms=normalize(query).split(/\s+/).filter(Boolean);return docs.filter(d=>kind==='all'||kind===d.kind).filter(d=>terms.every(t=>normalize(d.title+' '+d.url+' '+d.catalogUrl).includes(t))).slice(0,80);}
