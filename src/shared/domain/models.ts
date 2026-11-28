import type {
  HabiticaScoreResponse,
  HabiticaStats,
  HabiticaTaskResponse,
  HabiticaUserResponse,
} from "../../main/api/types.js";

const AVATAR_CDN_BASE = "https://habitica-assets.s3.amazonaws.com/mobileApp/images";

/**
 * Habitica renders every avatar onto a fixed 141x147 canvas (the same size
 * as every background image) with each gear/body/hair layer sharing the
 * identical left:24,top:0 anchor regardless of its own sprite width -
 * verified by inspecting the live DOM/CSS on habitica.com rather than
 * guessing. Mounts sit at top:18; pets are anchored separately at left:0.
 */
export const AVATAR_CANVAS_WIDTH = 141;
export const AVATAR_CANVAS_HEIGHT = 147;
const LAYER_LEFT = 24;
const LAYER_TOP = 0;
const PET_LEFT = 0;
const PET_TOP = 48;

/**
 * A sprite positioned in raw pixels within the fixed 141x147 avatar canvas.
 * Each sprite keeps its own natural intrinsic size (no stretching) - only
 * its anchor point is fixed, matching Habitica's own layout exactly.
 */
export interface AvatarLayer {
  src: string;
  left: number;
  top: number;
}

export interface AvatarSpec {
  background: AvatarLayer | null;
  /** Ordered back-to-front list of body/gear/hair layers. */
  layers: AvatarLayer[];
  pet: AvatarLayer | null;
}

export interface Character {
  name: string;
  level: number;
  className: string;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  exp: number;
  toNextLevel: number;
  gold: number;
  avatar: AvatarSpec;
}

export interface Habit {
  type: "habit";
  id: string;
  text: string;
  notes: string;
  upEnabled: boolean;
  downEnabled: boolean;
  counterUp: number;
  counterDown: number;
}

export interface Daily {
  type: "daily";
  id: string;
  text: string;
  notes: string;
  completed: boolean;
  isDue: boolean;
  streak: number;
}

export interface Todo {
  type: "todo";
  id: string;
  text: string;
  notes: string;
  completed: boolean;
}

export interface Reward {
  type: "reward";
  id: string;
  text: string;
  notes: string;
  cost: number;
}

export type Task = Habit | Daily | Todo | Reward;

export interface ScoreResult {
  delta: number;
  hp: number;
  exp: number;
  gold: number;
  level: number;
}

export function toScoreResult(raw: HabiticaScoreResponse): ScoreResult {
  return {
    delta: raw.delta,
    hp: Math.round(raw.hp),
    exp: raw.exp,
    gold: Math.floor(raw.gp),
    level: raw.lvl,
  };
}

function sprite(name: string): string {
  return `${AVATAR_CDN_BASE}/${name}.png`;
}

function layer(name: string): AvatarLayer {
  return { src: sprite(name), left: LAYER_LEFT, top: LAYER_TOP };
}

/**
 * Builds the avatar as Habitica itself renders it: a fixed 141x147 canvas,
 * a background scene, then the body/gear/hair stack back-to-front, then the
 * pet. Verified directly against the live DOM/CSS on habitica.com (sprite
 * naming, anchor points, and z-order) rather than guessed - every body/gear
 * layer shares the same left:24/top:0 anchor regardless of its own sprite's
 * native width, and the pet anchors separately at left:0/top:48.
 */
function toAvatarSpec(user: HabiticaUserResponse): AvatarSpec {
  const prefs = user.preferences;
  const gear = user.items.gear.equipped;
  const hair = prefs.hair;
  const size = prefs.size;

  const layers: AvatarLayer[] = [];
  if (gear.back) layers.push(layer(gear.back));
  layers.push(layer(`skin_${prefs.skin}`));
  if (prefs.shirt) layers.push(layer(`${size}_shirt_${prefs.shirt}`));
  if (gear.armor) layers.push(layer(`${size}_${gear.armor}`));
  if (hair.bangs > 0) layers.push(layer(`hair_bangs_${hair.bangs}_${hair.color}`));
  if (hair.base > 0) layers.push(layer(`hair_base_${hair.base}_${hair.color}`));
  if (hair.mustache > 0) layers.push(layer(`hair_mustache_${hair.mustache}_${hair.color}`));
  if (hair.beard > 0) layers.push(layer(`hair_beard_${hair.beard}_${hair.color}`));
  if (gear.body) layers.push(layer(gear.body));
  if (gear.eyewear) layers.push(layer(gear.eyewear));
  if (gear.head) layers.push(layer(gear.head));
  if (gear.headAccessory) layers.push(layer(gear.headAccessory));
  if (hair.flower > 0) layers.push(layer(`hair_flower_${hair.flower}`));
  if (gear.shield) layers.push(layer(gear.shield));
  if (gear.weapon) layers.push(layer(gear.weapon));

  return {
    background: prefs.background
      ? { src: sprite(`background_${prefs.background}`), left: 0, top: 0 }
      : null,
    layers,
    pet: user.items.currentPet
      ? { src: sprite(`Pet-${user.items.currentPet}`), left: PET_LEFT, top: PET_TOP }
      : null,
  };
}

export function toCharacter(user: HabiticaUserResponse): Character {
  const stats: HabiticaStats = user.stats;
  return {
    name: user.profile.name,
    level: stats.lvl,
    className: stats.class,
    hp: Math.round(stats.hp),
    maxHp: stats.maxHealth,
    mp: Math.round(stats.mp),
    maxMp: stats.maxMP,
    exp: stats.exp,
    toNextLevel: stats.toNextLevel,
    gold: Math.floor(stats.gp),
    avatar: toAvatarSpec(user),
  };
}

export function toTask(raw: HabiticaTaskResponse): Task {
  switch (raw.type) {
    case "habit":
      return {
        type: "habit",
        id: raw._id,
        text: raw.text,
        notes: raw.notes,
        upEnabled: raw.up ?? false,
        downEnabled: raw.down ?? false,
        counterUp: raw.counterUp ?? 0,
        counterDown: raw.counterDown ?? 0,
      };
    case "daily":
      return {
        type: "daily",
        id: raw._id,
        text: raw.text,
        notes: raw.notes,
        completed: raw.completed ?? false,
        isDue: raw.isDue ?? false,
        streak: raw.streak ?? 0,
      };
    case "todo":
      return {
        type: "todo",
        id: raw._id,
        text: raw.text,
        notes: raw.notes,
        completed: raw.completed ?? false,
      };
    case "reward":
      return {
        type: "reward",
        id: raw._id,
        text: raw.text,
        notes: raw.notes,
        cost: raw.value,
      };
  }
}
