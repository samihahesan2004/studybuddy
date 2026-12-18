export const PARTNER_NEEDS_OPTIONS = [
  { value: 'laugh_with', label: 'Someone I can laugh with' },
  { value: 'explains_content', label: 'Someone who can actually explain the content' },
  { value: 'silent_company', label: 'Silent company, no talking' },
  { value: 'zero_expectations', label: 'Zero expectations, just a warm body in the room' },
]

export const TALKING_ZONES = [
  "Silent, don't even breathe near me",
  'Work talk only, questions about the content, nothing else',
  'Work talk plus the occasional vent',
  "Happy to chat, as long as we're both still getting stuff done",
  "Half study session, half hangout, let's be real",
]

export const STUDY_SPOT_OPTIONS = [
  { value: 'own_desk', label: 'My own desk (revolutionary, I know)' },
  { value: 'library_silent', label: 'Library, silent floor' },
  { value: 'library_fake_silent', label: 'Library, the "silent" floor where everyone\u2019s on a call' },
  { value: 'cafe', label: 'Café' },
  { value: 'bed', label: 'My bed' },
  { value: 'floor', label: 'The floor, for some reason' },
  { value: 'plug_socket', label: 'Wherever has a free plug socket' },
  { value: 'backrooms', label: 'The backrooms, a random empty room I guard with my life' },
  { value: 'maccas', label: 'McDonald\u2019s car park at 11pm' },
  { value: 'outside', label: 'Outside/on the grass when it\u2019s nice' },
  { value: 'cliff', label: 'A cliff' },
  { value: 'other', label: 'Other' },
]

export const NOISE_OPTIONS = [
  { value: 'kpop', label: 'K-pop' },
  { value: 'lofi', label: 'Lo-fi beats' },
  { value: 'city_pop', label: 'City pop' },
  { value: 'pop', label: 'Pop, whatever\u2019s in the charts' },
  { value: 'edm', label: 'Rave/EDM' },
  { value: 'imaginary_concert', label: 'Full concert in my head, no actual sound' },
  { value: 'silence', label: 'Dead silence' },
  { value: 'white_noise', label: 'White noise / rain sounds' },
  { value: 'true_crime', label: 'A true crime podcast I\u2019m not even watching' },
  { value: 'same_5_songs', label: 'The same 5 songs on repeat, forever' },
  { value: 'cafe_ambient', label: 'Whatever\u2019s playing at the café' },
  { value: 'other', label: 'Other' },
]

export const SESSION_LENGTH_OPTIONS = [
  { value: '25min', label: '25 min' },
  { value: '45min', label: '45 min' },
  { value: '90min', label: '90 min' },
  { value: 'until_pass_out', label: 'Until I want to pass out' },
  { value: 'until_hungry', label: 'Until I get hungry' },
  { value: 'what_is_a_break', label: 'What is a break' },
  { value: 'ignore_timer', label: 'I set a timer and ignore it anyway' },
]

export const NIGHT_OWL_ZONES = [
  'Crack of dawn',
  'Early morning',
  'Mid-morning, reasonable person hours',
  'Whenever, no strong feelings',
  'Afternoon person',
  'Evening grind',
  'Well past midnight',
  '3am and thriving',
]

export const SETUP_OPTIONS = [
  { value: 'very_organised', label: 'Very organised, everything has a place' },
  { value: 'pretty_organised', label: 'Pretty organised, I know where most things are' },
  { value: 'average', label: "Average, it works for me, don't judge" },
  { value: 'bit_messy', label: 'A bit messy, organised chaos' },
  { value: 'disaster', label: 'Total disaster, I give up' },
]

export const DEADLINE_ZONES = [
  'Weeks ahead',
  'The week before',
  'Two days before',
  'The night before',
  'Started 40 minutes ago',
]

export const PROMPTS = [
  { key: 'unpopular_opinion', label: 'Unpopular study opinion', long: true },
  { key: 'module_ending_me', label: 'The module currently ending me' },
  { key: 'fun_subject', label: 'Subject I\u2019d study for fun even if it weren\u2019t compulsory' },
  { key: 'useless_fact', label: 'Most useless thing I\u2019ve memorised for a class and never forgot' },
  { key: 'procrastinate_by', label: 'I will 100% procrastinate by' },
  { key: 'talk_to_me_about', label: 'Come find me if you want to talk about', long: true },
  { key: 'study_snack', label: 'Best study snack' },
  { key: 'cant_study_without', label: 'The one app or tool I can\u2019t study without' },
]

export function optionLabel(options: { value: string; label: string }[], value: string | null) {
  return options.find((o) => o.value === value)?.label ?? value
}

export function zoneLabel(zones: string[], value: number | null) {
  if (!value) return null
  return zones[Math.max(0, Math.min(value - 1, zones.length - 1))]
}
