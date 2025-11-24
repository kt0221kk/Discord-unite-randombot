export interface Pokemon {
  id: string;
  name: string;
  role: 'Attacker' | 'Defender' | 'Speedster' | 'Supporter' | 'All-Rounder';
  attackType: 'Melee' | 'Ranged';
  damageType: 'Physical' | 'Special';
}

export const pokemonList: Pokemon[] = [
  // Attacker (アタック型)
  { id: 'venusaur', name: 'フシギバナ', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'pikachu', name: 'ピカチュウ', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'alolan-ninetales', name: 'アローラキュウコン', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'gardevoir', name: 'サーナイト', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'greninja', name: 'ゲッコウガ', role: 'Attacker', attackType: 'Ranged', damageType: 'Physical' },
  { id: 'cinderace', name: 'エースバーン', role: 'Attacker', attackType: 'Ranged', damageType: 'Physical' },
  { id: 'cramorant', name: 'ウッウ', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'sylveon', name: 'ニンフィア', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'decidueye', name: 'ジュナイパー', role: 'Attacker', attackType: 'Ranged', damageType: 'Physical' },
  { id: 'duraludon', name: 'ジュラルドン', role: 'Attacker', attackType: 'Ranged', damageType: 'Physical' },
  { id: 'delphox', name: 'マフォクシー', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'glaceon', name: 'グレイシア', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'mew', name: 'ミュウ', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'dragapult', name: 'ドラパルト', role: 'Attacker', attackType: 'Ranged', damageType: 'Physical' },
  { id: 'chandelure', name: 'シャンデラ', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'inteleon', name: 'インテレオン', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'mewtwo-y', name: 'ミュウツー(Y)', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'mega-mewtwo-y', name: 'メガミュウツーY', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'miraidon', name: 'ミライドン', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'armarouge', name: 'グレンアルマ', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },
  { id: 'latios', name: 'ラティオス', role: 'Attacker', attackType: 'Ranged', damageType: 'Special' },

  // Defender (ディフェンス型)
  { id: 'blastoise', name: 'カメックス', role: 'Defender', attackType: 'Ranged', damageType: 'Special' },
  { id: 'slowbro', name: 'ヤドラン', role: 'Defender', attackType: 'Ranged', damageType: 'Special' },
  { id: 'snorlax', name: 'カビゴン', role: 'Defender', attackType: 'Melee', damageType: 'Physical' },
  { id: 'crustle', name: 'イワパレス', role: 'Defender', attackType: 'Melee', damageType: 'Physical' },
  { id: 'mamoswine', name: 'マンムー', role: 'Defender', attackType: 'Melee', damageType: 'Physical' },
  { id: 'greedent', name: 'ヨクバリス', role: 'Defender', attackType: 'Melee', damageType: 'Physical' },
  { id: 'trevenant', name: 'オーロット', role: 'Defender', attackType: 'Melee', damageType: 'Physical' },
  { id: 'goodra', name: 'ヌメルゴン', role: 'Defender', attackType: 'Melee', damageType: 'Special' },
  { id: 'lapras', name: 'ラプラス', role: 'Defender', attackType: 'Ranged', damageType: 'Special' },
  { id: 'umbreon', name: 'ブラッキー', role: 'Defender', attackType: 'Melee', damageType: 'Physical' },
  { id: 'ho-oh', name: 'ホウオウ', role: 'Defender', attackType: 'Ranged', damageType: 'Special' },
  { id: 'suicune', name: 'スイクン', role: 'Defender', attackType: 'Melee', damageType: 'Special' },
  { id: 'vaporeon', name: 'シャワーズ', role: 'Defender', attackType: 'Ranged', damageType: 'Special' },

  // Speedster (スピード型)
  { id: 'gengar', name: 'ゲンガー', role: 'Speedster', attackType: 'Melee', damageType: 'Special' },
  { id: 'absol', name: 'アブソル', role: 'Speedster', attackType: 'Melee', damageType: 'Physical' },
  { id: 'talonflame', name: 'ファイアロー', role: 'Speedster', attackType: 'Melee', damageType: 'Physical' },
  { id: 'zeraora', name: 'ゼラオラ', role: 'Speedster', attackType: 'Melee', damageType: 'Physical' },
  { id: 'dodrio', name: 'ドードリオ', role: 'Speedster', attackType: 'Melee', damageType: 'Physical' },
  { id: 'zoroark', name: 'ゾロアーク', role: 'Speedster', attackType: 'Melee', damageType: 'Physical' },
  { id: 'leafeon', name: 'リーフィア', role: 'Speedster', attackType: 'Melee', damageType: 'Physical' },
  { id: 'meowscarada', name: 'マスカーニャ', role: 'Speedster', attackType: 'Melee', damageType: 'Physical' },
  { id: 'darkrai', name: 'ダークライ', role: 'Speedster', attackType: 'Melee', damageType: 'Special' },
  { id: 'galarian-rapidash', name: 'ガラルギャロップ', role: 'Speedster', attackType: 'Melee', damageType: 'Physical' },

  // Supporter (サポート型)
  { id: 'wigglytuff', name: 'プクリン', role: 'Supporter', attackType: 'Melee', damageType: 'Special' },
  { id: 'mr-mime', name: 'バリヤード', role: 'Supporter', attackType: 'Melee', damageType: 'Special' },
  { id: 'blissey', name: 'ハピナス', role: 'Supporter', attackType: 'Melee', damageType: 'Special' },
  { id: 'eldegoss', name: 'ワタシラガ', role: 'Supporter', attackType: 'Ranged', damageType: 'Special' },
  { id: 'hoopa', name: 'フーパ', role: 'Supporter', attackType: 'Ranged', damageType: 'Special' },
  { id: 'clefable', name: 'ピクシー', role: 'Supporter', attackType: 'Melee', damageType: 'Special' },
  { id: 'sableye', name: 'ヤミラミ', role: 'Supporter', attackType: 'Melee', damageType: 'Physical' },
  { id: 'comfey', name: 'キュワワー', role: 'Supporter', attackType: 'Ranged', damageType: 'Special' },
  { id: 'latias', name: 'ラティアス', role: 'Supporter', attackType: 'Ranged', damageType: 'Special' },
  { id: 'alcremie', name: 'マホイップ', role: 'Supporter', attackType: 'Ranged', damageType: 'Special' },
  { id: 'psyduck', name: 'コダック', role: 'Supporter', attackType: 'Ranged', damageType: 'Special' },

  // All-Rounder (バランス型)
  { id: 'charizard', name: 'リザードン', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'machamp', name: 'カイリキー', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'lucario', name: 'ルカリオ', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'garchomp', name: 'ガブリアス', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'dragonite', name: 'カイリュー', role: 'All-Rounder', attackType: 'Ranged', damageType: 'Physical' },
  { id: 'tsareena', name: 'アマージョ', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'aegislash', name: 'ギルガルド', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'azumarill', name: 'マリルリ', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'buzzwole', name: 'マッシブーン', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'tyranitar', name: 'バンギラス', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'scizor', name: 'ハッサム', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'urshifu', name: 'ウーラオス', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'zacian', name: 'ザシアン', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'blaziken', name: 'バシャーモ', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'mimikyu', name: 'ミミッキュ', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'metagross', name: 'メタグロス', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'gyarados', name: 'ギャラドス', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'mewtwo-x', name: 'ミュウツー(X)', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'falinks', name: 'タイレーツ', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'ceruledge', name: 'ソウブレイズ', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'dhelmise', name: 'ダダリン', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'tinkaton', name: 'デカヌチャン', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'mega-charizard-x', name: 'メガリザードンX', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'mega-lucario', name: 'メガルカリオ', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },
  { id: 'empoleon', name: 'エンペルト', role: 'All-Rounder', attackType: 'Melee', damageType: 'Special' },
  { id: 'pawmot', name: 'パーモット', role: 'All-Rounder', attackType: 'Melee', damageType: 'Physical' },

];
