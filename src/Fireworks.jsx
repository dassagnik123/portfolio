import { useEffect, useRef, useState } from "react";
import Firecracker from "./Firecracker.jsx";
import { createFx } from "./fx.js";
import { setBow } from "./scene.js";
import { playBurst, playFizz, playLaunch, playSpray, playTwang } from "./sound.js";
import { useTheme } from "./theme.js";

// The fireworks in the bottom-left corner: what kind, and where each stands (px from the left, px up from
// the bottom). `fuse` is where the arrow lands, as a fraction of the sprite's height.
const ROCKETS = [
  { type: "rocket", left: 24, bottom: 18, fuse: 0.55 },
  { type: "charki", left: 64, bottom: 14, fuse: 0.5 },
  { type: "tubri", left: 108, bottom: 14, fuse: 0.08 },
  { type: "rocket", left: 150, bottom: 18, fuse: 0.55, colors: { R: "#b36ad6", r: "#7a3f99" } },
];
const SHOW_MS = { charki: 3400, tubri: 3800 }; // how long the ground fireworks burn
const DRAW_MS = 750; // how long he holds the drawn bow while the arrow catches

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Somewhere high in the sky, over the page, for a rocket to burst.
const randomSky = () => ({
  x: window.innerWidth * (0.15 + Math.random() * 0.4),
  y: window.innerHeight * (0.14 + Math.random() * 0.14),
});

// The firecrackers stand in the bottom-left corner in the dark theme (the lights are out). Click one: the boy
// draws a bow, sets the arrow alight and shoots it at the fuse; a rocket fizzes, flies up and bursts, a spinner
// whirls about the ground and a flower pot throws a fountain of sparks. Hidden on phones (see .fireworks).
export default function Fireworks() {
  const theme = useTheme();
  const canvasRef = useRef(null);
  const fx = useRef(null);
  const rocketRefs = useRef([]);
  const alive = useRef(true);
  const shooting = useRef(false);
  const [up, setUp] = useState(() => ROCKETS.map(() => true)); // false while it is in the air or spent
  const [burning, setBurning] = useState(-1);
  const [skitter, setSkitter] = useState(null); // { i, x, y }: a lit spinner wandering about

  useEffect(() => {
    alive.current = true;
    fx.current = createFx(canvasRef.current);
    return () => {
      alive.current = false;
      fx.current.destroy();
      setBow(null);
    };
  }, []);

  const shoot = async (i) => {
    if (shooting.current) return;
    shooting.current = true;
    const kind = ROCKETS[i];
    const box = rocketRefs.current[i].getBoundingClientRect();
    const spriteH = box.height - 16; // the button has 8px padding round the sprite
    const fuse = { x: box.left + box.width / 2, y: box.top + 8 + spriteH * kind.fuse };
    const nose = { x: fuse.x, y: box.top + 14 };
    const sky = randomSky();
    const set = (value) => setUp((now) => now.map((v, j) => (j === i ? value : v)));
    const respawn = (ms) => setTimeout(() => alive.current && set(true), ms);

    // The spinner and the flower pot burn where they stand, then are spent.
    const burnOnGround = () => {
      const ms = SHOW_MS[kind.type];
      if (kind.type === "charki") {
        // It skitters and hops about the ground while it spins; the sparks follow it.
        const t0 = performance.now();
        const wander = (now) => {
          const t = (now - t0) / 1000;
          if (now - t0 >= ms || !alive.current) return setSkitter(null);
          setSkitter({ i, x: Math.round(30 * Math.sin(t * 2.3) + 10 * Math.sin(t * 6.1)), y: -Math.round(34 * (1 - Math.cos(t * 1.8)) + Math.abs(Math.sin(t * 9)) * 5) });
          requestAnimationFrame(wander);
        };
        requestAnimationFrame(wander);
        fx.current.spinner(() => {
          const el = rocketRefs.current[i];
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }, ms);
      } else {
        fx.current.fountain({ x: fuse.x, y: box.top + 10 }, ms);
      }
      playSpray(ms / 1000);
      setTimeout(() => {
        set(false);
        setBurning((b) => (b === i ? -1 : b));
        respawn(2500);
      }, ms);
    };

    const goUp = () => {
      set(false);
      setBurning(-1);
      playLaunch();
      fx.current.launch(nose, sky, (at) => {
        fx.current.firework(at);
        playBurst();
      });
      respawn(3200); // a fresh one stands up a little after the show
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (kind.type === "rocket") {
        fx.current.firework(sky);
        playBurst();
      }
      shooting.current = false;
      return;
    }

    // The boy turns to the firecracker, draws his bow and sets the arrow alight.
    const boyBox = document.querySelector(".boy-guide")?.getBoundingClientRect();
    const facing = boyBox && fuse.x < boyBox.left + boyBox.width / 2 ? -1 : 1;
    setBow({ state: "drawn", facing });
    await wait(120);
    const tip = () => {
      const r = document.querySelector("[data-bow]")?.getBoundingClientRect();
      if (!r) return null;
      return { x: facing < 0 ? r.left + 2 : r.right - 2, y: r.top + r.height / 2 };
    };
    const crackle = setInterval(() => {
      const at = tip();
      if (at) fx.current.fizz(at);
    }, 70);
    playFizz(0.7);
    await wait(DRAW_MS);
    clearInterval(crackle);

    // Loose: the flaming arrow arcs onto the fuse.
    const from = tip() ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    setBow({ state: "loose", facing });
    playTwang();
    await new Promise((resolve) => fx.current.fireArrow(from, fuse, resolve));
    setBurning(i);
    setBow(null);
    shooting.current = false; // the next one can go as soon as the arrow lands
    if (kind.type !== "rocket") return burnOnGround();
    playFizz(0.6);
    const fizz = setInterval(() => fx.current.fizz(fuse), 60);
    await wait(600);
    clearInterval(fizz);
    goUp();
  };

  return (
    <div className="fireworks" data-visible={theme === "dark"}>
      <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden />
      {ROCKETS.map(
        (kind, i) =>
          up[i] && (
            <Firecracker
              key={i}
              type={kind.type}
              colors={kind.colors}
              left={kind.left}
              bottom={kind.bottom}
              offset={skitter?.i === i ? skitter : null}
              burning={burning === i}
              onClick={() => shoot(i)}
              rocketRef={(el) => (rocketRefs.current[i] = el)}
            />
          ),
      )}
    </div>
  );
}
