import { Pokemon, pokemonList } from "@/data/pokemon";
import { DiscordMember } from "@/lib/discord";

export interface Player extends DiscordMember {
  team: 'A' | 'B';
  assignedPokemon: Pokemon;
}

export interface AllocationResult {
  teamA: Player[];
  teamB: Player[];
}

export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export interface AllocationOptions {
  role?: Pokemon['role'][];
  attackType?: Pokemon['attackType'][];
  damageType?: Pokemon['damageType'][];
}

export function allocateTeams(members: DiscordMember[], options?: AllocationOptions): AllocationResult {
  // 1. Shuffle members
  const shuffledMembers = shuffleArray(members);

  // 2. Split into two teams
  const mid = Math.ceil(shuffledMembers.length / 2);
  const teamAMembers = shuffledMembers.slice(0, mid);
  const teamBMembers = shuffledMembers.slice(mid);

  // 3. Filter Pokemon based on options
  let availablePokemon = pokemonList;

  if (options) {
    if (options.role && options.role.length > 0) {
      availablePokemon = availablePokemon.filter(p => options.role!.includes(p.role));
    }
    if (options.attackType && options.attackType.length > 0) {
      availablePokemon = availablePokemon.filter(p => options.attackType!.includes(p.attackType));
    }
    if (options.damageType && options.damageType.length > 0) {
      availablePokemon = availablePokemon.filter(p => options.damageType!.includes(p.damageType));
    }
  }

  // Check if we have enough pokemon
  if (availablePokemon.length < members.length) {
    // Fallback: if not enough, duplicate the list to ensure we have enough
    // Or throw error? For now, let's just warn and maybe allow duplicates or just fail if strict.
    // Let's try to fill up by repeating the filtered list if it's not empty.
    if (availablePokemon.length === 0) {
      throw new Error("条件に一致するポケモンがいません。");
    }
    
    while (availablePokemon.length < members.length) {
      availablePokemon = [...availablePokemon, ...availablePokemon];
    }
  }

  // 4. Assign random Pokemon
  const shuffledPokemon = shuffleArray(availablePokemon);
  
  const teamA: Player[] = teamAMembers.map((member, index) => ({
    ...member,
    team: 'A',
    assignedPokemon: shuffledPokemon[index],
  }));

  const teamB: Player[] = teamBMembers.map((member, index) => ({
    ...member,
    team: 'B',
    assignedPokemon: shuffledPokemon[teamAMembers.length + index],
  }));

  return { teamA, teamB };
}
