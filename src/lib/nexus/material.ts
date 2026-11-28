export const MAX_MATERIAL=50000;
export type Material={name:string;text:string;kind:'pdf'|'image'};
export function parseMaterial(value:unknown):Material|undefined{
 if(value===undefined||value===null)return undefined;
 if(!value||typeof value!=='object')throw Error('Material inválido.');
 const v=value as Record<string,unknown>;
 if(typeof v.name!=='string'||!v.name.trim()||v.name.length>200||typeof v.text!=='string'||!v.text.trim()||v.text.length>MAX_MATERIAL||(v.kind!=='pdf'&&v.kind!=='image'))throw Error('Material inválido ou muito longo.');
 return {name:v.name.trim(),text:v.text.trim(),kind:v.kind};
}
