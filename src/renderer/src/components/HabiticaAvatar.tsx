import type { SyntheticEvent } from "react";
import type { AvatarSpec } from "../../../shared/domain/models.js";
import { AVATAR_CANVAS_WIDTH, AVATAR_CANVAS_HEIGHT } from "../../../shared/domain/models.js";
import "../styles/avatar.css";

interface HabiticaAvatarProps {
  avatar: AvatarSpec;
  /** Width of the rendered badge/tile in px. */
  size?: number;
  /** "circle" forces a 1:1 circular crop; "square" preserves the canvas's native aspect ratio in a rounded tile. */
  shape?: "circle" | "square";
  /** How tightly to crop in on the character; lower shows more of the scene. */
  zoom?: number;
  showPet?: boolean;
}

function hideOnError(e: SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.style.display = "none";
}

export function HabiticaAvatar({
  avatar,
  size = 40,
  shape = "circle",
  zoom = shape === "circle" ? 1.18 : 1,
  showPet = true,
}: HabiticaAvatarProps) {
  const width = size;
  const height = shape === "circle" ? size : size * (AVATAR_CANVAS_HEIGHT / AVATAR_CANVAS_WIDTH);
  const scale = (width * zoom) / AVATAR_CANVAS_WIDTH;

  return (
    <div
      className="habitica-avatar"
      data-shape={shape}
      style={{ width, height }}
    >
      <div
        className="habitica-avatar-stage"
        style={{
          width: AVATAR_CANVAS_WIDTH,
          height: AVATAR_CANVAS_HEIGHT,
          marginLeft: -AVATAR_CANVAS_WIDTH / 2,
          marginTop: -AVATAR_CANVAS_HEIGHT / 2,
          transform: `scale(${scale})`,
        }}
      >
        {avatar.background && (
          <img
            src={avatar.background.src}
            alt=""
            draggable={false}
            onError={hideOnError}
            style={{ left: avatar.background.left, top: avatar.background.top }}
          />
        )}
        {avatar.layers.map((l) => (
          <img
            key={l.src}
            src={l.src}
            alt=""
            draggable={false}
            onError={hideOnError}
            style={{ left: l.left, top: l.top }}
          />
        ))}
        {showPet && avatar.pet && (
          <img
            src={avatar.pet.src}
            alt=""
            draggable={false}
            onError={hideOnError}
            style={{ left: avatar.pet.left, top: avatar.pet.top }}
          />
        )}
      </div>
    </div>
  );
}
