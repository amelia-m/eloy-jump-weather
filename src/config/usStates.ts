/**
 * The states' names by postal code. A value of no drop zone: the Iowa
 * Environmental Mesonet names its ASOS networks by state code (`NE_ASOS`),
 * and a card that credits one prints the state's name ("Nebraska ASOS").
 * Until 2026-12-02 that name, the network and usairnet's `state=NE` were
 * typed for Nebraska, so another state's stations were credited to it.
 */
export const US_STATE_NAMES: Readonly<Record<string, string>> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut',
  DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois',
  IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
  MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana',
  NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York',
  NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania',
  RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
  VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
};

/** The state code of an IEM state ASOS network ("NE" of `NE_ASOS`), or
 *  nothing for a network named any other way. */
export function stateOfIemNetwork(network: string | undefined): string | undefined {
  const code = network === undefined ? undefined : /^([A-Z]{2})_ASOS$/.exec(network)?.[1];
  return code !== undefined && code in US_STATE_NAMES ? code : undefined;
}
