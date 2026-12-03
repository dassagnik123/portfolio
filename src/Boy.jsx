import { BULB_ART, BULB_UNLIT_PALETTE } from "./bulbArt.js";
import PixelArt from "./PixelArt.jsx";
import { useBow, useSling } from "./scene.js";

// The 8-bit boy in a cap, T-shirt, pants and boots, from the interactive version. He bobs a pixel like an
// old sprite, swaps his legs as he walks, has them apart while he jumps, waves, sits and sleeps, and holds up a
// slingshot when the bulb is shot.
const P = 3; // one art pixel, in screen px

const PALETTE = {
  K: "#1f1f2a", // outline
  C: "#d9342b", // cap
  c: "#9e1f19", // cap brim
  H: "#4a2c17", // hair
  S: "#f2c29b", // skin
  s: "#d49a72", // skin shade
  E: "#1b1b1b", // eyes
  T: "#3f9d4b", // T-shirt
  t: "#2d7537", // T-shirt shade
  P: "#3b5bab", // pants
  p: "#2a4180", // pants shade
  B: "#6b4226", // boots
  b: "#3f2616", // boot soles
};

const ART = [
  "....KKKK....",
  "...KCCCCK...",
  "..KCCCCCCK..",
  "..KccccccccK",
  "..KHSSSSHK..",
  "..KSESSESK..",
  "..KSSSSSSK..",
  "...KSssSK...",
  "..KTTTTTTK..",
  ".KTTTTTTTTK.",
  "KSKTTTTTTKSK",
  "KSKtTTTTtKSK",
  ".KKPPPPPPKK.",
  "...KPPKPPK..",
  "...KPpKPpK..",
  "...KPpKPpK..",
  "...KBBKBBK..",
  "..KbbbKbbbK.",
  "..KKKKKKKKK.",
];

// Stride frame: same body, legs apart. Walking swaps this with the standing frame; he is in it while he jumps.
const STRIDE_ART = [
  ...ART.slice(0, 13),
  "...KPPKPPK..",
  "..KPpKKPpK..",
  "..KPpK.KPpK.",
  ".KBBK...KBBK",
  ".KbbbK..KbbK",
  ".KKKKK..KKKK",
];

// The Y-shaped slingshot held up in his right hand while he aims; the pebble sits in the band.
const SLING_PALETTE = {
  W: "#8b5a2b", // wood
  w: "#5e3b1a", // wood shade
  R: "#2a2a33", // rubber band
  G: "#8d8d98", // pebble
  S: "#f2c29b", // his fist around the handle
  K: "#1f1f2a", // fist outline
};

const SLING_LOADED = [
  "w.....w",
  "W.....W",
  "WR...RW",
  ".WRGRW.",
  "..WWW..",
  "...W...",
  ".KSWSK.",
  ".KSwSK.",
];

const SLING_EMPTY = [
  "w.....w",
  "W.....W",
  "WR...RW",
  ".WRRRW.",
  "..WWW..",
  "...W...",
  ".KSWSK.",
  ".KSwSK.",
];

// The bow held out in his right hand for the fireworks. "drawn": the string pulled back with a flaming arrow
// nocked; "loose": just after the shot.
const BOW_PALETTE = {
  W: "#8b5a2b", // bow wood
  R: "#e8e2cf", // string (pale, so it shows at night)
  S: "#c9a46a", // arrow shaft
  A: "#9a9aa8", // arrowhead
  O: "#ff8a3c", // flame
  Y: "#ffd23f", // flame tip
};

const BOW_DRAWN = [
  "...WW......",
  "..R.WW.....",
  ".R...W.....",
  "R.....W....",
  "R.....W..Y.",
  "RSSSSSWSAOY",
  "R.....W..Y.",
  "R.....W....",
  ".R...W.....",
  "..R.WW.....",
  "...WW......",
];

const BOW_LOOSE = [
  "...WW......",
  "..R.WW.....",
  ".R...W.....",
  "R.....W....",
  "R.....W....",
  "R.....W....",
  "R.....W....",
  "R.....W....",
  ".R...W.....",
  "..R.WW.....",
  "...WW......",
];

export const BOY_PIXEL = P;
export const BOY_WIDTH = ART[0].length * P;
export const BOY_HEIGHT = ART.length * P;
// The last two rows of the sprite are his soles and outline, nearly black, so on the dark page his boots seem
// to end two rows above the bottom of the picture. He is set that much lower so the boots stand right on the line.
export const BOY_FOOT = 2 * P;

// Sitting on the ground, legs crossed in front of him (a little shorter than standing; he rests on the
// same line). Asleep: the same, with his eyes shut.
const SIT_ART = [
  ...ART.slice(0, 11),
  ".KKPPPPPPKK.",
  "..KPPPPPPK..",
  ".KPpPPPPpPK.",
  "KBBBKPPKBBBK",
  "KbbbbKKbbbbK",
  ".KKKKKKKKKK.",
];
const SLEEP_ART = SIT_ART.map((row, y) => (y === 5 ? "..KSKSSKSK.." : row));

// Waving: the standing boy without his right arm, and a raised arm (waved by CSS) drawn on top.
const WAVE_ART = ART.map((row, y) => (y === 10 ? "KSKTTTTTTK.." : y === 11 ? "KSKtTTTTtK.." : row));
const ARM_ART = ["KSK", "KSK", ".SK", ".SK", ".SK", ".SK"];

// Poses: stand (bobbing), walk (legs swap every step; also used for climbing), jump (legs apart), wave, sit and
// sleep. `carrying`: the new bulb in his hand (the repair scene).
export default function Boy({ pose = "stand", step = 0, facing = 1, carrying = false }) {
  const sling = useSling();
  const bow = useBow();
  const stride = pose === "jump" || (pose === "walk" && step % 2 === 1);
  const art = pose === "sit" ? SIT_ART : pose === "sleep" ? SLEEP_ART : pose === "wave" ? WAVE_ART : stride ? STRIDE_ART : ART;
  return (
    <span className={`boy${pose === "stand" ? "" : " is-moving"}`} aria-hidden>
      <span className="boy-art" style={{ height: ART.length * P, ...(facing < 0 && { transform: "scaleX(-1)" }) }}>
        <PixelArt art={art} palette={PALETTE} pixel={P} />
        {pose === "wave" && (
          <span className="boy-arm" style={{ left: 9 * P, top: 5 * P }}>
            <PixelArt art={ARM_ART} palette={PALETTE} pixel={P} />
          </span>
        )}
        {pose === "sleep" && (
          <span className="boy-zzz" style={{ left: 10 * P, top: -2 * P }}>
            Z z z
          </span>
        )}
        {carrying && (
          // The new bulb, held up in his right hand.
          <span className="boy-sling" style={{ left: 10 * P, top: 5 * P }}>
            <PixelArt art={BULB_ART} palette={BULB_UNLIT_PALETTE} pixel={2} />
          </span>
        )}
        {bow && (
          // Grip in his right hand; the arrow points the way he faces. `data-bow` lets the fireworks find its tip.
          <span className="boy-sling" data-bow style={{ left: 9 * P, top: 5 * P }}>
            <PixelArt art={bow.state === "drawn" ? BOW_DRAWN : BOW_LOOSE} palette={BOW_PALETTE} pixel={P} />
          </span>
        )}
        {sling && (
          // The handle sits in his right hand. `data-sling` lets the bulb find where the pebble starts.
          <span className="boy-sling" data-sling style={{ left: 10 * P, top: 4 * P }}>
            <PixelArt art={sling === "loaded" ? SLING_LOADED : SLING_EMPTY} palette={SLING_PALETTE} pixel={P} />
          </span>
        )}
      </span>
    </span>
  );
}
