export type MatchProfile = {
  id: string
  name: string
  avatar_url: string | null
  degree: string | null
  major: string | null
  year_number: number | null
  courses: string[] | null
  study_partner_needs: unknown
  talking_while_studying: number | null
  study_spot: string | null
  study_noise: string[] | null
  session_length: string | null
  night_owl_score: number | null
  setup_organisation: string | null
  deadline_start_score: number | null
}

function list(value: unknown): string[] {
  return Array.isArray(value) ? (value as string[]) : []
}

export function sameCourse(me: MatchProfile, others: MatchProfile[], count: number) {
  const mine = new Set(list(me.courses).map((c) => c.toUpperCase()))
  if (mine.size === 0) return []
  return others
    .map((o) => ({
      profile: o,
      shared: list(o.courses).filter((c) => mine.has(c.toUpperCase())),
    }))
    .filter((r) => r.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length)
    .slice(0, count)
}
