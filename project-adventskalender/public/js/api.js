export async function fetchQuestions() {
  const response = await fetch("/questions");
  if (!response.ok) {
    throw new Error(`Aufgaben konnten nicht geladen werden (${response.status}).`);
  }

  const questions = await response.json();
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error("Es wurden keine Aufgaben gefunden.");
  }

  return questions;
}
