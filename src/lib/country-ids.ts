/**
 * ISO 3166-1 numeric → ISO 3166-1 alpha-3
 * Only countries present in the dataset need mapping.
 */
export const NUMERIC_TO_ISO3: Record<string, string> = {
  "840": "USA", "156": "CHN", "826": "GBR", "356": "IND", "124": "CAN",
  "276": "DEU", "250": "FRA", "376": "ISR", "076": "BRA", "036": "AUS",
  "392": "JPN", "410": "KOR", "724": "ESP", "752": "SWE", "528": "NLD",
  "702": "SGP", "372": "IRL", "756": "CHE", "643": "RUS", "032": "ARG",
  "246": "FIN", "208": "DNK", "578": "NOR", "056": "BEL", "040": "AUT",
  "380": "ITA", "554": "NZL", "344": "HKG", "616": "POL", "152": "CHL",
  "484": "MEX", "170": "COL", "792": "TUR", "710": "ZAF", "360": "IDN",
  "458": "MYS", "608": "PHL", "764": "THA", "704": "VNM", "784": "ARE",
  "682": "SAU", "818": "EGY", "566": "NGA", "404": "KEN", "620": "PRT",
  "203": "CZE", "642": "ROU", "804": "UKR", "604": "PER", "158": "TWN",
  "442": "LUX", "233": "EST", "440": "LTU", "428": "LVA", "100": "BGR",
  "191": "HRV", "705": "SVN", "703": "SVK", "348": "HUN", "300": "GRC",
  "586": "PAK", "050": "BGD", "144": "LKA", "858": "URY", "400": "JOR",
  "422": "LBN", "048": "BHR", "634": "QAT", "414": "KWT", "512": "OMN",
};
