# flight-simulator

A browser-based 3D flight simulator built with [Three.js](https://threejs.org/).
No build step, no install — just open it in a browser.

## Running it

Because the code uses ES modules, it needs to be served over HTTP (opening
`index.html` directly with `file://` won't work in most browsers). Any static
server does the job:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

or

```sh
npx serve .
```

Three.js is vendored in `lib/`, so the simulator works fully offline.

## How to fly

1. Hold **Shift** for full throttle and roll down the runway.
2. At about **120 km/h**, hold **S** (or **↓**) to pull back and lift off.
3. Ease off and climb — watch your airspeed: below ~95 km/h the wings stall.

Pitch follows the joystick convention: `S`/`↓` pulls the stick back
(nose up), `W`/`↑` pushes it forward (nose down).

| Key | Action |
| --- | --- |
| `W` / `S` or `↑` / `↓` | Pitch (stick forward / stick back) |
| `A` / `D` or `←` / `→` | Roll |
| `Q` / `E` | Rudder / ground steering |
| `Space` | Fire paintball guns |
| `Shift` / `Ctrl` | Throttle up / down |
| `C` | Cycle camera (chase / cockpit / orbit) |
| `R` | Reset to the runway |
| `M` | Mute / unmute sound |
| `H` | Toggle the help panel |

Landing: line up with the runway, throttle back, and touch down gently —
descending faster than ~8 m/s (or hitting the ground far off-level, or
terrain off the runway) counts as a crash. Press `R` to reset.

## What's in the flight model

The physics are simplified but real forces, computed every frame:

- **Thrust** along the nose, scaled by throttle.
- **Lift** proportional to airspeed² and angle of attack, applied along the
  wing normal — with a stall regime below ~26 m/s where lift collapses and
  the nose drops.
- **Drag** — parasitic (speed²) plus induced (grows with angle of attack).
- **Gravity**, side-slip resistance from the fuselage, and a
  coordinated-turn model so banking pulls the nose around.
- Ground handling: rudder steering, rolling friction, brakes at idle
  throttle, and crash detection based on sink rate and attitude.

### NPC traffic

Five AI planes in different paint schemes wander the sky near you, flying
banked turns and gentle climbs with terrain avoidance. If one drifts too
far away it is recycled back into your vicinity, so there's always company.
An amber **TRAFFIC** warning flashes when another plane is within 300 m —
mid-air collisions take both planes down.

### Paintball guns

Your plane carries a paintball gun halfway out on each wing, firing
straight ahead (hold `Space`; the wings alternate). Paintballs fly a real
ballistic arc — they inherit your speed and drop with gravity — and when
one hits another plane it leaves a colorful splat right where it struck.
Splats accumulate (up to 40 per plane) and hit planes jink away, startled.
The HUD counts your hits; `R` starts a fresh round and washes everyone off.

But careful — **they shoot back**. A tagged plane holds a grudge for about
25 seconds: it turns to pursue you and returns fire in its own paint color,
leading your plane with distance-degraded aim. Hits mark up your aircraft
(visible in chase and orbit view), splatter across your windscreen in
cockpit view, and count on the amber "Paint taken" line of the HUD. Shake
pursuers by maneuvering hard — they only fire when you're inside their
nose cone and within 500 m.

### Sound

All sound is synthesized live with the Web Audio API (no audio files): an
engine drone that spools with throttle, wind noise that builds with
airspeed, a stall warning beeper, a touchdown thump scaled by landing
hardness, and a crash boom.

## Project layout

```
index.html        page shell, HUD markup and styles
js/main.js        renderer, cameras, game loop
js/aircraft.js    aircraft mesh + flight physics
js/world.js       terrain (value-noise heightfield), runway, trees, clouds
js/traffic.js     NPC planes that wander near the player
js/paintball.js   wing guns, paintball ballistics, splat marks
js/controls.js    keyboard input with smoothed control axes
js/audio.js       synthesized engine/wind/warning sounds (Web Audio API)
js/hud.js         HUD/DOM updates
lib/              vendored Three.js (r160)
```
