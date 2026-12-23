import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SideNav } from "@/components/SideNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UltraLogo } from "@/components/UltraLogo";
export const Route = createFileRoute("/auth")({head:()=>({meta:[{title:"تسجيل الدخول — ULTRA TEAM"},{name:"description",content:"سجل حسابك للانضمام إلى بطولات ومتجر ULTRA TEAM."},{property:"og:title",content:"تسجيل الدخول — ULTRA TEAM"},{property:"og:description",content:"حساب أعضاء فريق ULTRA TEAM"},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),component:AuthPage});
function AuthPage(){
 const navigate=useNavigate();
 const [mode,setMode]=useState<"login"|"signup"|"reset">("login");
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [name,setName]=useState("");
 const [loading,setLoading]=useState(false);const [message,setMessage]=useState("");const [mounted,setMounted]=useState(false);
 useEffect(()=>{setMounted(true);const {data:sub}=supabase.auth.onAuthStateChange((_,s)=>{if(s)navigate({to:"/account"});});supabase.auth.getSession().then(({data:{session}})=>{if(session)navigate({to:"/account"});});return()=>sub.subscription.unsubscribe();},[navigate]);
 async function submit(e:React.FormEvent){e.preventDefault();setLoading(true);setMessage("");try{
 if(mode==="reset"){const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/reset-password`});if(error)throw error;setMessage("إذا كان البريد مسجلاً، رح توصلك رسالة استعادة كلمة المرور.");}
 else if(mode==="signup"){const {error}=await supabase.auth.signUp({email,password,options:{data:{display_name:name.trim()},emailRedirectTo:`${window.location.origin}/account`}});if(error)throw error;setMessage("راجع بريدك الإلكتروني وأكد حسابك، ثم سجل دخولك.");}
 else {const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;}
 }catch{setMessage("تعذر إكمال الطلب. تأكد من بياناتك وتأكيد بريدك وحاول مرة أخرى.");}finally{setLoading(false);}}
 return <div dir="rtl" className="min-h-screen bg-background text-foreground flex items-center justify-center px-6 py-20"><SideNav/><div className="w-full max-w-md"><Link to="/" className="flex justify-center mb-6"><UltraLogo className="h-20 w-20"/></Link><div className="rounded-2xl bg-card border border-border p-8 shadow-2xl space-y-6"><h1 className="text-3xl font-bold text-center">{mode==="signup"?"إنشاء حساب":mode==="reset"?"استعادة كلمة المرور":"تسجيل الدخول"}</h1><p className="text-muted-foreground text-sm text-center">حسابك للبطولات ومتجر النقاط في ULTRA TEAM</p><form onSubmit={submit} className="space-y-4">{mode==="signup"&&<div><Label htmlFor="display-name">اسم العرض</Label><Input id="display-name" value={name} onChange={e=>setName(e.target.value)} minLength={2} maxLength={40} required autoComplete="nickname"/></div>}<div><Label htmlFor="email">البريد الإلكتروني</Label><Input id="email" type="email" dir="ltr" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></div>{mode!=="reset"&&<div><Label htmlFor="password">كلمة المرور</Label><Input id="password" type="password" minLength={8} autoComplete={mode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} required/></div>}{message&&<p role="status" className="text-sm text-accent">{message}</p>}<Button disabled={loading||!mounted} className="w-full" type="submit">{loading?"جاري المعالجة...":mode==="signup"?"إنشاء حساب":mode==="reset"?"إرسال رابط الاستعادة":"دخول"}</Button></form><div className="flex flex-wrap justify-center gap-3"><Button variant="link" onClick={()=>{setMode(mode==="signup"?"login":"signup");setMessage("");}}>{mode==="signup"?"عندي حساب":"إنشاء حساب جديد"}</Button><Button variant="link" onClick={()=>{setMode(mode==="reset"?"login":"reset");setMessage("");}}>{mode==="reset"?"العودة للدخول":"نسيت كلمة المرور؟"}</Button></div><p className="text-xs text-muted-foreground text-center">دخول ديسكورد غير متاح حالياً. استخدم بريدك الإلكتروني.</p></div></div></div>;
}
