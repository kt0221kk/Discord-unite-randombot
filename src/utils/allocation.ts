import { Pokemon, pokemonList } from "@/data/pokemon";
import { DiscordMember } from "@/lib/discord";

export interface Player extends DiscordMember {
  team: 'A' | 'B';
  assignedPokemon: Pokemon;
  pokemonOptions?: Pokemon[]; // 3択モード用のオプション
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
  | 'chaos'
  | 'triple-choice';  // 3択モード（各プレイヤーに3種類のポケモンを提示）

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
      // Attacker 3 + Speedster 2（被りなし）
      const attackers = shuffleArray(pokemonList.filter(p => p.role === 'Attacker'));
      const speedsters = shuffleArray(pokemonList.filter(p => p.role === 'Speedster'));
      const selectedPokemon: Pokemon[] = [];

      // Attacker 3体を被りなしで選択
      for (let i = 0; i < 3 && i < attackers.length; i++) {
        selectedPokemon.push(attackers[i]);
      }
      // Speedster 2体を被りなしで選択
      for (let i = 0; i < 2 && i < speedsters.length; i++) {
        selectedPokemon.push(speedsters[i]);
      }

      return shuffleArray(selectedPokemon);
    }

    case 'defensive': {
      // Defender 2 + Supporter 2 + All-Rounder 1（被りなし）
      const defenders = shuffleArray(pokemonList.filter(p => p.role === 'Defender'));
      const supporters = shuffleArray(pokemonList.filter(p => p.role === 'Supporter'));
      const allRounders = shuffleArray(pokemonList.filter(p => p.role === 'All-Rounder'));
      const selectedPokemon: Pokemon[] = [];

      // Defender 2体を被りなしで選択
      for (let i = 0; i < 2 && i < defenders.length; i++) {
        selectedPokemon.push(defenders[i]);
      }
      // Supporter 2体を被りなしで選択
      for (let i = 0; i < 2 && i < supporters.length; i++) {
        selectedPokemon.push(supporters[i]);
      }
      // All-Rounder 1体を選択
      if (allRounders.length > 0) {
        selectedPokemon.push(allRounders[0]);
      }

      return shuffleArray(selectedPokemon);
    }

    case 'speed': {
      // Speedster 3 + Attacker 2（被りなし）
      const speedsters = shuffleArray(pokemonList.filter(p => p.role === 'Speedster'));
      const attackers = shuffleArray(pokemonList.filter(p => p.role === 'Attacker'));
      const selectedPokemon: Pokemon[] = [];

      // Speedster 3体を被りなしで選択
      for (let i = 0; i < 3 && i < speedsters.length; i++) {
        selectedPokemon.push(speedsters[i]);
      }
      // Attacker 2体を被りなしで選択
      for (let i = 0; i < 2 && i < attackers.length; i++) {
        selectedPokemon.push(attackers[i]);
      }

      return shuffleArray(selectedPokemon);
    }

    case 'role-unified': {
      // 全員同じロール（被りなし）
      const randomRole = roles[Math.floor(Math.random() * roles.length)];
      const rolePokemons = shuffleArray(pokemonList.filter(p => p.role === randomRole));

      return rolePokemons.slice(0, teamSize);
    }

    case 'physical': {
      // 全員Physical（被りなし）
      const physicalPokemons = shuffleArray(pokemonList.filter(p => p.damageType === 'Physical'));

      return physicalPokemons.slice(0, teamSize);
    }

    case 'special': {
      // 全員Special（被りなし）
      const specialPokemons = shuffleArray(pokemonList.filter(p => p.damageType === 'Special'));

      return specialPokemons.slice(0, teamSize);
    }

    case 'melee': {
      // 全員Melee（被りなし）
      const meleePokemons = shuffleArray(pokemonList.filter(p => p.attackType === 'Melee'));

      return meleePokemons.slice(0, teamSize);
    }

    case 'ranged': {
      // 全員Ranged（被りなし）
      const rangedPokemons = shuffleArray(pokemonList.filter(p => p.attackType === 'Ranged'));

      return rangedPokemons.slice(0, teamSize);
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
  let teamAOptions: Pokemon[][] = [];
  let teamBOptions: Pokemon[][] = [];

  if (pickMode === 'triple-choice') {
    // 3択モード：各プレイヤーに3つのポケモンオプションを割り当て
    const shuffledPokemon = shuffleArray(pokemonList);
    let usedIndex = 0;

    // Team A の各プレイヤーに3つずつ割り当て
    for (let i = 0; i < TEAM_SIZE; i++) {
      const options: Pokemon[] = [];
      for (let j = 0; j < 3; j++) {
        options.push(shuffledPokemon[usedIndex % shuffledPokemon.length]);
        usedIndex++;
      }
      teamAOptions.push(options);
    }

    // Team B の各プレイヤーに3つずつ割り当て
    for (let i = 0; i < TEAM_SIZE; i++) {
      const options: Pokemon[] = [];
      for (let j = 0; j < 3; j++) {
        options.push(shuffledPokemon[usedIndex % shuffledPokemon.length]);
        usedIndex++;
      }
      teamBOptions.push(options);
    }

    // 各オプションの最初のポケモンをデフォルトで割り当て
    teamAPokemon = teamAOptions.map(opts => opts[0]);
    teamBPokemon = teamBOptions.map(opts => opts[0]);

  } else if (pickMode !== 'random' && options?.pickMode) {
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
    pokemonOptions: teamAOptions.length > 0 ? teamAOptions[index] : undefined,
  }));

  const teamB: Player[] = teamBMembers.map((member, index) => ({
    ...member,
    team: 'B',
    assignedPokemon: teamBPokemon[index],
    pokemonOptions: teamBOptions.length > 0 ? teamBOptions[index] : undefined,
  }));

  const spectators: Spectator[] = spectatorMembers.map(member => ({
    ...member,
  }));

  return { teamA, teamB, spectators };
}
