import {
  RiVolumeUpLine,
  RiVolumeMuteLine,
} from "@remixicon/react";
import { Button } from "@/components/ui/button";

interface SoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

function SoundToggle({ enabled, onToggle }: SoundToggleProps) {
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-pressed={enabled}
      onClick={onToggle}
    >
      {enabled ? <RiVolumeUpLine /> : <RiVolumeMuteLine />}
      {enabled ? "Có tiếng báo" : "Tắt tiếng"}
    </Button>
  );
}

export { SoundToggle };
