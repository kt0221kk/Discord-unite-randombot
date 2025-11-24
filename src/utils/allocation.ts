import { Pokemon, pokemonList } from "@/data/pokemon";
import { DiscordMember } from "@/lib/discord";

export interface Player extends DiscordMember {
  team: 'A' | 'B';
  assignedPokemon: Pokemon;
}

export interface Spectator extends DiscordMember {
  // 観戦枠のメンバー
}

export interface AllocationResult {
  teamA: Player[];
  teamB: Player[];
  spectators: Spectator[];
}

export interface AllocationOptions {
  role?: Pokemon['role'][];
  attackType?: Pokemon['attackType'][];
  damageType?: Pokemon['damageType'][];
  pickMode?: PickMode;
}

export type PickMode = 
  | 'random'
  | 'balanced'
  | 'offensive'
  | 'defensive'
  | 'speed'
  | 'role-unified'
  | 'physical'
  | 'special'
  | 'melee'
  | 'ranged'
  | 'chaos';

export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// ピックモードに応じたポケモン選択
function selectPokemonByMode(mode: PickMode, teamSize: number): Pokemon[] {
  const roles: Pokemon['role'][] = ['Attacker', 'Defender', 'Speedster', 'Supporter', 'All-Rounder'];

  switch (mode) {
    case 'balanced': {
      // 各ロール1つずつ（5人固定）
      const selectedPokemon: Pokemon[] = [];
      roles.forEach(role => {
        const rolePokemons = pokemonList.filter(p => p.role === role);
        const randomPokemon = rolePokemons[Math.floor(Math.random() * rolePokemons.length)];
        selectedPokemon.push(randomPokemon);
      });
      return shuffleArray(selectedPokemon);
    }

    case 'offensive': {
      // Attacker 3 + Speedster 2
      const attackers = pokemonList.filter(p => p.role === 'Attacker');
      const speedsters = pokemonList.filter(p => p.role === 'Speedster');
      const selectedPokemon: Pokemon[] = [];

      for (let i = 0; i < 3; i++) {
        selectedPokemon.push(attackers[Math.floor(Math.random() * attackers.length)]);
      }
      for (let i = 0; i < 2; i++) {
        selectedPokemon.push(speedsters[Math.floor(Math.random() * speedsters.length)]);
      }

      return shuffleArray(selectedPokemon);
    }

    case 'defensive': {
      // Defender 2 + Supporter 2 + All-Rounder 1
      const defenders = pokemonList.filter(p => p.role === 'Defender');
      const supporters = pokemonList.filter(p => p.role === 'Supporter');
      const allRounders = pokemonList.filter(p => p.role === 'All-Rounder');
      const selectedPokemon: Pokemon[] = [];

      for (let i = 0; i < 2; i++) {
        selectedPokemon.push(defenders[Math.floor(Math.random() * defenders.length)]);
      }
      for (let i = 0; i < 2; i++) {
        selectedPokemon.push(supporters[Math.floor(Math.random() * supporters.length)]);
      }
      selectedPokemon.push(allRounders[Math.floor(Math.random() * allRounders.length)]);

      return shuffleArray(selectedPokemon);
    }

    case 'speed': {
      // Speedster 3 + Attacker 2
      const speedsters = pokemonList.filter(p => p.role === 'Speedster');
      const attackers = pokemonList.filter(p => p.role === 'Attacker');
      const selectedPokemon: Pokemon[] = [];

      for (let i = 0; i < 3; i++) {
        selectedPokemon.push(speedsters[Math.floor(Math.random() * speedsters.length)]);
      }
      for (let i = 0; i < 2; i++) {
        selectedPokemon.push(attackers[Math.floor(Math.random() * attackers.length)]);
      }

      return shuffleArray(selectedPokemon);
    }

    case 'role-unified': {
      // 全員同じロール
      const randomRole = roles[Math.floor(Math.random() * roles.length)];
      const rolePokemons = pokemonList.filter(p => p.role === randomRole);
      const selectedPokemon: Pokemon[] = [];

      for (let i = 0; i < teamSize; i++) {
        selectedPokemon.push(rolePokemons[Math.floor(Math.random() * rolePokemons.length)]);
      }

      return selectedPokemon;
    }

    case 'physical': {
      // 全員Physical
      const physicalPokemons = pokemonList.filter(p => p.damageType === 'Physical');
      const selectedPokemon: Pokemon[] = [];

      for (let i = 0; i < teamSize; i++) {
        selectedPokemon.push(physicalPokemons[Math.floor(Math.random() * physicalPokemons.length)]);
      }

      return shuffleArray(selectedPokemon);
    }

    case 'special': {
      // 全員Special
      const specialPokemons = pokemonList.filter(p => p.damageType === 'Special');
      const selectedPokemon: Pokemon[] = [];

      for (let i = 0; i < teamSize; i++) {
        selectedPokemon.push(specialPokemons[Math.floor(Math.random() * specialPokemons.length)]);
      }

      return shuffleArray(selectedPokemon);
    }

    case 'melee': {
      // 全員Melee
      const meleePokemons = pokemonList.filter(p => p.attackType === 'Melee');
      const selectedPokemon: Pokemon[] = [];

      for (let i = 0; i < teamSize; i++) {
        selectedPokemon.push(meleePokemons[Math.floor(Math.random() * meleePokemons.length)]);
      }

      return shuffleArray(selectedPokemon);
    }

    case 'ranged': {
      // 全員Ranged
      const rangedPokemons = pokemonList.filter(p => p.attackType === 'Ranged');
      const selectedPokemon: Pokemon[] = [];

      for (let i = 0; i < teamSize; i++) {
        selectedPokemon.push(rangedPokemons[Math.floor(Math.random() * rangedPokemons.length)]);
      }

      return shuffleArray(selectedPokemon);
    }

    case 'chaos': {
      // 完全ランダム（被りあり）
      const selectedPokemon: Pokemon[] = [];

      for (let i = 0; i < teamSize; i++) {
        selectedPokemon.push(pokemonList[Math.floor(Math.random() * pokemonList.length)]);
      }

      return selectedPokemon;
    }

    case 'random':
    default: {
      // ランダム（被りなし）
      const shuffledPokemon = shuffleArray(pokemonList);
      return shuffledPokemon.slice(0, teamSize);
    }
  }
}

export function allocateTeams(
  members: DiscordMember[],
  options?: AllocationOptions,
  priorityMembers?: DiscordMember[]
): AllocationResult {
  // 1. 優先メンバー（前回の観戦枠）と通常メンバーを分離
  const priorityMemberIds = new Set(priorityMembers?.map(m => m.id) || []);
  const priorityList: DiscordMember[] = [];
  const normalList: DiscordMember[] = [];

  members.forEach(member => {
    if (priorityMemberIds.has(member.id)) {
      priorityList.push(member);
    } else {
      normalList.push(member);
    }
  });

  // 2. 優先メンバーをシャッフル、その後通常メンバーをシャッフルして結合
  const shuffledPriority = shuffleArray(priorityList);
  const shuffledNormal = shuffleArray(normalList);
  const allMembers = [...shuffledPriority, ...shuffledNormal];

  // 3. 各チーム5人ずつ（合計10人）、残りは観戦枠
  const TEAM_SIZE = 5;
  const TOTAL_PLAYERS = TEAM_SIZE * 2;

  if (allMembers.length < TOTAL_PLAYERS) {
    throw new Error(`チーム分けには最低${TOTAL_PLAYERS}人必要です（現在${allMembers.length}人）`);
  }

  const teamAMembers = allMembers.slice(0, TEAM_SIZE);
  const teamBMembers = allMembers.slice(TEAM_SIZE, TOTAL_PLAYERS);
  const spectatorMembers = allMembers.slice(TOTAL_PLAYERS);

  // 4. ピックモードに応じてポケモンを選択
  const pickMode = options?.pickMode || 'random';

  let teamAPokemon: Pokemon[];
  let teamBPokemon: Pokemon[];

  if (pickMode !== 'random' && options?.pickMode) {
    // ピックモードが指定されている場合、各チーム独立に選択
    teamAPokemon = selectPokemonByMode(pickMode, TEAM_SIZE);
    teamBPokemon = selectPokemonByMode(pickMode, TEAM_SIZE);
  } else {
    // 従来のフィルタリングロジック（random モード時のみ使用）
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
    if (availablePokemon.length < TOTAL_PLAYERS) {
      if (availablePokemon.length === 0) {
        throw new Error("条件に一致するポケモンがいません。");
      }

      while (availablePokemon.length < TOTAL_PLAYERS) {
        availablePokemon = [...availablePokemon, ...availablePokemon];
      }
    }

    const shuffledPokemon = shuffleArray(availablePokemon);
    teamAPokemon = shuffledPokemon.slice(0, TEAM_SIZE);
    teamBPokemon = shuffledPokemon.slice(TEAM_SIZE, TOTAL_PLAYERS);
  }

  // 5. Assign Pokemon to players
  const teamA: Player[] = teamAMembers.map((member, index) => ({
    ...member,
    team: 'A',
    assignedPokemon: teamAPokemon[index],
  }));

  const teamB: Player[] = teamBMembers.map((member, index) => ({
    ...member,
    team: 'B',
    assignedPokemon: teamBPokemon[index],
  }));

  const spectators: Spectator[] = spectatorMembers.map(member => ({
    ...member,
  }));

  return { teamA, teamB, spectators };
}
