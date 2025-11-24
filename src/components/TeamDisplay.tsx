import { Player } from "@/utils/allocation";
import { PokemonCard } from "./PokemonCard";

interface TeamDisplayProps {
  teamName: string;
  players: Player[];
  color: string;
}

export function TeamDisplay({ teamName, players, color }: TeamDisplayProps) {
  return (
    <div className="team-display" style={{ flex: 1, minWidth: '300px' }}>
      <h2 style={{ 
        color: color, 
        borderBottom: `2px solid ${color}`, 
        paddingBottom: '0.5rem',
        marginBottom: '1rem' 
      }}>
        {teamName} ({players.length})
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {players.map((player) => (
          <div key={player.id} style={{
            backgroundColor: 'var(--surface-color)',
            padding: '1rem',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: player.pokemonOptions ? '1rem' : '0'
            }}>
              <img
                src={player.avatar ? `https://cdn.discordapp.com/avatars/${player.id}/${player.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png'}
                alt={player.username}
                style={{ width: '40px', height: '40px', borderRadius: '50%' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 'bold' }}>{player.username}</div>
                {player.pokemonOptions && (
                  <div style={{ fontSize: '0.85rem', color: '#fbbf24', marginTop: '0.25rem' }}>
                    3択から選択可能
                  </div>
                )}
              </div>
            </div>

            {/* 3択モードの場合は3つのポケモンを横並びで表示 */}
            {player.pokemonOptions ? (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {player.pokemonOptions.map((pokemon, index) => (
                  <div key={index} style={{ flex: '1 1 150px', minWidth: '140px' }}>
                    <PokemonCard pokemon={pokemon} />
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ width: '150px', marginLeft: 'auto' }}>
                <PokemonCard pokemon={player.assignedPokemon} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
