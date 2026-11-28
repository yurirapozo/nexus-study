export type Rating='again'|'hard'|'good'|'easy';
export type RecallCard={front:string;back:string;due:number;interval:number;reviews:number};
export type RecallDeck={topic:string;cards:RecallCard[]};
const day=86400000;
export function rateCard(card:RecallCard,rating:Rating,now=Date.now()):RecallCard {
 const interval=rating==='again'?0:rating==='hard'?1:rating==='good'?Math.max(3,Math.ceil(card.interval*2)):Math.max(7,Math.ceil(card.interval*3));
 const bounded=Math.min(365,interval);
 return {...card,interval:bounded,due:now+(rating==='again'?600000:bounded*day),reviews:card.reviews+1};
}
export function parseCards(text:string,now=Date.now()):RecallCard[]{
 const parsed:unknown=JSON.parse(text.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'').trim());
 if(!Array.isArray(parsed)||parsed.length!==8)throw Error('A IA não retornou oito cartões válidos. Tente novamente.');
 const seen=new Set<string>();return parsed.map((item:unknown)=>{
 if(!item||typeof item!=='object')throw Error('Cartão inválido.');const {front,back}=item as Record<string,unknown>;
 if(typeof front!=='string'||typeof back!=='string'||!front.trim()||!back.trim()||front.length>500||back.length>1200)throw Error('Cartão inválido.');
 const key=front.trim().toLowerCase().replace(/\s+/g,' ');if(seen.has(key))throw Error('Cartões duplicados. Tente novamente.');seen.add(key);
 return {front:front.trim(),back:back.trim(),due:now,interval:0,reviews:0};
 });
}
