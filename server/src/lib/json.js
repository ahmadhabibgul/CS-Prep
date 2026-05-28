export function parseJsonArray(value, fallback = []) {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function stringifyJsonArray(value) {
  return JSON.stringify(Array.isArray(value) ? value : []);
}

export function serializeModel(model, arrayFields = []) {
  if (!model) return model;
  const result = { ...model };
  for (const field of arrayFields) {
    if (field in result) {
      result[field] = parseJsonArray(result[field]);
    }
  }
  return result;
}
