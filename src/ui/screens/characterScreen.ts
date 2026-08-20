import type { Character } from "../../domain/models.js";

export function renderCharacter(c: Character): string {
  const lines = [
    `Character: ${c.name}`,
    `Level: ${c.level} (${c.className})`,
    `HP: ${c.hp}/${c.maxHp}`,
    `MP: ${c.mp}/${c.maxMp}`,
    `XP: ${c.exp}/${c.toNextLevel}`,
    `Gold: ${c.gold}`,
  ];
  return lines.join("\n");
}
