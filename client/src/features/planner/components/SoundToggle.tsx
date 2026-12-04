import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

function SoundToggle({ enabled, onToggle }: SoundToggleProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      aria-pressed={enabled}
      onClick={onToggle}
    >
      {enabled ? <Volume2 /> : <VolumeX />}
      {enabled ? "Có tiếng báo" : "Tắt tiếng"}
    </Button>
  );
}

export { SoundToggle };
