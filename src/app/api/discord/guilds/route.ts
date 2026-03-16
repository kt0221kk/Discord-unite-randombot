import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session || !session.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const response = await fetch("https://discord.com/api/users/@me/guilds", {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
      },
    });

    if (!response.ok) {
      const text = await response.text();
      console.error(`Failed to fetch guilds: ${response.status} ${response.statusText}`, text);
      throw new Error(`Failed to fetch guilds: ${response.status} ${response.statusText}`);
    }

    const userGuilds = await response.json();

    // Also fetch guilds the bot is in
    const { getBotGuilds } = await import("@/lib/discord");
    const botGuilds = await getBotGuilds();
    const botGuildIds = new Set(botGuilds.map(g => g.id));

    // Mark guilds where bot is present
    const guilds = userGuilds.map((g: { id: string; [key: string]: unknown }) => ({
      ...g,
      hasBot: botGuildIds.has(g.id)
    })).sort((a: { hasBot: boolean }, b: { hasBot: boolean }) => (b.hasBot === a.hasBot) ? 0 : b.hasBot ? 1 : -1);

    return NextResponse.json(guilds);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
