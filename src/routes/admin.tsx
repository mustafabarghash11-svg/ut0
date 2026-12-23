import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/AdminPanel";
export const Route = createFileRoute("/admin")({ head: () => ({meta: [{title: "لوحة الإدارة — ULTRA TEAM"}, {name: "robots", content: "noindex"}]}), component: AdminPage });
