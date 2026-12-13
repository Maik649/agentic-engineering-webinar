export async function fetchStages() {
  const response = await fetch("/stages");
  if (!response.ok) {
    throw new Error(`Stufen konnten nicht geladen werden (${response.status}).`);
  }

  const stages = await response.json();
  if (!Array.isArray(stages) || stages.length === 0) {
    throw new Error("Es wurden keine Stufen gefunden.");
  }

  return stages;
}
