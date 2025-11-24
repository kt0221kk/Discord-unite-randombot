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
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem',
            backgroundColor: 'var(--surface-color)',
            padding: '1rem',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border-color)'
          }}>
            <img 
              src={player.avatar ? `https://cdn.discordapp.com/avatars/${player.id}/${player.avatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png'} 
              alt={player.username}
              style={{ width: '40px', height: '40px', borderRadius: '50%' }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold' }}>{player.username}</div>
            </div>
            <div style={{ width: '150px' }}>
              <PokemonCard pokemon={player.assignedPokemon} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
