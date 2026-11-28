export const MAX_MATERIAL=50000;
export type Material={name:string;text:string;kind:'pdf'|'image';sourceUrl?:string};
export function parseMaterial(value:unknown):Material|undefined{
 if(value===undefined||value===null)return undefined;
 if(!value||typeof value!=='object')throw Error('Material inválido.');
 const v=value as Record<string,unknown>;
 if(typeof v.name!=='string'||!v.name.trim()||v.name.length>200||typeof v.text!=='string'||!v.text.trim()||v.text.length>MAX_MATERIAL||(v.kind!=='pdf'&&v.kind!=='image'))throw Error('Material inválido ou muito longo.');
 let sourceUrl:string|undefined;if(typeof v.sourceUrl==='string'&&v.sourceUrl.length<=2000){try{const u=new URL(v.sourceUrl);if(u.protocol==='https:'&&!u.username&&!u.password)sourceUrl=u.href;}catch{/* invalid source */}}
 return {name:v.name.trim(),text:v.text.trim(),kind:v.kind,sourceUrl};
}
