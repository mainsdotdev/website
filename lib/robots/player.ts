import {
  NEUTRAL, nextRobotAmbientGesture, robotEntryGesture, robotRestingPose, sampleRobotGesture, sampleWorkingPose, smooth,
  type RobotExpression, type RobotGesture, type RobotState,
} from "./motion";
import { ROBOT_HOME, type RobotShape } from "./shapes";
import type { RobotPose } from "./stage";

const expressionKeys = Object.keys(NEUTRAL) as Array<keyof RobotExpression>;

type Playback = {
  state: RobotState;
  visible: boolean;
  reduced: boolean;
  /** More glances around while idle. */
  lively?: boolean;
};

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/** Match the app's response at any display refresh rate. */
const trackingFactor = (elapsedMs: number) => 1 - Math.exp(-elapsedMs / 67);

/**
 * Moves one robot: its state, the gestures between them, and where it looks.
 * There is no frame loop at rest. The next blink or glance is a single,
 * cancellable wake-up.
 */
export function createRobotPlayer(
  canvas: HTMLCanvasElement,
  shape: RobotShape,
  render: (pose: RobotPose) => void,
  homeYaw: number = ROBOT_HOME.yaw,
) {
  const home = { yaw: homeYaw, pitch: ROBOT_HOME.pitch, lookX: 0, lookY: 0 };
  const target = { ...home };
  // Start from the still's angle, so the robot turns out of its picture.
  const view = { ...home, yaw: ROBOT_HOME.yaw };
  let options: Playback = { state: "idle", visible: false, reduced: false };
  let lastState: RobotState | undefined;
  let expression = NEUTRAL;
  let gesture: { kind: RobotGesture; start: number; direction: number } | undefined;
  let transition: { from: RobotExpression; start: number } | undefined;
  let frame: number | undefined;
  let lastFrame: number | undefined;
  let timer: number | undefined;
  let tick = 0;
  let creatingSince: number | undefined;
  let following = false;
  let dragging = false;
  let disposed = false;

  const active = () => !disposed && options.visible && !document.hidden;
  function clearTimer() {
    if (timer !== undefined) window.clearTimeout(timer);
    timer = undefined;
  }

  function interrupt() {
    clearTimer();
    gesture = undefined;
    transition = undefined;
  }

  function takeControl() {
    clearTimer();
    if (gesture) {
      transition = { from: expression, start: performance.now() };
      gesture = undefined;
    }
  }

  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = lastFrame = creatingSince = undefined;
    interrupt();
    following = dragging = false;
    // Never replay an outcome that happened while hidden.
    if (lastState !== undefined) lastState = options.state;
  }

  function request() {
    if (!active()) return stop();
    if (frame === undefined) frame = requestAnimationFrame(draw);
  }

  function start(kind: RobotGesture, now: number) {
    gesture = { kind, start: now, direction: Math.random() < 0.5 ? -1 : 1 };
  }

  function scheduleAmbient() {
    if (timer !== undefined || options.state === "queued") return;
    const next = nextRobotAmbientGesture(options.state, tick, options.lively);
    timer = window.setTimeout(() => {
      timer = undefined;
      if (!active() || options.reduced || following || dragging) return;
      tick++;
      if (next.gesture === "think" || next.gesture === "reply") transition = { from: expression, start: performance.now() };
      start(next.gesture, performance.now());
      request();
    }, next.delay);
  }

  function draw(now: number) {
    frame = undefined;
    if (!active()) return stop();
    const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
    if (!size) return;
    if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;

    const { state, reduced } = options;
    if (lastState !== state) {
      const first = lastState === undefined;
      if (!first) interrupt();
      tick = 0;
      creatingSince = undefined;
      const entry = robotEntryGesture(state);
      if (!reduced && !dragging && !first) {
        transition = { from: expression, start: now };
        if (entry) start(entry, now);
      }
      lastState = state;
    }
    if (reduced) interrupt();
    if (following) clearTimer();

    const rest = robotRestingPose(state);
    const creating = state === "creating" && !reduced && !dragging;
    const sample = gesture && sampleRobotGesture(gesture.kind, now - gesture.start, shape, gesture.direction);
    if (!sample) gesture = undefined;
    if (creating) {
      creatingSince ??= now;
      expression = sampleWorkingPose(now - creatingSince);
    } else if (sample && gesture?.kind === "blink") {
      expression = { ...rest, blink: sample.blink };
    } else {
      expression = sample ?? rest;
    }
    if (transition) {
      const weight = smooth(now, transition.start, transition.start + 130);
      if (weight === 1) transition = undefined;
      else {
        expression = { ...expression };
        for (const key of expressionKeys) expression[key] = transition.from[key] * (1 - weight) + expression[key] * weight;
      }
    }

    const factor = reduced ? 1 : trackingFactor(lastFrame === undefined ? 1000 / 60 : Math.max(0, now - lastFrame));
    let moving = false;
    for (const key of ["yaw", "pitch", "lookX", "lookY"] as const) {
      const diff = target[key] - view[key];
      if (factor < 1 && Math.abs(diff) > 0.003) {
        // The head follows the eyes.
        view[key] += diff * (key === "yaw" || key === "pitch" ? (dragging ? factor : factor * 0.45) : factor);
        moving = true;
      } else view[key] = target[key];
    }
    const track = !reduced && (following || dragging);
    render({
      ...expression,
      yaw: view.yaw + expression.yaw,
      pitch: view.pitch + expression.pitch,
      lookX: view.lookX + (track ? 0 : expression.lookX),
      lookY: view.lookY + (track ? 0 : expression.lookY),
    });
    if (moving || gesture || transition || creating) {
      lastFrame = now;
      request();
    } else {
      lastFrame = undefined;
      if (!reduced && !following && !dragging) scheduleAmbient();
    }
  }

  function rotate(yaw: number, pitch: number) {
    takeControl();
    target.yaw += yaw;
    target.pitch = Math.max(-0.57, Math.min(0.72, target.pitch + pitch));
    request();
  }

  const resize = new ResizeObserver(request);
  resize.observe(canvas);
  document.addEventListener("visibilitychange", request);

  return {
    update(next: Playback) {
      options = next;
      request();
    },
    /** Looks toward a point, from -1 to 1 across and up, turning its head by up to `turn` radians. */
    look(x: number, y: number, turn = 0) {
      if (options.reduced || dragging || !active()) return;
      following = true;
      target.lookX = clamp(x, 1);
      target.lookY = clamp(y, 1);
      if (turn) {
        target.yaw = clamp(x, 1.2) * turn;
        target.pitch = home.pitch - clamp(y, 1) * turn * 0.45;
      }
      request();
    },
    /** Keeps looking there, but goes back to blinking and glancing around. */
    rest() {
      following = false;
      request();
    },
    /** Looks ahead again. */
    release() {
      following = dragging = false;
      Object.assign(target, home);
      request();
    },
    play(kind: RobotGesture) {
      if (options.reduced || !active()) return;
      takeControl();
      transition = { from: expression, start: performance.now() };
      start(kind, performance.now());
      request();
    },
    drag(dx: number, dy: number, held: boolean) {
      dragging = held;
      following = false;
      target.lookX = held ? clamp(dx * 0.044, 0.6) : 0;
      target.lookY = held ? clamp(-dy * 0.036, 0.4) : 0;
      rotate(dx * 0.016, dy * 0.01);
    },
    rotate,
    dispose() {
      disposed = true;
      stop();
      resize.disconnect();
      document.removeEventListener("visibilitychange", request);
    },
  };
}

export type RobotPlayer = ReturnType<typeof createRobotPlayer>;
