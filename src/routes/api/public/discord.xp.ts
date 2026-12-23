import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Bot-Secret",
};

const Schema = z.object({
  discord_username: z.string().min(1).max(100).optional(),
  user_id: z.string().uuid().optional(),
  amount: z.number().int().min(-100000).max(100000),
  reason: z.string().max(280).optional(),
}).refine((d) => d.discord_username || d.user_id, { message: "discord_username or user_id required" });

export const Route = createFileRoute("/api/public/discord/xp")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: corsHeaders }),
      POST: async ({ request }) => {
        const secret = request.headers.get("x-bot-secret");
        if (!secret || secret !== process.env["DISCORD_BOT_SECRET"]) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }
        let body: unknown;
        try { body = await request.json(); } catch {
          return new Response(JSON.stringify({ error: "Invalid JSON" }), { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } });
        }
        const parsed = Schema.safeParse(body);
        if (!parsed.success) {
          return new Response(JSON.stringify({ error: parsed.error.issues }), { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } });
        }
        const { discord_username, user_id, amount } = parsed.data;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        let query = supabaseAdmin.from("profiles").select("user_id, xp, level");
        query = user_id ? query.eq("user_id", user_id) : query.eq("discord_username", discord_username!);
        const { data: profile, error: pErr } = await query.maybeSingle();
        if (pErr) return new Response(JSON.stringify({ error: "تعذر قراءة الحساب" }), { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } });
        if (!profile) return new Response(JSON.stringify({ error: "User not found" }), { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } });

        const { data: result, error: updateError } = await supabaseAdmin.rpc("adjust_member_rewards", { _user_id: profile.user_id, _amount: amount, _kind: "xp" });
        if (updateError) return new Response(JSON.stringify({ error: "تعذر تحديث الرصيد" }), {status:500,headers:{"Content-Type":"application/json",...corsHeaders}});
        return new Response(JSON.stringify(result), {status:200,headers:{"Content-Type":"application/json",...corsHeaders}});
      },
    },
  },
});
