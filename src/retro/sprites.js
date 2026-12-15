// Pixel-art sprites as string grids. Each character is a palette key, "." is transparent.

export const PALETTE = {
  K: "#14112b", // outline
  W: "#e8e4f4", // light metal
  D: "#8b86ad", // dark metal
  C: "#3fd0ff", // cyan
  G: "#6cff5a", // green
  g: "#2f9e44", // dark green
  R: "#ff4d6d", // red
  Y: "#ffc53d", // amber
  H: "#3b2a20", // hair
  S: "#e0a878", // skin
  M: "#9a5b3c", // mouth
  B: "#3fd0ff", // shirt
  L: "#4b4670", // laptop
  P: "#2b2650", // pants
  V: "#b65cff", // weed purple
  v: "#7a2fd0", // weed dark
  O: "#f4f1e8", // white
};

export const ROBOT = [
  ".......Y........",
  ".......K........",
  "....KKKKKKKK....",
  "...KWWWWWWWWK...",
  "...KWCCWWCCWK...",
  "...KWCCWWCCWK...",
  "...KWWWWWWWWK...",
  "...KWWKKKKWWK...",
  "....KKKKKKKK....",
  "..KKDDDDDDDDKK..",
  ".KWKDGGDDRRDKWK.",
  ".KWKDDDDDDDDKWK.",
  "..K.KDDDDDDK.K..",
  "....KK....KK....",
  "...KDDK..KDDK...",
  "...KKKK..KKKK...",
];

export const ENGINEER = [
  "....KKKKKK......",
  "...KHHHHHHK.....",
  "..KHHHHHHHHK....",
  "..KHSSSSSSHK....",
  "..KSSKSSKSSK....",
  "..KSSSSSSSSK....",
  "...KSSMMSSK.....",
  "....KKKKKK......",
  "...KBBBBBBK.....",
  "..KBBBBBBBBK....",
  "..KBKLLLLLLLLK..",
  "..KSKLLGGGGLLK..",
  "..KBKLLGGGGLLK..",
  "...KKKKKKKKKKKK.",
  "...KPPK..KPPK...",
  "...KKKK..KKKK...",
];

export const WEED = [
  "...V....",
  ".V.V.V..",
  "..VvV...",
  "V.VgV.V.",
  ".VvgvV..",
  "...g....",
  "..gg....",
  "...g....",
];

export const CROP = [
  "..gggg..",
  ".gGGGGg.",
  "gGGggGGg",
  "gGgGGgGg",
  ".gGGGGg.",
  "..gggg..",
  "...gg...",
  "........",
];

export const HEART = [
  ".RR.RR.",
  "RRRRRRR",
  "RRRRRRR",
  ".RRRRR.",
  "..RRR..",
  "...R...",
];

export const COIN = [
  ".YYYY.",
  "YYKKYY",
  "YKYYYY",
  "YKYYYY",
  "YYKKYY",
  ".YYYY.",
];

export const MONITOR = [
  "KKKKKKKKKKKK",
  "KLLLLLLLLLLK",
  "KLCCLLLLLLLK",
  "KLLLCCCCLLLK",
  "KLCCLLLLLLLK",
  "KLLLLCCCLLLK",
  "KLLLLLLLLLLK",
  "KKKKKKKKKKKK",
  ".....KK.....",
  "...KKKKKK...",
];

export const TROPHY = [
  "YYYYYYYY",
  "YKYYYYKY",
  "YKYYYYKY",
  ".YYYYYY.",
  "..YYYY..",
  "...YY...",
  "..YYYY..",
  ".KKKKKK.",
];

export const LOCK = [
  "..KKKK..",
  ".KD..DK.",
  ".KD..DK.",
  "KKKKKKKK",
  "KDDDDDDK",
  "KDDKKDDK",
  "KDDDDDDK",
  "KKKKKKKK",
];

export function drawSprite(ctx, map, x, y, scale = 1, palette = PALETTE) {
  for (let row = 0; row < map.length; row++) {
    const line = map[row];
    for (let col = 0; col < line.length; col++) {
      const color = palette[line[col]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
    }
  }
}

export const BOOK = [
  ".KKKKKKKK.",
  "KCCCCCCCCK",
  "KCOOOOOOCK",
  "KCCCCCCCCK",
  "KCOOOOCCCK",
  "KCCCCCCCCK",
  "KCCCCCCCCK",
  "KWWWWWWWWK",
  ".KKKKKKKK.",
];

export const THISTLE = [
  "..R..R..",
  ".RRRRRR.",
  "..RvvR..",
  "R..vv..R",
  ".RRggRR.",
  "...gg...",
  "..gggg..",
  "...gg...",
];

export const BOSS = [
  "..V....V....V...",
  ".VVV..VVV..VVV..",
  "..VvVVVvVVVvV...",
  "...VVVVVVVVVV...",
  "..VVOOVVVVOOVV..",
  "..VVOKVVVVOKVV..",
  "..VVVVVVVVVVVV..",
  "..VVKKKKKKKKVV..",
  "..VVKOKOKOKKVV..",
  "...VVVVVVVVVV...",
  "....vVVVVVVv....",
  ".....vvggvv.....",
  "......gggg......",
  ".....gg..gg.....",
  "....gg....gg....",
  "...g........g...",
];

// Power-up capsule; "X" is filled per power type.
export const CAPSULE = [
  "..KKKK..",
  ".KXXXXK.",
  "KXOXXXXK",
  "KXXXXXXK",
  "KXXXXXXK",
  "KXXXXXXK",
  ".KXXXXK.",
  "..KKKK..",
];

export const ENVELOPE = [
  "KKKKKKKKKK",
  "KOKOOOOKOK",
  "KOOKOOKOOK",
  "KOOOKKOOOK",
  "KOOOOOOOOK",
  "KOOOOOOOOK",
  "KKKKKKKKKK",
];

export const PHONE = [
  ".KKKKKKKK.",
  "KDDDDDDDDK",
  "KDKK..KKDK",
  "KKK....KKK",
  "...KKKK...",
  "..KDDDDK..",
  ".KDDKKDDK.",
  ".KDDDDDDK.",
  ".KKKKKKKK.",
];

// Side view of a high-clearance laser-weeding rover. Laser head sits at column 16, row 13.
export const ROVER = [
  "...........Y....................",
  "...........K....................",
  "..........KCK...................",
  "..........KKK...................",
  "...........K....................",
  "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
  ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
  ".KWWOWWWWWWWWWWWWWWWWWWWWWWWWWK.",
  ".KWGGWWWWWWWWWWWWWWWWWWWWWRRWWK.",
  ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
  "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
  "...KDK.........KKK........KDK...",
  "...KDK.........KRK........KDK...",
  "...KDK..........K.........KDK...",
  "...KDK....................KDK...",
  "...KDK....................KDK...",
  "...KDK....................KDK...",
  "..KKKKK..................KKKKK..",
  ".KDDDDDK................KDDDDDK.",
  ".KDKKKDK................KDKKKDK.",
  ".KDKYKDK................KDKYKDK.",
  ".KDKKKDK................KDKKKDK.",
  ".KDDDDDK................KDDDDDK.",
  "..KKKKK..................KKKKK..",
];

// Bird's-eye rover for the arcade game: two frames so the treads roll. Laser emitter at the front, column 15-16.
export const ROVER_TOP = [
  "..............KKKK..............",
  "....KKKKKKKKKKKRRKKKKKKKKKKK....",
  "KKKKKWWWWWWWWWWRRWWWWWWWWWWKKKKK",
  "KLLKWWWWWWWWWWWWWWWWWWWWWWWWKLLK",
  "KKKKWWWWWWWWWWWWWWWWWWWWWWWWKKKK",
  "KLLKWWWKKKKKKKKKKKKKKKKKKWWWKLLK",
  "KKKKWWWKCCCLCCCLCCCLCCCLKWWWKKKK",
  "KLLKWWWKCCCLCCCLCCCLCCCLKWWWKLLK",
  "KKKKWWWKLLLLLLLLLLLLLLLLKWWWKKKK",
  "KKKKWWWKCCCLCCCLCCCLCCCLKWWWKKKK",
  "...KWWWKCCCLCCCLCCCLCCCLKWWWK...",
  "...KWWWKLLLLLLLLLLLLLLLLKWWWK...",
  "...KWWWKCCCLCCCLCCCLCCCLKWWWK...",
  "...KWWWKCCCLCCCLCCCLCCCLKWWWK...",
  "...KWWWKKKKKKKKKKKKKKKKKKWWWK...",
  "...KWWWWWWWWWWWWWWWWWWWWWWWWK...",
  "KKKKWWWWWWWWWWWWWWWWWWWWWWWWKKKK",
  "KLLKWWWDDDDDWWKKKKWWDDDDDWWWKLLK",
  "KKKKWWWWWWWWWWKYYKWWWWWWWWWWKKKK",
  "KLLKWWWDDDDDWWKKKKWWDDDDDWWWKLLK",
  "KKKKWWWWWWWWWWWWWWWWWWWWWWWWKKKK",
  "KLLKWWWWWWWWWWWWWWWWWWWWWWWWKLLK",
  "KKKKWWGGWWWWWWWWWWWWWWWWRRWWKKKK",
  "KKKKKWWWWWWWWWWWWWWWWWWWWWWKKKKK",
  "....KKKKKKKKKKKKKKKKKKKKKKKK....",
  "................................",
];

export const ROVER_TOP_2 = [
  "..............KKKK..............",
  "....KKKKKKKKKKKRRKKKKKKKKKKK....",
  "KKKKKWWWWWWWWWWRRWWWWWWWWWWKKKKK",
  "KKKKWWWWWWWWWWWWWWWWWWWWWWWWKKKK",
  "KLLKWWWWWWWWWWWWWWWWWWWWWWWWKLLK",
  "KKKKWWWKKKKKKKKKKKKKKKKKKWWWKKKK",
  "KLLKWWWKCCCLCCCLCCCLCCCLKWWWKLLK",
  "KKKKWWWKCCCLCCCLCCCLCCCLKWWWKKKK",
  "KLLKWWWKLLLLLLLLLLLLLLLLKWWWKLLK",
  "KKKKWWWKCCCLCCCLCCCLCCCLKWWWKKKK",
  "...KWWWKCCCLCCCLCCCLCCCLKWWWK...",
  "...KWWWKLLLLLLLLLLLLLLLLKWWWK...",
  "...KWWWKCCCLCCCLCCCLCCCLKWWWK...",
  "...KWWWKCCCLCCCLCCCLCCCLKWWWK...",
  "...KWWWKKKKKKKKKKKKKKKKKKWWWK...",
  "...KWWWWWWWWWWWWWWWWWWWWWWWWK...",
  "KKKKWWWWWWWWWWWWWWWWWWWWWWWWKKKK",
  "KKKKWWWDDDDDWWKKKKWWDDDDDWWWKKKK",
  "KLLKWWWWWWWWWWKYYKWWWWWWWWWWKLLK",
  "KKKKWWWDDDDDWWKKKKWWDDDDDWWWKKKK",
  "KLLKWWWWWWWWWWWWWWWWWWWWWWWWKLLK",
  "KKKKWWWWWWWWWWWWWWWWWWWWWWWWKKKK",
  "KLLKWWGGWWWWWWWWWWWWWWWWRRWWKLLK",
  "KKKKKWWWWWWWWWWWWWWWWWWWWWWKKKKK",
  "....KKKKKKKKKKKKKKKKKKKKKKKK....",
  "................................",
];

