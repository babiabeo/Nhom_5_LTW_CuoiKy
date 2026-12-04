import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SoundToggle } from "./SoundToggle";

interface TimerDisplayProps {
  minutes: string;
  remaining: number;
  running: boolean;
  soundOn: boolean;
  onMinutesChange: (minutes: string) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onToggleSound: () => void;
}

function TimerDisplay({
  minutes,
  remaining,
  running,
  soundOn,
  onMinutesChange,
  onStart,
  onPause,
  onReset,
  onToggleSound,
}: TimerDisplayProps) {
  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-lg font-semibold">Hẹn giờ</h2>
          <SoundToggle enabled={soundOn} onToggle={onToggleSound} />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1 text-sm">
            <span className="block">Số phút</span>
            <Input
              type="number"
              min="1"
              value={minutes}
              onChange={(event) => onMinutesChange(event.target.value)}
              className="w-24"
            />
          </label>
          <Button onClick={onStart} disabled={running}>
            {remaining > 0 ? "Tiếp tục" : "Bắt đầu"}
          </Button>
          <Button variant="outline" onClick={onPause} disabled={!running}>
            Tạm dừng
          </Button>
          <Button variant="ghost" onClick={onReset}>
            Đặt lại
          </Button>
        </div>
        <p className="font-mono text-3xl font-semibold">
          {String(Math.floor(remaining / 60)).padStart(2, "0")}:
          {String(remaining % 60).padStart(2, "0")}
        </p>
      </CardContent>
    </Card>
  );
}

export { TimerDisplay };
