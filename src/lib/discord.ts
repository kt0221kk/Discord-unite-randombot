import { REST } from '@discordjs/rest';
import { Routes, Client, GatewayIntentBits, ChannelType } from 'discord.js';

const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;

if (!DISCORD_BOT_TOKEN) {
  console.error("DISCORD_BOT_TOKEN is not set");
}

const rest = new REST({ version: '10' }).setToken(DISCORD_BOT_TOKEN || '');

// Singleton Client for Voice State caching
let botClient: Client | null = null;

export async function getBotClient(): Promise<Client> {
  if (botClient && botClient.isReady()) {
    return botClient;
  }

  if (!botClient) {
    botClient = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMembers,
      ],
    });

    await botClient.login(DISCORD_BOT_TOKEN);
    
    // Wait for ready
    if (!botClient.isReady()) {
      await new Promise<void>((resolve) => {
        botClient!.once('ready', () => resolve());
      });
    }
  }
  
  return botClient;
}

export interface DiscordMember {
  id: string;
  username: string;
  discriminator: string;
  avatar: string | null;
  bot?: boolean;
}

export interface DiscordChannel {
  id: string;
  name: string;
  type: ChannelType;
}

export interface DiscordGuild {
  id: string;
  name: string;
  icon: string | null;
}

export async function getBotGuilds(): Promise<DiscordGuild[]> {
  try {
    const guilds = (await rest.get(Routes.userGuilds())) as { id: string, name: string, icon: string | null }[];
    return guilds.map(g => ({
      id: g.id,
      name: g.name,
      icon: g.icon,
    }));
  } catch (error) {
    console.error("Error fetching bot guilds:", error);
    return [];
  }
}

export async function getGuildMembers(guildId: string): Promise<DiscordMember[]> {
  try {
    console.log(`Fetching members for guild: ${guildId}`);
    const members = (await rest.get(
      Routes.guildMembers(guildId),
      { query: new URLSearchParams({ limit: '1000' }) }
    )) as { user: { id: string, username: string, discriminator: string, avatar: string | null, bot?: boolean } }[];

    console.log(`Fetched ${members.length} members`);

    return members.map(m => ({
      id: m.user.id,
      username: m.user.username,
      discriminator: m.user.discriminator,
      avatar: m.user.avatar,
      bot: m.user.bot,
    }));
  } catch (error) {
    console.error("Error fetching guild members:", error);
    return [];
  }
}

export async function getGuildChannels(guildId: string): Promise<DiscordChannel[]> {
  try {
    const channels = (await rest.get(Routes.guildChannels(guildId))) as { id: string, name: string, type: number }[];
    return channels
      .filter(c => c.type === 2) // 2 is GuildVoice
      .map(c => ({
        id: c.id,
        name: c.name,
        type: c.type,
      }));
  } catch (error) {
    console.error("Error fetching guild channels:", error);
    return [];
  }
}

export async function getVoiceChannelMembers(guildId: string, channelId: string): Promise<DiscordMember[]> {
  try {
    const client = await getBotClient();
    const guild = await client.guilds.fetch(guildId);
    const channel = await guild.channels.fetch(channelId);

    if (!channel || !channel.isVoiceBased()) {
      return [];
    }

    return channel.members.map(m => ({
      id: m.id,
      username: m.user.username,
      discriminator: m.user.discriminator,
      avatar: m.user.avatar,
      bot: m.user.bot,
    }));
  } catch (error) {
    console.error("Error fetching voice channel members:", error);
    return [];
  }
}
