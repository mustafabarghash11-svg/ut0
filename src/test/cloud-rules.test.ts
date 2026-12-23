// @vitest-environment node
import { createClient } from '@supabase/supabase-js';
import { writeFileSync } from 'node:fs';
import { describe,it,expect,beforeAll } from 'vitest';
const url=process.env['SUPABASE_URL'];
const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
const token=process.env['ULTRA_TEST_ACCESS_TOKEN'];
const userId=process.env['ULTRA_TEST_USER_ID'];
function client(authorized:boolean){return createClient(url!,key!,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:authorized?{Authorization:`Bearer ${token}`}:{},fetch:(input,init)=>{const headers=new Headers(init?.headers);if(!authorized)headers.delete('Authorization');headers.set('apikey',key!);return fetch(input,{...init,headers});}}});}
describe.skipIf(!token||!userId||!url||!key).sequential('Cloud shop, rewards and access rules',()=>{
 let itemId='',tournamentId='',orderId='';
 let api:ReturnType<typeof client>,guest:ReturnType<typeof client>;
 function record(){writeFileSync('/tmp/ultra-rule-fixtures.json',JSON.stringify({itemId,tournamentId,orderId,userId}));}
 beforeAll(async()=>{
  api=client(true);guest=client(false);
  const i=await api.from('shop_items').insert({name:'ULTRA rule test',price_points:25,stock:1,is_active:true}).select('id').single();
  expect(i.error).toBeNull();itemId=i.data!.id;
  const t=await api.from('tournaments').insert({title:'ULTRA rule test',game:'Fortnite',start_date:'2027-01-01T20:00:00Z',status:'open',max_participants:16}).select('id').single();
  expect(t.error).toBeNull();tournamentId=t.data!.id;
  expect((await api.from('profiles').update({points:100,xp:0,level:1}).eq('user_id',userId!)).error).toBeNull();record();
 });
 it('deducts the actual item price and decrements stock atomically',async()=>{
  const r=await api.rpc('redeem_shop_item',{_item_id:itemId,_user_notes:'test'});expect(r.error).toBeNull();orderId=r.data;record();
  const profile=await api.from('profiles').select('points').eq('user_id',userId!).single();expect(profile.data?.points).toBe(75);
  const item=await api.from('shop_items').select('stock').eq('id',itemId).single();expect(item.data?.stock).toBe(0);
 });
 it('rejects an out-of-stock redemption without deducting more points',async()=>{
  expect((await api.rpc('redeem_shop_item',{_item_id:itemId,_user_notes:''})).error).not.toBeNull();
  expect((await api.from('profiles').select('points').eq('user_id',userId!).single()).data?.points).toBe(75);
 });
 it('rejects insufficient balance without consuming stock',async()=>{
  expect((await api.from('shop_items').update({stock:1,price_points:1000}).eq('id',itemId)).error).toBeNull();
  expect((await api.rpc('redeem_shop_item',{_item_id:itemId,_user_notes:''})).error).not.toBeNull();
  expect((await api.from('shop_items').select('stock').eq('id',itemId).single()).data?.stock).toBe(1);
 });
 it('awards registration rewards only once for each user and tournament',async()=>{
  const row={user_id:userId!,tournament_id:tournamentId,status:'pending'};
  expect((await api.from('tournament_registrations').insert(row)).error).toBeNull();
  expect((await api.from('tournament_registrations').delete().eq('user_id',userId!).eq('tournament_id',tournamentId)).error).toBeNull();
  expect((await api.from('tournament_registrations').insert(row)).error).toBeNull();
  const p=await api.from('profiles').select('points,xp,level').eq('user_id',userId!).single();
  expect(p.data).toEqual({points:85,xp:50,level:1});
 });
 it('removes the temporary admin role before member permission checks',async()=>{
  expect((await api.from('user_roles').delete().eq('user_id',userId!).eq('role','admin')).error).toBeNull();
  expect((await api.rpc('has_role',{_user_id:userId!,_role:'admin'})).data).toBe(false);
 });
 it('blocks member reward edits and reward adjustments',async()=>{
  expect((await api.from('profiles').update({points:99999}).eq('user_id',userId!)).error).not.toBeNull();
  expect((await api.rpc('adjust_member_rewards',{_user_id:userId!,_amount:50,_kind:'points'})).error).not.toBeNull();
  expect((await api.from('profiles').select('points').eq('user_id',userId!).single()).data?.points).toBe(85);
 });
 it('blocks direct fabricated orders',async()=>{
  expect((await api.from('shop_orders').insert({user_id:userId!,item_id:itemId,points_spent:0})).error).not.toBeNull();
 });
 it('keeps orders and registration details unavailable to signed-out visitors',async()=>{
  const orders=await guest.from('shop_orders').select('id').eq('id',orderId);
  expect(orders.error!==null||orders.data?.length===0).toBe(true);
  const regs=await guest.from('tournament_registrations').select('id').eq('tournament_id',tournamentId);
  expect(regs.error!==null||regs.data?.length===0).toBe(true);
  const counts=await guest.rpc('get_tournament_counts');expect(counts.error).toBeNull();
  expect(counts.data?.find((r:{tournament_id:string})=>r.tournament_id===tournamentId)?.participant_count).toBe(1);
 });
 it('blocks self-promotion to administrator and public content edits',async()=>{
  expect((await api.from('user_roles').insert({user_id:userId!,role:'admin'})).error).not.toBeNull();
  expect((await api.from('site_data').upsert({id:'main',data:{siteName:'forbidden'}})).error).not.toBeNull();
 });
 it('rejects self-approved registrations',async()=>{
  expect((await api.from('tournament_registrations').delete().eq('user_id',userId!).eq('tournament_id',tournamentId)).error).toBeNull();
  expect((await api.from('tournament_registrations').insert({user_id:userId!,tournament_id:tournamentId,status:'approved'})).error).not.toBeNull();
 });
});
