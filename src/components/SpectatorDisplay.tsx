'use client';

import { Spectator } from '@/utils/allocation';

interface SpectatorDisplayProps {
  spectators: Spectator[];
}

export function SpectatorDisplay({ spectators }: SpectatorDisplayProps) {
  if (spectators.length === 0) return null;

  return (
    <div className="card" style={{ flex: '1 1 100%', backgroundColor: 'var(--surface-hover)' }}>
      <h2 style={{ marginBottom: '1rem', color: '#fbbf24' }}>
        観戦枠 ({spectators.length}人)
      </h2>
      <p style={{ fontSize: '0.9rem', color: '#ccc', marginBottom: '1rem' }}>
        ※次回のチーム分けで優先的に参加できます
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        {spectators.map(spectator => (
          <div
            key={spectator.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              backgroundColor: 'var(--bg-color)',
              borderRadius: '8px',
              border: '2px solid #fbbf24'
            }}
          >
            {spectator.avatar && (
              <img
                src={`https://cdn.discordapp.com/avatars/${spectator.id}/${spectator.avatar}.png?size=64`}
                alt={spectator.username}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%'
                }}
              />
            )}
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>
                {spectator.username}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#fbbf24' }}>
                次回優先
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
