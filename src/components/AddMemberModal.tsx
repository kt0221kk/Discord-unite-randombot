'use client';

import { useState, useEffect } from 'react';
import { DiscordMember } from '@/lib/discord';

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  guildId: string;
  currentMembers: DiscordMember[];
  onAddMember: (member: DiscordMember) => void;
}

export function AddMemberModal({
  isOpen,
  onClose,
  guildId,
  currentMembers,
  onAddMember
}: AddMemberModalProps) {
  const [allMembers, setAllMembers] = useState<DiscordMember[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'discord' | 'custom'>('discord');
  const [customName, setCustomName] = useState('');

  useEffect(() => {
    if (isOpen && guildId) {
      fetchAllMembers();
    }
  }, [isOpen, guildId]);

  const fetchAllMembers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/discord/members?guildId=${guildId}`);
      if (!res.ok) throw new Error('Failed to fetch members');
      const data = await res.json();
      setAllMembers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredMembers = allMembers.filter(member => {
    // 既に追加されているメンバーは除外
    if (currentMembers.some(m => m.id === member.id)) {
      return false;
    }
    // 検索クエリでフィルタリング
    if (searchQuery) {
      return member.username.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const handleAddMember = (member: DiscordMember) => {
    onAddMember(member);
  };

  const handleAddCustomMember = () => {
    if (!customName.trim()) return;
    
    // カスタムメンバーを作成
    const customMember: DiscordMember = {
      id: `custom-${Date.now()}`,
      username: customName.trim(),
      discriminator: '0000',
      avatar: null,
      bot: false
    };
    
    onAddMember(customMember);
    setCustomName('');
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          maxWidth: '600px',
          width: '90%',
          maxHeight: '80vh',
          overflow: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>メンバーを追加</h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'white',
              fontSize: '1.5rem',
              cursor: 'pointer',
              padding: '0.5rem'
            }}
          >
            ×
          </button>
        </div>

        {/* タブ切り替え */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
          <button
            onClick={() => setActiveTab('discord')}
            style={{
              padding: '0.75rem 1.5rem',
              background: 'none',
              border: 'none',
              color: activeTab === 'discord' ? 'var(--primary-color)' : '#999',
              borderBottom: activeTab === 'discord' ? '2px solid var(--primary-color)' : 'none',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            Discordメンバー
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            style={{
              padding: '0.75rem 1.5rem',
              background: 'none',
              border: 'none',
              color: activeTab === 'custom' ? 'var(--primary-color)' : '#999',
              borderBottom: activeTab === 'custom' ? '2px solid var(--primary-color)' : 'none',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            カスタム追加
          </button>
        </div>

        {activeTab === 'discord' ? (
          <>
            <input
              type="text"
              placeholder="メンバーを検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem',
                marginBottom: '1rem',
                borderRadius: '4px',
                backgroundColor: 'var(--surface-hover)',
                color: 'white',
                border: '1px solid var(--border-color)'
              }}
            />

            {loading ? (
              <p>読み込み中...</p>
            ) : (
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {filteredMembers.length === 0 ? (
                  <p style={{ color: '#999', textAlign: 'center' }}>
                    {searchQuery ? '該当するメンバーが見つかりません' : '追加可能なメンバーがいません'}
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {filteredMembers.map(member => (
                      <div
                        key={member.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.75rem',
                          backgroundColor: 'var(--bg-color)',
                          borderRadius: '4px',
                          border: '1px solid var(--border-color)'
                        }}
                      >
                        <span>{member.username}</span>
                        <button
                          className="btn btn-primary"
                          onClick={() => handleAddMember(member)}
                          style={{ padding: '0.25rem 1rem', fontSize: '0.9rem' }}
                        >
                          追加
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div>
            <p style={{ color: '#ccc', marginBottom: '1rem', fontSize: '0.9rem' }}>
              Discordに登録されていない人の名前を入力して追加できます
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                placeholder="名前を入力..."
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleAddCustomMember();
                  }
                }}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  borderRadius: '4px',
                  backgroundColor: 'var(--surface-hover)',
                  color: 'white',
                  border: '1px solid var(--border-color)'
                }}
              />
              <button
                className="btn btn-primary"
                onClick={handleAddCustomMember}
                disabled={!customName.trim()}
                style={{ padding: '0.75rem 1.5rem' }}
              >
                追加
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
