'use client';

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { DiscordMember, DiscordChannel } from "@/lib/discord";
import { allocateTeams, AllocationResult, PickMode } from "@/utils/allocation";
import { Pokemon } from "@/data/pokemon";
import { TeamDisplay } from "@/components/TeamDisplay";
import { AddMemberModal } from "@/components/AddMemberModal";
import { SpectatorDisplay } from "@/components/SpectatorDisplay";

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
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [priorityMembers, setPriorityMembers] = useState<DiscordMember[]>([]);
  const [pickMode, setPickMode] = useState<PickMode>('random');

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
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'メンバー一覧の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = () => {
    if (members.length < 10) {
      setError('メンバーが足りません (最低10人必要)');
      return;
    }

    try {
      const result = allocateTeams(
        members,
        {
          role: selectedRoles.length > 0 ? (selectedRoles as Pokemon['role'][]) : undefined,
          attackType: selectedAttackTypes.length > 0 ? (selectedAttackTypes as Pokemon['attackType'][]) : undefined,
          damageType: selectedDamageTypes.length > 0 ? (selectedDamageTypes as Pokemon['damageType'][]) : undefined,
          pickMode: pickMode,
        },
        priorityMembers
      );
      setAllocation(result);

      // 観戦枠のメンバーを次回の優先メンバーとして設定
      setPriorityMembers(result.spectators);

      setError('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました');
    }
  };

  const toggleFilter = (list: string[], setList: (l: string[]) => void, value: string) => {
    if (list.includes(value)) {
      setList(list.filter(v => v !== value));
    } else {
      setList([...list, value]);
    }
  };

  const handleAddMember = (member: DiscordMember) => {
    setMembers(prev => [...prev, member]);
    setAllocation(null);
  };

  const handleRemoveMember = (memberId: string) => {
    setMembers(prev => prev.filter(m => m.id !== memberId));
    setAllocation(null);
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <h3>参加メンバー ({members.length})</h3>
            <button
              className="btn btn-primary"
              onClick={() => setIsAddMemberModalOpen(true)}
              disabled={!selectedGuild}
              style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
            >
              + メンバーを追加
            </button>
          </div>
          {priorityMembers.length > 0 && (
            <p style={{ fontSize: '0.85rem', color: '#fbbf24', marginBottom: '0.5rem' }}>
              ⭐ {priorityMembers.length}人が優先参加枠（前回観戦枠）
            </p>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
            {loading ? <p>Loading...</p> : members.map(m => {
              const isPriority = priorityMembers.some(pm => pm.id === m.id);
              return (
                <div
                  key={m.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.25rem 0.5rem',
                    backgroundColor: isPriority ? '#854d0e' : 'var(--bg-color)',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    border: isPriority ? '1px solid #fbbf24' : 'none'
                  }}
                >
                  {isPriority && <span style={{ fontSize: '0.8rem' }}>⭐</span>}
                  <span>{m.username}</span>
                  <button
                    onClick={() => handleRemoveMember(m.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      padding: '0 0.25rem',
                      fontSize: '1rem',
                      fontWeight: 'bold'
                    }}
                    title="削除"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: 'var(--surface-hover)', borderRadius: '8px' }}>
          <h3 style={{ marginBottom: '1rem' }}>ピックモード選択</h3>
          <select
            value={pickMode}
            onChange={(e) => setPickMode(e.target.value as PickMode)}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '4px',
              backgroundColor: 'var(--bg-color)',
              color: 'white',
              border: '1px solid var(--border-color)',
              fontSize: '1rem',
              marginBottom: '1rem'
            }}
          >
            <option value="random">完全ランダム</option>
            <option value="triple-choice">3択モード（各プレイヤーに3種類のポケモン）</option>
            <option value="balanced">バランス型（全ロール1つずつ）</option>
            <option value="offensive">攻撃型編成（Attacker 3 + Speedster 2）</option>
            <option value="defensive">防御型編成（Defender 2 + Supporter 2 + All-Rounder 1）</option>
            <option value="speed">スピード型編成（Speedster 3 + Attacker 2）</option>
            <option value="role-unified">ロール統一（全員同じロール）</option>
            <option value="physical">物理型統一（全員Physical）</option>
            <option value="special">特殊型統一（全員Special）</option>
            <option value="melee">近接型統一（全員Melee）</option>
            <option value="ranged">遠隔型統一（全員Ranged）</option>
            <option value="chaos">カオスモード（完全ランダム・被りあり）</option>
          </select>
          <p style={{ fontSize: '0.85rem', color: '#999', marginBottom: '1rem' }}>
            ※ピックモードを選択すると、下記の絞り込みオプションは無効になります
          </p>
        </div>

        <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'var(--surface-hover)', borderRadius: '8px', opacity: pickMode !== 'random' ? 0.5 : 1 }}>
          <h3 style={{ marginBottom: '1rem' }}>絞り込みオプション（randomモード時のみ有効）</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#ccc' }}>ロール</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {['Attacker', 'Defender', 'Speedster', 'Supporter', 'All-Rounder'].map(role => (
                  <label key={role} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', cursor: pickMode === 'random' ? 'pointer' : 'not-allowed' }}>
                    <input
                      type="checkbox"
                      checked={selectedRoles.includes(role)}
                      onChange={() => toggleFilter(selectedRoles, setSelectedRoles, role)}
                      disabled={pickMode !== 'random'}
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
                  <label key={type} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', cursor: pickMode === 'random' ? 'pointer' : 'not-allowed' }}>
                    <input
                      type="checkbox"
                      checked={selectedAttackTypes.includes(type)}
                      onChange={() => toggleFilter(selectedAttackTypes, setSelectedAttackTypes, type)}
                      disabled={pickMode !== 'random'}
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
                  <label key={type} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem', cursor: pickMode === 'random' ? 'pointer' : 'not-allowed' }}>
                    <input
                      type="checkbox"
                      checked={selectedDamageTypes.includes(type)}
                      onChange={() => toggleFilter(selectedDamageTypes, setSelectedDamageTypes, type)}
                      disabled={pickMode !== 'random'}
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
            disabled={members.length < 10}
            style={{ fontSize: '1.2rem', padding: '1rem 3rem' }}
          >
            チーム分け・キャラ割り振り開始
          </button>
          {members.length < 10 && members.length > 0 && (
            <p style={{ fontSize: '0.9rem', color: '#999', marginTop: '0.5rem' }}>
              ※チーム分けには最低10人のメンバーが必要です（現在{members.length}人）
            </p>
          )}
        </div>
      </div>

      {allocation && (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', marginBottom: '2rem' }}>
            <TeamDisplay teamName="Team A (オレンジ)" players={allocation.teamA} color="var(--secondary-color)" />
            <TeamDisplay teamName="Team B (パープル)" players={allocation.teamB} color="var(--primary-color)" />
          </div>
          <SpectatorDisplay spectators={allocation.spectators} />
        </>
      )}

      <AddMemberModal
        isOpen={isAddMemberModalOpen}
        onClose={() => setIsAddMemberModalOpen(false)}
        guildId={selectedGuild}
        currentMembers={members}
        onAddMember={handleAddMember}
      />
    </div>
  );
}
