import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
export function publicClient(){
 // Hosts outside Lovable set no runtime variables; the public values inlined at build time are the same backend.
 const url=process.env["SUPABASE_URL"]||import.meta.env["VITE_SUPABASE_URL"];const key=process.env["SUPABASE_PUBLISHABLE_KEY"]||import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
 if(!url||!key)throw new Error("تعذر الاتصال بالموقع");
 return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith("sb_")&&headers.get("Authorization")===`Bearer ${key}`)headers.delete("Authorization");headers.set("apikey",key);return fetch(input,{...init,headers});}}});
}
