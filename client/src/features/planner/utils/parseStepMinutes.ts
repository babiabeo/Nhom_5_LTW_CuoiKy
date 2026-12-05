function parseStepMinutes(instruction: string): number | null {
  const match = instruction.match(/(\d+)\s*phút/i);
  return match ? Number(match[1]) : null;
}

export { parseStepMinutes };
