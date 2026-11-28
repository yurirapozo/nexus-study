import {createClient} from '@supabase/supabase-js';
export async function authorize(req:Request){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,owner=process.env.NEXUS_OWNER_ID;
 if(!url||!key||!owner)return {error:Response.json({error:'Configure o Supabase e NEXUS_OWNER_ID no servidor.'},{status:503})};
 const match=req.headers.get('authorization')?.match(/^Bearer (\S+)$/i);
 if(!match)return {error:Response.json({error:'Entre na sua conta NEXUS.'},{status:401})};
 try{
  const jwt=match[1];const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:`Bearer ${jwt}`}}});
  const {data:{user},error}=await db.auth.getUser(jwt);
  if(error||!user)return {error:Response.json({error:'Sessão inválida. Entre novamente.'},{status:401})};
  if(user.id!==owner)return {error:Response.json({error:'Esta versão é de uso privado.'},{status:403})};
  return {db,user};
 }catch{return {error:Response.json({error:'Não foi possível verificar sua sessão.'},{status:503})};}
}
