import { NextRequest, NextResponse } from "next/server";
import { getGuildMembers, getVoiceChannelMembers } from "@/lib/discord"; // Re-import

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const guildId = searchParams.get("guildId");
  const channelId = searchParams.get("channelId");

  if (!guildId) {
    return NextResponse.json({ error: "Guild ID is required" }, { status: 400 });
  }

  try {
    let members;
    if (channelId) {
      // Fetch members in specific voice channel (Real-time)
      members = await getVoiceChannelMembers(guildId, channelId);
    } else {
      // Fetch all guild members (REST)
      members = await getGuildMembers(guildId);
    }
    
    return NextResponse.json(members);
  } catch (error: unknown) {
    console.error(error);
    if (error && typeof error === 'object' && 'code' in error && error.code === 50001) {
      return NextResponse.json({ 
        error: "Missing Access: Bot lacks 'Server Members Intent'. Please enable it in the Discord Developer Portal." 
      }, { status: 403 });
    }
    return NextResponse.json({ error: "Failed to fetch members" }, { status: 500 });
  }
}
