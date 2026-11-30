// Table de correspondance ajoutée par l'app (SPEC §3) : nom anglais de countries.json
// → code ISO2, nom français (celui utilisé dans level1.json / clusters.json) et continent normalisé.
// Aucun indice géographique ici : seulement des noms et des codes.

import type { Continent } from './types'

export interface CountryMeta {
  iso2: string
  fr: string
  continent: Continent
  /** Autres façons d'écrire le nom dans les fichiers data (ex. « Bosnie »). */
  aliases?: string[]
}

const E: Continent = 'Europe'
const AS: Continent = 'Asie'
const MO: Continent = 'Moyen-Orient'
const AF: Continent = 'Afrique'
const AN: Continent = 'Amérique du Nord'
const AC: Continent = 'Amérique centrale & Caraïbes'
const SA: Continent = 'Amérique du Sud'
const OC: Continent = 'Océanie'

export const COUNTRY_META: Record<string, CountryMeta> = {
  France: { iso2: 'FR', fr: 'France', continent: E },
  Spain: { iso2: 'ES', fr: 'Espagne', continent: E },
  Portugal: { iso2: 'PT', fr: 'Portugal', continent: E },
  Italy: { iso2: 'IT', fr: 'Italie', continent: E },
  'United Kingdom': { iso2: 'GB', fr: 'Royaume-Uni', continent: E },
  Ireland: { iso2: 'IE', fr: 'Irlande', continent: E },
  Germany: { iso2: 'DE', fr: 'Allemagne', continent: E },
  Netherlands: { iso2: 'NL', fr: 'Pays-Bas', continent: E },
  Belgium: { iso2: 'BE', fr: 'Belgique', continent: E },
  Luxembourg: { iso2: 'LU', fr: 'Luxembourg', continent: E },
  Switzerland: { iso2: 'CH', fr: 'Suisse', continent: E },
  Liechtenstein: { iso2: 'LI', fr: 'Liechtenstein', continent: E },
  Austria: { iso2: 'AT', fr: 'Autriche', continent: E },
  Czechia: { iso2: 'CZ', fr: 'Tchéquie', continent: E },
  Slovakia: { iso2: 'SK', fr: 'Slovaquie', continent: E },
  Poland: { iso2: 'PL', fr: 'Pologne', continent: E },
  Hungary: { iso2: 'HU', fr: 'Hongrie', continent: E },
  Slovenia: { iso2: 'SI', fr: 'Slovénie', continent: E },
  Croatia: { iso2: 'HR', fr: 'Croatie', continent: E },
  'Bosnia and Herzegovina': { iso2: 'BA', fr: 'Bosnie-Herzégovine', continent: E, aliases: ['Bosnie'] },
  Serbia: { iso2: 'RS', fr: 'Serbie', continent: E },
  Montenegro: { iso2: 'ME', fr: 'Monténégro', continent: E },
  Kosovo: { iso2: 'XK', fr: 'Kosovo', continent: E },
  Albania: { iso2: 'AL', fr: 'Albanie', continent: E },
  'North Macedonia': { iso2: 'MK', fr: 'Macédoine du Nord', continent: E },
  Greece: { iso2: 'GR', fr: 'Grèce', continent: E },
  Cyprus: { iso2: 'CY', fr: 'Chypre', continent: E },
  Bulgaria: { iso2: 'BG', fr: 'Bulgarie', continent: E },
  Romania: { iso2: 'RO', fr: 'Roumanie', continent: E },
  Turkey: { iso2: 'TR', fr: 'Turquie', continent: E },
  Ukraine: { iso2: 'UA', fr: 'Ukraine', continent: E },
  Russia: { iso2: 'RU', fr: 'Russie', continent: E },
  Lithuania: { iso2: 'LT', fr: 'Lituanie', continent: E },
  Latvia: { iso2: 'LV', fr: 'Lettonie', continent: E },
  Estonia: { iso2: 'EE', fr: 'Estonie', continent: E },
  Finland: { iso2: 'FI', fr: 'Finlande', continent: E },
  Sweden: { iso2: 'SE', fr: 'Suède', continent: E },
  Norway: { iso2: 'NO', fr: 'Norvège', continent: E },
  Denmark: { iso2: 'DK', fr: 'Danemark', continent: E },
  Iceland: { iso2: 'IS', fr: 'Islande', continent: E },
  'Faroe Islands': { iso2: 'FO', fr: 'Îles Féroé', continent: E },
  'Åland': { iso2: 'AX', fr: 'Åland', continent: E },
  Malta: { iso2: 'MT', fr: 'Malte', continent: E },
  Andorra: { iso2: 'AD', fr: 'Andorre', continent: E },
  Monaco: { iso2: 'MC', fr: 'Monaco', continent: E },
  'San Marino': { iso2: 'SM', fr: 'Saint-Marin', continent: E },
  Gibraltar: { iso2: 'GI', fr: 'Gibraltar', continent: E },
  'Isle of Man': { iso2: 'IM', fr: 'Île de Man', continent: E },
  Jersey: { iso2: 'JE', fr: 'Jersey', continent: E },

  Japan: { iso2: 'JP', fr: 'Japon', continent: AS },
  'South Korea': { iso2: 'KR', fr: 'Corée du Sud', continent: AS, aliases: ['Corée'] },
  Taiwan: { iso2: 'TW', fr: 'Taïwan', continent: AS },
  'Hong Kong': { iso2: 'HK', fr: 'Hong Kong', continent: AS },
  Macau: { iso2: 'MO', fr: 'Macao', continent: AS },
  Thailand: { iso2: 'TH', fr: 'Thaïlande', continent: AS },
  Cambodia: { iso2: 'KH', fr: 'Cambodge', continent: AS },
  Laos: { iso2: 'LA', fr: 'Laos', continent: AS },
  Vietnam: { iso2: 'VN', fr: 'Vietnam', continent: AS },
  Malaysia: { iso2: 'MY', fr: 'Malaisie', continent: AS },
  Singapore: { iso2: 'SG', fr: 'Singapour', continent: AS },
  Indonesia: { iso2: 'ID', fr: 'Indonésie', continent: AS },
  Philippines: { iso2: 'PH', fr: 'Philippines', continent: AS },
  India: { iso2: 'IN', fr: 'Inde', continent: AS },
  Bangladesh: { iso2: 'BD', fr: 'Bangladesh', continent: AS },
  'Sri Lanka': { iso2: 'LK', fr: 'Sri Lanka', continent: AS },
  Nepal: { iso2: 'NP', fr: 'Népal', continent: AS },
  Bhutan: { iso2: 'BT', fr: 'Bhoutan', continent: AS },
  Mongolia: { iso2: 'MN', fr: 'Mongolie', continent: AS },
  Kazakhstan: { iso2: 'KZ', fr: 'Kazakhstan', continent: AS },
  Kyrgyzstan: { iso2: 'KG', fr: 'Kirghizistan', continent: AS },
  Georgia: { iso2: 'GE', fr: 'Géorgie', continent: AS },
  Israel: { iso2: 'IL', fr: 'Israël', continent: MO },
  Palestine: { iso2: 'PS', fr: 'Palestine', continent: MO },
  Jordan: { iso2: 'JO', fr: 'Jordanie', continent: MO },
  Lebanon: { iso2: 'LB', fr: 'Liban', continent: MO },
  'United Arab Emirates': { iso2: 'AE', fr: 'Émirats arabes unis', continent: MO, aliases: ['Émirats'] },
  Qatar: { iso2: 'QA', fr: 'Qatar', continent: MO },
  Oman: { iso2: 'OM', fr: 'Oman', continent: MO },
  'Christmas Island': { iso2: 'CX', fr: 'Île Christmas', continent: AS },

  'United States': { iso2: 'US', fr: 'États-Unis', continent: AN, aliases: ['USA'] },
  Canada: { iso2: 'CA', fr: 'Canada', continent: AN },
  Mexico: { iso2: 'MX', fr: 'Mexique', continent: AN },
  Guatemala: { iso2: 'GT', fr: 'Guatemala', continent: AC },
  'Costa Rica': { iso2: 'CR', fr: 'Costa Rica', continent: AC },
  Panama: { iso2: 'PA', fr: 'Panama', continent: AC },
  'Dominican Republic': { iso2: 'DO', fr: 'République dominicaine', continent: AC },
  'Puerto Rico': { iso2: 'PR', fr: 'Porto Rico', continent: AC },
  'US Virgin Islands': { iso2: 'VI', fr: 'Îles Vierges américaines', continent: AC },
  'Curaçao': { iso2: 'CW', fr: 'Curaçao', continent: AC },
  Bermuda: { iso2: 'BM', fr: 'Bermudes', continent: AN },
  Greenland: { iso2: 'GL', fr: 'Groenland', continent: AN },

  Brazil: { iso2: 'BR', fr: 'Brésil', continent: SA },
  Argentina: { iso2: 'AR', fr: 'Argentine', continent: SA },
  Chile: { iso2: 'CL', fr: 'Chili', continent: SA },
  Uruguay: { iso2: 'UY', fr: 'Uruguay', continent: SA },
  Paraguay: { iso2: 'PY', fr: 'Paraguay', continent: SA },
  Bolivia: { iso2: 'BO', fr: 'Bolivie', continent: SA },
  Peru: { iso2: 'PE', fr: 'Pérou', continent: SA },
  Ecuador: { iso2: 'EC', fr: 'Équateur', continent: SA },
  Colombia: { iso2: 'CO', fr: 'Colombie', continent: SA },

  'South Africa': { iso2: 'ZA', fr: 'Afrique du Sud', continent: AF },
  Botswana: { iso2: 'BW', fr: 'Botswana', continent: AF },
  Namibia: { iso2: 'NA', fr: 'Namibie', continent: AF },
  Lesotho: { iso2: 'LS', fr: 'Lesotho', continent: AF },
  Eswatini: { iso2: 'SZ', fr: 'Eswatini', continent: AF },
  Kenya: { iso2: 'KE', fr: 'Kenya', continent: AF },
  Uganda: { iso2: 'UG', fr: 'Ouganda', continent: AF },
  Rwanda: { iso2: 'RW', fr: 'Rwanda', continent: AF },
  Nigeria: { iso2: 'NG', fr: 'Nigeria', continent: AF },
  Ghana: { iso2: 'GH', fr: 'Ghana', continent: AF },
  Senegal: { iso2: 'SN', fr: 'Sénégal', continent: AF },
  Tunisia: { iso2: 'TN', fr: 'Tunisie', continent: AF },
  Madagascar: { iso2: 'MG', fr: 'Madagascar', continent: AF },
  'Réunion': { iso2: 'RE', fr: 'La Réunion', continent: AF, aliases: ['Réunion'] },

  Australia: { iso2: 'AU', fr: 'Australie', continent: OC },
  'New Zealand': { iso2: 'NZ', fr: 'Nouvelle-Zélande', continent: OC },
  Guam: { iso2: 'GU', fr: 'Guam', continent: OC },
  'Northern Mariana Islands': { iso2: 'MP', fr: 'Îles Mariannes du Nord', continent: OC },
  'American Samoa': { iso2: 'AS', fr: 'Samoa américaines', continent: OC },
}

/**
 * Choix de continent qui ne vont pas de soi : affichés dans « À vérifier »
 * pour que le coach confirme.
 */
export const CONTINENT_ASSUMPTIONS: { iso2: string; note: string }[] = [
  { iso2: 'MX', note: 'Mexique classé en Amérique du Nord (et non Amérique centrale).' },
  { iso2: 'GE', note: 'Géorgie classée en Asie (countries.json la met dans « Asia »).' },
  { iso2: 'TR', note: 'Turquie classée en Europe (countries.json la met dans « Europe »).' },
  { iso2: 'RU', note: 'Russie classée en Europe (countries.json la met dans « Europe »).' },
  { iso2: 'CX', note: 'Île Christmas classée en Asie (countries.json la met dans « Asia »).' },
  { iso2: 'RE', note: 'La Réunion classée en Afrique (countries.json la met dans « Africa »).' },
  { iso2: 'BM', note: 'Bermudes classées en Amérique du Nord.' },
  { iso2: 'GL', note: 'Groenland classé en Amérique du Nord.' },
]
