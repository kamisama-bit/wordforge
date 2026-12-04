// The word list behind WordForge: every entry is a real English compound word split
// into its two parts. The forge only accepts a pair when it appears here, so every
// forged word is a genuine word, and every tile in the hand is a part of at least one
// compound. Parts are reused across many compounds, so one tile can unlock several
// different words and the player keeps discovering new combinations.

export const COMPOUNDS = [
  ['SUN', 'FLOWER'], ['SUN', 'SHINE'], ['SUN', 'SET'], ['SUN', 'RISE'],
  ['SUN', 'LIGHT'], ['SUN', 'BURN'], ['SUN', 'BEAM'],
  ['FIRE', 'FLY'], ['FIRE', 'WORK'], ['FIRE', 'PLACE'], ['FIRE', 'MAN'],
  ['FIRE', 'HOUSE'], ['FIRE', 'BALL'],
  ['STAR', 'FISH'], ['STAR', 'LIGHT'], ['STAR', 'SHIP'], ['STAR', 'BOARD'],
  ['STAR', 'DUST'],
  ['BOOK', 'WORM'], ['BOOK', 'MARK'], ['BOOK', 'CASE'], ['BOOK', 'SHOP'],
  ['BOOK', 'STORE'], ['BOOK', 'SHELF'],
  ['BUTTER', 'FLY'], ['BUTTER', 'CUP'],
  ['RAIN', 'BOW'], ['RAIN', 'DROP'], ['RAIN', 'FALL'], ['RAIN', 'COAT'],
  ['MOON', 'LIGHT'], ['MOON', 'SHINE'], ['MOON', 'BEAM'],
  ['FOOT', 'BALL'], ['FOOT', 'PRINT'], ['FOOT', 'STEP'], ['FOOT', 'PATH'],
  ['BASKET', 'BALL'], ['BASE', 'BALL'], ['BASE', 'MENT'],
  ['SNOW', 'MAN'], ['SNOW', 'FLAKE'], ['SNOW', 'BALL'], ['SNOW', 'STORM'],
  ['SEA', 'SHORE'], ['SEA', 'SHELL'], ['SEA', 'SIDE'], ['SEA', 'FOOD'],
  ['SEA', 'PORT'],
  ['WATER', 'FALL'], ['WATER', 'MELON'], ['WATER', 'PROOF'],
  ['TEA', 'CUP'], ['TEA', 'POT'], ['TEA', 'SPOON'],
  ['CUP', 'CAKE'], ['CUP', 'BOARD'],
  ['HAND', 'BAG'], ['HAND', 'SHAKE'], ['HAND', 'MADE'], ['HAND', 'CUFF'],
  ['HAND', 'BOOK'],
  ['KEY', 'BOARD'], ['KEY', 'HOLE'], ['KEY', 'CHAIN'],
  ['TOOTH', 'BRUSH'], ['TOOTH', 'PASTE'], ['TOOTH', 'ACHE'],
  ['EARTH', 'QUAKE'], ['EARTH', 'WORM'],
  ['LIGHT', 'HOUSE'], ['LIGHT', 'NING'], ['LIGHT', 'WEIGHT'],
  ['BLACK', 'BERRY'], ['BLACK', 'BIRD'], ['BLACK', 'BOARD'], ['BLACK', 'SMITH'],
  ['WILD', 'FLOWER'], ['WILD', 'LIFE'],
  ['GRAND', 'MOTHER'], ['GRAND', 'FATHER'], ['GRAND', 'CHILD'], ['GRAND', 'SON'],
  ['HONEY', 'MOON'], ['HONEY', 'BEE'],
  ['DRAGON', 'FLY'], ['LADY', 'BUG'],
  ['POP', 'CORN'], ['PAN', 'CAKE'],
  ['MAIL', 'BOX'], ['MAIL', 'MAN'],
  ['NEWS', 'PAPER'], ['NEWS', 'STAND'],
  ['PLAY', 'GROUND'], ['PLAY', 'HOUSE'],
  ['WORK', 'SHOP'], ['WORK', 'MAN'], ['WORK', 'BOOK'], ['WORK', 'PLACE'],
  ['HOME', 'WORK'], ['HOME', 'MADE'], ['HOME', 'TOWN'], ['HOME', 'SICK'],
  ['DAY', 'LIGHT'], ['DAY', 'DREAM'], ['DAY', 'TIME'],
  ['NIGHT', 'MARE'], ['NIGHT', 'TIME'], ['NIGHT', 'LIGHT'],
  ['BIRTH', 'DAY'], ['BIRTH', 'PLACE'],
  ['SOME', 'ONE'], ['SOME', 'THING'], ['SOME', 'WHERE'], ['SOME', 'TIME'],
  ['SOME', 'BODY'],
  ['ANY', 'ONE'], ['ANY', 'THING'], ['ANY', 'WHERE'], ['ANY', 'BODY'],
  ['ANY', 'TIME'],
  ['EVERY', 'ONE'], ['EVERY', 'THING'], ['EVERY', 'WHERE'], ['EVERY', 'DAY'],
  ['NO', 'ONE'], ['NO', 'THING'], ['NO', 'WHERE'], ['NO', 'BODY'],
  ['BACK', 'PACK'], ['BACK', 'BONE'], ['BACK', 'GROUND'], ['BACK', 'YARD'],
  ['BACK', 'STAGE'],
  ['DOWN', 'TOWN'], ['DOWN', 'FALL'], ['DOWN', 'LOAD'],
  ['UP', 'STAIRS'], ['UP', 'LOAD'], ['UP', 'DATE'],
  ['OVER', 'COAT'], ['OVER', 'FLOW'], ['OVER', 'LOOK'], ['OVER', 'TAKE'],
  ['UNDER', 'STAND'], ['UNDER', 'WEAR'], ['UNDER', 'GROUND'],
  ['OUT', 'SIDE'], ['OUT', 'DOOR'], ['OUT', 'COME'], ['OUT', 'LINE'],
  ['IN', 'SIDE'], ['IN', 'DOOR'], ['IN', 'COME'], ['IN', 'PUT'],
  ['WITH', 'OUT'], ['WITH', 'IN'],
  ['TO', 'DAY'], ['TO', 'MORROW'], ['TO', 'NIGHT'],
  ['GOOD', 'BYE'], ['GOOD', 'NIGHT'],
  ['WELL', 'COME'],
  ['CARE', 'FUL'], ['CARE', 'LESS'],
  ['HOPE', 'FUL'], ['HOPE', 'LESS'],
  ['FEAR', 'LESS'],
  ['POWER', 'FUL'],
  ['USE', 'FUL'], ['USE', 'LESS'],
  ['HELP', 'FUL'], ['HELP', 'LESS'],
  ['PAIN', 'FUL'], ['PAIN', 'LESS'],
  ['JOY', 'FUL'],
  ['PEACE', 'FUL'],
  ['PLAY', 'FUL'],
  ['CHEER', 'FUL'],
  ['COLOR', 'FUL'],
  ['MIND', 'FUL'],
  ['REST', 'FUL'],
  ['THANK', 'FUL'],
];

/** Every distinct part that appears in any compound: the tile pool. */
export const PARTS = (() => {
  const seen = new Set();
  const parts = [];
  for (const [a, b] of COMPOUNDS) {
    if (!seen.has(a)) { seen.add(a); parts.push(a); }
    if (!seen.has(b)) { seen.add(b); parts.push(b); }
  }
  return parts;
})();

/** The compound word formed by parts a and b, or null when they do not make one. */
export function compoundOf(a, b) {
  for (const [x, y] of COMPOUNDS) {
    if (x === a && y === b) return a + b;
  }
  return null;
}

/** All compounds a given part can start or finish, for hints and dealing. */
export function compoundsWith(part) {
  const out = [];
  for (const [a, b] of COMPOUNDS) {
    if (a === part || b === part) out.push([a, b]);
  }
  return out;
}
