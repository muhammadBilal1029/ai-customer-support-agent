import { Module, Controller, Get, Post, Body, BadRequestException } from "@nestjs/common";
@Controller() class ChatController {
  @Get("health") health() { return { status: "ok" }; }
  @Post("chat") async chat(@Body() body: { message?: unknown }) {
    if (typeof body?.message !== "string" || !body.message.trim() || body.message.length > 2000) throw new BadRequestException("Invalid message");
    const url = process.env.AI_SERVICE_URL;
    if (!url) return { reply: "The AI knowledge service is not configured yet. Please contact a human agent." };
    try { const response = await fetch(url.replace(/\/$/, "") + "/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: body.message }), signal: AbortSignal.timeout(10000) }); if (!response.ok) throw new Error("AI unavailable"); const result: unknown = await response.json(); return { reply: typeof result === "object" && result !== null && "reply" in result && typeof result.reply === "string" ? result.reply : "Please contact a human agent.", sources: typeof result === "object" && result !== null && "sources" in result && Array.isArray(result.sources) ? result.sources : [] }; }
    catch { return { reply: "Support is temporarily unavailable. Please contact a human agent." }; }
  }
}
@Module({ controllers: [ChatController] }) export class AppModule {}
