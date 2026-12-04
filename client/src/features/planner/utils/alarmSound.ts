let context: AudioContext | null = null;

function prepareAlarm() {
  context ??= new AudioContext();
  if (context.state === "suspended") {
    void context.resume();
  }
}

function playAlarm() {
  if (!context) return;

  const now = context.currentTime;
  for (let i = 0; i < 3; i++) {
    const startAt = now + i * 0.5;
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.4, startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.4);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + 0.45);
  }
}

export { playAlarm, prepareAlarm };