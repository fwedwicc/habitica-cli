import React, { useCallback, useEffect, useState } from "react";
import { Box, Text, useInput } from "ink";
import { HabiticaApiError } from "../../api/client.js";
import type { Character } from "../../domain/models.js";
import type { HabiticaService } from "../../services/habiticaService.js";
import { ProgressBar } from "../components/ProgressBar.js";
import { c } from "../format.js";

interface Props {
  service: HabiticaService;
  onBack: () => void;
  colorsEnabled: boolean;
}

export function CharacterScreen({ service, onBack, colorsEnabled }: Props) {
  const [character, setCharacter] = useState<Character | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await service.getCharacter();
      setCharacter(result);
      setError(null);
    } catch (err) {
      setError(err instanceof HabiticaApiError ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    load();
  }, [load]);

  useInput((input, key) => {
    const lower = input.toLowerCase();
    if (lower === "q" || key.escape) onBack();
    if (lower === "r") void load();
  });

  return (
    <Box flexDirection="column" borderStyle="round" borderColor={c(colorsEnabled, "cyan")} paddingX={2} paddingY={1} width={50}>
      <Text bold color={c(colorsEnabled, "cyan")}>
        👤 Character
      </Text>

      <Box marginTop={1} flexDirection="column">
        {loading && <Text dimColor={colorsEnabled}>Loading...</Text>}
        {error && <Text color={c(colorsEnabled, "red")}>Error: {error}</Text>}
        {character && (
          <>
            <Text>Name: {character.name}</Text>
            <Text>
              Level: {character.level} ({character.className})
            </Text>
            <Box>
              <Text>HP: </Text>
              <ProgressBar value={(character.hp / character.maxHp) * 100} color="red" colorsEnabled={colorsEnabled} />
            </Box>
            <Box>
              <Text>MP: </Text>
              <ProgressBar value={(character.mp / character.maxMp) * 100} color="blue" colorsEnabled={colorsEnabled} />
            </Box>
            <Box>
              <Text>XP: </Text>
              <ProgressBar value={(character.exp / character.toNextLevel) * 100} color="yellow" colorsEnabled={colorsEnabled} />
            </Box>
            <Text>Gold: {character.gold}</Text>
          </>
        )}
      </Box>

      <Box marginTop={1}>
        <Text dimColor={colorsEnabled}>R refresh · Q/Esc back</Text>
      </Box>
    </Box>
  );
}
