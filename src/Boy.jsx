import PixelArt from "./PixelArt.jsx";
import { useSling } from "./scene.js";

// The 8-bit boy in a cap, T-shirt, pants and boots, from the interactive version. He bobs a pixel like an
// old sprite, swaps his legs as he walks, has them apart while he jumps, and holds up a slingshot when the bulb
// is shot.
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

export const BOY_PIXEL = P;
export const BOY_WIDTH = ART[0].length * P;
export const BOY_HEIGHT = ART.length * P;

export default function Boy({ pose = "idle", step = 0, facing = 1 }) {
  const sling = useSling();
  // Idle: standing, bobbing. Walk: the legs swap every step. Jump: the legs stay apart.
  const stride = pose === "jump" || (pose === "walk" && step % 2 === 1);
  return (
    <span className={`boy${pose === "idle" ? "" : " is-moving"}`} aria-hidden>
      <span className="boy-art" style={facing < 0 ? { transform: "scaleX(-1)" } : undefined}>
        <PixelArt art={stride ? STRIDE_ART : ART} palette={PALETTE} pixel={P} />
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
