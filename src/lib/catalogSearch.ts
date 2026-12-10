import type { GameMeta } from "./catalog";

type SearchableGame = Pick<GameMeta, "id" | "title" | "category" | "subtitle" | "source">;

const normalize = (value: string) => value.normalize("NFKC").toLowerCase().trim();
const compact = (value: string) => value.replace(/[\s\p{Dash_Punctuation}.'’]/gu, "");
// These suffixes describe integration scope, not part of the original title.
const integrationNote = /\s*（(?:完整|原作|\d{4}-\d{2}-\d{2}完整|\d+个原版)[^（）]*）$/u;

export function catalogSearch(query: string): (game: SearchableGame) => boolean {
  const key = normalize(query);
  if (!key) return () => true;
  const condensed = compact(key);
  if (!condensed) return () => false;
  return (game) => {
    const fields = [game.title, game.category, game.subtitle, game.id];
    if (game.source.kind === "adapted" && game.source.workTitle) {
      fields.push(game.source.workTitle.replace(integrationNote, ""));
    }
    return fields.some((field) => {
      const value = normalize(field);
      return value.includes(key) || compact(value).includes(condensed);
    });
  };
}
