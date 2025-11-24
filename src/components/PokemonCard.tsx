import { Pokemon } from "@/data/pokemon";

interface PokemonCardProps {
  pokemon: Pokemon;
}

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const roleColors = {
    Attacker: '#f87171', // Red
    Defender: '#4ade80', // Green
    Speedster: '#60a5fa', // Blue
    Supporter: '#fbbf24', // Yellow
    'All-Rounder': '#a78bfa', // Purple
  };

  return (
    <div className="pokemon-card" style={{ 
      border: `2px solid ${roleColors[pokemon.role]}`,
      borderRadius: '8px',
      padding: '1rem',
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '0.5rem',
      width: '100%'
    }}>
      <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{pokemon.name}</div>
      <div style={{ 
        backgroundColor: roleColors[pokemon.role], 
        color: '#000', 
        padding: '0.25rem 0.5rem', 
        borderRadius: '4px', 
        fontSize: '0.8rem',
        fontWeight: 'bold'
      }}>
        {pokemon.role}
      </div>
      <div style={{ fontSize: '0.8rem', color: '#ccc' }}>
        {pokemon.attackType} / {pokemon.damageType}
      </div>
    </div>
  );
}
