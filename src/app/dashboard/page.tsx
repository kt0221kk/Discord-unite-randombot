'use client';

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { DiscordMember, DiscordChannel } from "@/lib/discord";
import { allocateTeams, AllocationResult } from "@/utils/allocation";
import { TeamDisplay } from "@/components/TeamDisplay";

interface Guild {
  id: string;
  name: string;
  icon: string | null;
  hasBot: boolean;
}

export default function Dashboard() {
  const { data: session } = useSession();
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [selectedGuild, setSelectedGuild] = useState<string>('');
  const [channels, setChannels] = useState<DiscordChannel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string>('');
  const [members, setMembers] = useState<DiscordMember[]>([]);
  const [allocation, setAllocation] = useState<AllocationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedAttackTypes, setSelectedAttackTypes] = useState<string[]>([]);
  const [selectedDamageTypes, setSelectedDamageTypes] = useState<string[]>([]);

  useEffect(() => {
    if (session?.accessToken) {
      fetchGuilds();
    }
  }, [session]);

  const fetchGuilds = async () => {
    try {
      const res = await fetch('/api/discord/guilds');
      if (!res.ok) throw new Error('Failed to fetch guilds');
      const data = await res.json();
      setGuilds(data);
    } catch (err) {
      console.error(err);
      setError('サーバー一覧の取得に失敗しました');
    }
  };

  const handleGuildChange = async (guildId: string) => {
    setSelectedGuild(guildId);
    setSelectedChannel('');
    setMembers([]);
    setAllocation(null);
    setChannels([]);
    
    if (!guildId) return;

    try {
      const res = await fetch(`/api/discord/channels?guildId=${guildId}`);
      if (!res.ok) throw new Error('Failed to fetch channels');
      const data = await res.json();
      setChannels(data);
    } catch (err) {
      console.error(err);
      setError('チャンネル一覧の取得に失敗しました。Botがサーバーに導入されているか確認してください。');
    }
  };

  const handleChannelChange = async (channelId: string) => {
    setSelectedChannel(channelId);
    setAllocation(null);
    
    if (!channelId || !selectedGuild) return;
    
    setLoading(true);
    try {
      // If a channel is selected, fetch members from that channel (Real-time)
      // Otherwise fetch all members (REST)
      const url = channelId 
        ? `/api/discord/members?guildId=${selectedGuild}&channelId=${channelId}`
        : `/api/discord/members?guildId=${selectedGuild}`;
        
      const res = await fetch(url);
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch members');
      }
      
      setMembers(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'メンバー一覧の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = () => {
    if (members.length < 2) {
      setError('メンバーが足りません (最低2人)');
      return;
    }
    
    try {
      const result = allocateTeams(members, {
        role: selectedRoles.length > 0 ? selectedRoles as any : undefined,
        attackType: selectedAttackTypes.length > 0 ? selectedAttackTypes as any : undefined,
        damageType: selectedDamageTypes.length > 0 ? selectedDamageTypes as any : undefined,
      });
      setAllocation(result);
      setError('');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const toggleFilter = (list: string[], setList: (l: string[]) => void, value: string) => {
    if (list.includes(value)) {
      setList(list.filter(v => v !== value));
    } else {
      setList([...list, value]);
    }
  };

  return (
    <div className="container">
      <h1 className="title">Dashboard</h1>
      
      {error && (
        <div style={{ backgroundColor: '#ef4444', color: 'white', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>サーバー選択</label>
            <select 
              value={selectedGuild} 
              onChange={(e) => handleGuildChange(e.target.value)}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', backgroundColor: 'var(--surface-hover)', color: 'white', border: '1px solid var(--border-color)' }}
            >
              <option value="">選択してください</option>
              {guilds.map(g => (
                <option key={g.id} value={g.id} disabled={!g.hasBot}>
                  {g.name} {!g.hasBot ? '(Bot未導入)' : ''}
                </option>
              ))}
            </select>
            {!selectedGuild && guilds.length > 0 && (
              <p style={{ fontSize: '0.8rem', color: '#999', marginTop: '0.5rem' }}>
                ※「Bot未導入」のサーバーには、Botを招待する必要があります。
              </p>
            )}
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>ボイスチャンネル (メンバー取得用)</label>
            <select 
              value={selectedChannel} 
              onChange={(e) => handleChannelChange(e.target.value)}
              disabled={!selectedGuild}
              style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', backgroundColor: 'var(--surface-hover)', color: 'white', border: '1px solid var(--border-color)' }}
            >
              <option value="">全メンバーを表示 (またはチャンネル選択)</option>
              {channels.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <p style={{ fontSize: '0.8rem', color: '#999', marginTop: '0.25rem' }}>
              ※現在、REST APIの制限により全メンバーが取得される場合があります。
            </p>
          </div>
        </div>

        <div style={{ marginTop: '1rem' }}>
          <h3>参加メンバー ({members.length})</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
            {loading ? <p>Loading...</p> : members.map(m => (
              <div key={m.id} style={{ padding: '0.25rem 0.5rem', backgroundColor: 'var(--bg-color)', borderRadius: '4px', fontSize: '0.9rem' }}>
                {m.username}
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: 'var(--surface-hover)', borderRadius: '8px' }}>
          <h3 style={{ marginBottom: '1rem' }}>絞り込みオプション</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#ccc' }}>ロール</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {['Attacker', 'Defender', 'Speedster', 'Supporter', 'All-Rounder'].map(role => (
                  <label key={role} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedRoles.includes(role)}
                      onChange={() => toggleFilter(selectedRoles, setSelectedRoles, role)}
                    />
                    {role}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#ccc' }}>攻撃タイプ</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {['Melee', 'Ranged'].map(type => (
                  <label key={type} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedAttackTypes.includes(type)}
                      onChange={() => toggleFilter(selectedAttackTypes, setSelectedAttackTypes, type)}
                    />
                    {type}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#ccc' }}>ダメージタイプ</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {['Physical', 'Special'].map(type => (
                  <label key={type} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={selectedDamageTypes.includes(type)}
                      onChange={() => toggleFilter(selectedDamageTypes, setSelectedDamageTypes, type)}
                    />
                    {type}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <button 
            className="btn btn-primary" 
            onClick={handleGenerate}
            disabled={members.length < 2}
            style={{ fontSize: '1.2rem', padding: '1rem 3rem' }}
          >
            チーム分け・キャラ割り振り開始
          </button>
        </div>
      </div>

      {allocation && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
          <TeamDisplay teamName="Team A (オレンジ)" players={allocation.teamA} color="var(--secondary-color)" />
          <TeamDisplay teamName="Team B (パープル)" players={allocation.teamB} color="var(--primary-color)" />
        </div>
      )}
    </div>
  );
}
