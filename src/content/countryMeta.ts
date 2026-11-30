// Lookup table added by the app (SPEC §3): English name from countries.json
// → ISO2 code and normalized continent. No geographic clue here: only names and codes.

import type { Continent } from './types'

export interface CountryMeta {
  iso2: string
  continent: Continent
  /** Other spellings used in the data files (e.g. "Bosnia"). */
  aliases?: string[]
}

const E: Continent = 'Europe'
const AS: Continent = 'Asia'
const MO: Continent = 'Middle East'
const AF: Continent = 'Africa'
const AN: Continent = 'North America'
const AC: Continent = 'Central America & Caribbean'
const SA: Continent = 'South America'
const OC: Continent = 'Oceania'

export const COUNTRY_META: Record<string, CountryMeta> = {
  France: { iso2: 'FR', continent: E },
  Spain: { iso2: 'ES', continent: E },
  Portugal: { iso2: 'PT', continent: E },
  Italy: { iso2: 'IT', continent: E },
  'United Kingdom': { iso2: 'GB', continent: E, aliases: ['UK'] },
  Ireland: { iso2: 'IE', continent: E },
  Germany: { iso2: 'DE', continent: E },
  Netherlands: { iso2: 'NL', continent: E },
  Belgium: { iso2: 'BE', continent: E },
  Luxembourg: { iso2: 'LU', continent: E },
  Switzerland: { iso2: 'CH', continent: E },
  Liechtenstein: { iso2: 'LI', continent: E },
  Austria: { iso2: 'AT', continent: E },
  Czechia: { iso2: 'CZ', continent: E },
  Slovakia: { iso2: 'SK', continent: E },
  Poland: { iso2: 'PL', continent: E },
  Hungary: { iso2: 'HU', continent: E },
  Slovenia: { iso2: 'SI', continent: E },
  Croatia: { iso2: 'HR', continent: E },
  'Bosnia and Herzegovina': { iso2: 'BA', continent: E, aliases: ['Bosnia'] },
  Serbia: { iso2: 'RS', continent: E },
  Montenegro: { iso2: 'ME', continent: E },
  Kosovo: { iso2: 'XK', continent: E },
  Albania: { iso2: 'AL', continent: E },
  'North Macedonia': { iso2: 'MK', continent: E },
  Greece: { iso2: 'GR', continent: E },
  Cyprus: { iso2: 'CY', continent: E },
  Bulgaria: { iso2: 'BG', continent: E },
  Romania: { iso2: 'RO', continent: E },
  Turkey: { iso2: 'TR', continent: E },
  Ukraine: { iso2: 'UA', continent: E },
  Russia: { iso2: 'RU', continent: E },
  Lithuania: { iso2: 'LT', continent: E },
  Latvia: { iso2: 'LV', continent: E },
  Estonia: { iso2: 'EE', continent: E },
  Finland: { iso2: 'FI', continent: E },
  Sweden: { iso2: 'SE', continent: E },
  Norway: { iso2: 'NO', continent: E },
  Denmark: { iso2: 'DK', continent: E },
  Iceland: { iso2: 'IS', continent: E },
  'Faroe Islands': { iso2: 'FO', continent: E },
  'Åland': { iso2: 'AX', continent: E },
  Malta: { iso2: 'MT', continent: E },
  Andorra: { iso2: 'AD', continent: E },
  Monaco: { iso2: 'MC', continent: E },
  'San Marino': { iso2: 'SM', continent: E },
  Gibraltar: { iso2: 'GI', continent: E },
  'Isle of Man': { iso2: 'IM', continent: E },
  Jersey: { iso2: 'JE', continent: E },

  Japan: { iso2: 'JP', continent: AS },
  'South Korea': { iso2: 'KR', continent: AS },
  Taiwan: { iso2: 'TW', continent: AS },
  'Hong Kong': { iso2: 'HK', continent: AS },
  Macau: { iso2: 'MO', continent: AS, aliases: ['Macao'] },
  Thailand: { iso2: 'TH', continent: AS },
  Cambodia: { iso2: 'KH', continent: AS },
  Laos: { iso2: 'LA', continent: AS },
  Vietnam: { iso2: 'VN', continent: AS },
  Malaysia: { iso2: 'MY', continent: AS },
  Singapore: { iso2: 'SG', continent: AS },
  Indonesia: { iso2: 'ID', continent: AS },
  Philippines: { iso2: 'PH', continent: AS },
  India: { iso2: 'IN', continent: AS },
  Bangladesh: { iso2: 'BD', continent: AS },
  'Sri Lanka': { iso2: 'LK', continent: AS },
  Nepal: { iso2: 'NP', continent: AS },
  Bhutan: { iso2: 'BT', continent: AS },
  Mongolia: { iso2: 'MN', continent: AS },
  Kazakhstan: { iso2: 'KZ', continent: AS },
  Kyrgyzstan: { iso2: 'KG', continent: AS },
  Georgia: { iso2: 'GE', continent: AS },
  Israel: { iso2: 'IL', continent: MO },
  Palestine: { iso2: 'PS', continent: MO },
  Jordan: { iso2: 'JO', continent: MO },
  Lebanon: { iso2: 'LB', continent: MO },
  'United Arab Emirates': { iso2: 'AE', continent: MO, aliases: ['UAE'] },
  Qatar: { iso2: 'QA', continent: MO },
  Oman: { iso2: 'OM', continent: MO },
  'Christmas Island': { iso2: 'CX', continent: AS },

  'United States': { iso2: 'US', continent: AN, aliases: ['USA', 'US'] },
  Canada: { iso2: 'CA', continent: AN },
  Mexico: { iso2: 'MX', continent: AN },
  Guatemala: { iso2: 'GT', continent: AC },
  'Costa Rica': { iso2: 'CR', continent: AC },
  Panama: { iso2: 'PA', continent: AC },
  'Dominican Republic': { iso2: 'DO', continent: AC },
  'Puerto Rico': { iso2: 'PR', continent: AC },
  'US Virgin Islands': { iso2: 'VI', continent: AC },
  'Curaçao': { iso2: 'CW', continent: AC },
  Bermuda: { iso2: 'BM', continent: AN },
  Greenland: { iso2: 'GL', continent: AN },

  Brazil: { iso2: 'BR', continent: SA },
  Argentina: { iso2: 'AR', continent: SA },
  Chile: { iso2: 'CL', continent: SA },
  Uruguay: { iso2: 'UY', continent: SA },
  Paraguay: { iso2: 'PY', continent: SA },
  Bolivia: { iso2: 'BO', continent: SA },
  Peru: { iso2: 'PE', continent: SA },
  Ecuador: { iso2: 'EC', continent: SA },
  Colombia: { iso2: 'CO', continent: SA },

  'South Africa': { iso2: 'ZA', continent: AF },
  Botswana: { iso2: 'BW', continent: AF },
  Namibia: { iso2: 'NA', continent: AF },
  Lesotho: { iso2: 'LS', continent: AF },
  Eswatini: { iso2: 'SZ', continent: AF },
  Kenya: { iso2: 'KE', continent: AF },
  Uganda: { iso2: 'UG', continent: AF },
  Rwanda: { iso2: 'RW', continent: AF },
  Nigeria: { iso2: 'NG', continent: AF },
  Ghana: { iso2: 'GH', continent: AF },
  Senegal: { iso2: 'SN', continent: AF },
  Tunisia: { iso2: 'TN', continent: AF },
  Madagascar: { iso2: 'MG', continent: AF },
  'Réunion': { iso2: 'RE', continent: AF },

  Australia: { iso2: 'AU', continent: OC },
  'New Zealand': { iso2: 'NZ', continent: OC },
  Guam: { iso2: 'GU', continent: OC },
  'Northern Mariana Islands': { iso2: 'MP', continent: OC },
  'American Samoa': { iso2: 'AS', continent: OC },
}

/**
 * Continent choices that are not obvious: listed in "To check"
 * so the coach can confirm them.
 */
export const CONTINENT_ASSUMPTIONS: { iso2: string; note: string }[] = [
  { iso2: 'MX', note: 'Mexico filed under North America (not Central America).' },
  { iso2: 'GE', note: 'Georgia filed under Asia (countries.json region: "Asia").' },
  { iso2: 'TR', note: 'Turkey filed under Europe (countries.json region: "Europe").' },
  { iso2: 'RU', note: 'Russia filed under Europe (countries.json region: "Europe").' },
  { iso2: 'CX', note: 'Christmas Island filed under Asia (countries.json region: "Asia").' },
  { iso2: 'RE', note: 'Réunion filed under Africa (countries.json region: "Africa").' },
  { iso2: 'BM', note: 'Bermuda filed under North America.' },
  { iso2: 'GL', note: 'Greenland filed under North America.' },
]
