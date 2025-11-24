import { NextRequest, NextResponse } from "next/server";
import { getGuildChannels, getGuildMembers } from "@/lib/discord";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const guildId = searchParams.get("guildId");

  if (!guildId) {
    return NextResponse.json({ error: "Guild ID is required" }, { status: 400 });
  }

  try {
    // Note: This uses the BOT token to fetch channels.
    // The bot must be in the guild.
    const channels = await getGuildChannels(guildId);
    return NextResponse.json(channels);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch channels" }, { status: 500 });
  }
}
