export function errJson(message) {
  return { success: false, message };
}

export function successJson(data) {
  return { success: true, data };
}

export function parseJson(value) {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}