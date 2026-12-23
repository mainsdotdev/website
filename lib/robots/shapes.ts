/*
 * The robots a Mate can look like. This folder is the desktop app's own robot
 * engine (`apps/desktop/src/renderer/features/assistants/lib`), brought over so
 * the site shows the real thing: `mesh`, `lighting`, `models`,
 * `specialist-models` and `motion` are the app's files with only their imports
 * changed. `stage` and `player` are its renderer and player, adapted to draw
 * any number of robots on a page.
 */

/*
 * What each robot looks like. The app calls some of these "Lawyer" or
 * "Photographer", but a robot is only an avatar: any Mate can use any of them,
 * so on the site they're named after the thing they are.
 */
export const ROBOT_LABELS = {
  "terminal-amber": "Amber",
  "terminal-teal": "Teal",
  "terminal-cherry": "Cherry",
  "terminal-indigo": "Indigo",
  "terminal-plum": "Plum",
  "terminal-olive": "Olive",
  "terminal-frost": "Frost",
  "metal-silver": "Silver",
  "metal-bronze": "Bronze",
  "metal-graphite": "Graphite",
  "metal-titanium": "Titanium",
  "metal-copper": "Copper",
  "metal-ice": "Ice disc",
  "metal-moss": "Moss shield",
  "specialist-travel": "Suitcase",
  "specialist-kitchen": "Cooking pot",
  "specialist-cloud": "Cloud",
  "specialist-law": "Law book",
  "specialist-sports": "Stopwatch",
  "specialist-writer": "Ink bottle",
  "specialist-research": "Microscope",
  "specialist-finance": "Abacus",
  "specialist-design": "Color swatches",
  "specialist-developer": "Keypad",
  "specialist-photo": "Camera",
  "specialist-garden": "Watering can",
  "specialist-music": "Metronome",
  "specialist-language": "Speech bubbles",
  "specialist-projects": "Clipboard",
  "specialist-beach-palm": "Palm tree",
} as const;

export type RobotShape = keyof typeof ROBOT_LABELS;

export const ROBOT_SHAPES = Object.keys(ROBOT_LABELS) as RobotShape[];

/** Where a robot faces at rest, in radians, and how the stills were taken. */
export const ROBOT_HOME = { yaw: 0.28, pitch: 0.14 };

export const robotStill = (shape: RobotShape) => `/robots/${shape}.webp`;

/** Where each robot's top and underside sit in its square picture, for standing them on a line. */
export const ROBOT_EXTENT: Record<RobotShape, readonly [top: number, feet: number]> = {
  "terminal-amber": [0.156, 0.859],
  "terminal-teal": [0.198, 0.797],
  "terminal-cherry": [0.109, 0.919],
  "terminal-indigo": [0.164, 0.852],
  "terminal-plum": [0.112, 0.893],
  "terminal-olive": [0.172, 0.841],
  "terminal-frost": [0.201, 0.82],
  "metal-silver": [0.135, 0.88],
  "metal-bronze": [0.146, 0.87],
  "metal-graphite": [0.161, 0.839],
  "metal-titanium": [0.122, 0.878],
  "metal-copper": [0.211, 0.797],
  "metal-ice": [0.089, 0.862],
  "metal-moss": [0.146, 0.909],
  "specialist-travel": [0.156, 0.883],
  "specialist-kitchen": [0.258, 0.826],
  "specialist-cloud": [0.109, 0.807],
  "specialist-law": [0.115, 0.904],
  "specialist-sports": [0.065, 0.896],
  "specialist-writer": [0.086, 0.857],
  "specialist-research": [0.109, 0.872],
  "specialist-finance": [0.141, 0.841],
  "specialist-design": [0.161, 0.922],
  "specialist-developer": [0.268, 0.813],
  "specialist-photo": [0.247, 0.865],
  "specialist-garden": [0.133, 0.862],
  "specialist-music": [0.133, 0.893],
  "specialist-language": [0.206, 0.794],
  "specialist-projects": [0.104, 0.906],
  "specialist-beach-palm": [0.078, 0.924],
};

/** A standing robot's height, as a share of its width. */
export const robotHeight = (shape: RobotShape) => ROBOT_EXTENT[shape][1] - ROBOT_EXTENT[shape][0];
