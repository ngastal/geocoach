// Continent of every ISO2 code (also countries without coverage, e.g. a guess in Tanzania).
// Covered countries use the app's own normalized continent (countryMeta.ts) first.
import { byIso } from '../content/content'
import type { Continent } from '../content/types'

const LISTS: Record<Continent, string> = {
  Europe:
    'AD AL AT AX BA BE BG BY CH CY CZ DE DK EE ES FI FO FR GB GG GI GR HR HU IE IM IS IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SJ SK SM TR UA VA XK',
  Asia: 'AF AM AZ BD BN BT CC CN CX GE HK ID IN IO JP KG KH KP KR KZ LA LK MM MN MO MV MY NP PH PK SG TH TJ TL TM TW UZ VN',
  'Middle East': 'AE BH IL IQ IR JO KW LB OM PS QA SA SY YE',
  Africa:
    'AO BF BI BJ BW CD CF CG CI CM CV DJ DZ EG EH ER ET GA GH GM GN GQ GW KE KM LR LS LY MA MG ML MR MU MW MZ NA NE NG RE RW SC SD SH SL SN SO SS ST SZ TD TG TN TZ UG YT ZA ZM ZW',
  'North America': 'BM CA GL MX PM UM US',
  'Central America & Caribbean':
    'AG AI AW BB BL BQ BS BZ CR CU CW DM DO GD GP GT HN HT JM KN KY LC MF MQ MS NI PA PR SV SX TC TT VC VG VI',
  'South America': 'AR BO BR CL CO EC FK GF GS GY PE PY SR UY VE',
  Oceania: 'AS AU CK FJ FM GU HM KI MH MP NC NF NR NU NZ PF PG PN PW SB TK TO TV VU WF WS',
}

const WORLD = new Map<string, Continent>()
for (const [cont, list] of Object.entries(LISTS) as [Continent, string][])
  for (const iso of list.split(' ')) WORLD.set(iso, cont)

export function continentOf(iso2: string | undefined): Continent | undefined {
  if (!iso2) return undefined
  return byIso.get(iso2)?.continent ?? WORLD.get(iso2)
}
