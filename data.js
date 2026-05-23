/* global window */
// Þingmenn í stjórnarandstöðu á Íslandi — menntunarsaga.
// Viðmið: stúdentspróf 20 ára, grunngráða 23 ára (3 ár eftir stúd), framhaldsgráða 25 ára (5 ár eftir stúd).

const MPS = [
  // Miðflokkurinn
  { name: "Bergþór Ólason",             party: "Miðflokkurinn",     born: 1975, stud: 1996, ba: { year: 2011, label: "BS" },             ma: { year: 2014, label: "Framhaldsnám" } },
  { name: "Ingibjörg Davíðsdóttir",      party: "Miðflokkurinn",     born: 1970, stud: 1990, ba: { year: 1993, label: "BA" },              ma: { year: 1997, label: "MA" } },
  { name: "Karl Gauti Hjaltason",        party: "Miðflokkurinn",     born: 1959, stud: 1981, ba: null,                                     ma: { year: 1989, label: "Cand.juris", embaetti: true } },
  { name: "Nanna Margrét Gunnlaugsd.",   party: "Miðflokkurinn",     born: 1978, stud: 1998, ba: null,                                     ma: { year: 2016, label: "MBA" } },
  { name: "Sigmundur Davíð Gunnlaugss.", party: "Miðflokkurinn",     born: 1975, stud: 1995, ba: { year: 2005, label: "BS" },             ma: { year: null, label: "Oxford (ártal vantar)", unknown: true } },
  { name: "Sigríður Á. Andersen",        party: "Miðflokkurinn",     born: 1971, stud: 1991, ba: null,                                     ma: { year: 1999, label: "Lögfræðipróf", embaetti: true } },
  { name: "Snorri Másson",               party: "Miðflokkurinn",     born: 1997, stud: 2017, ba: { year: 2021, label: "BA" },              ma: null },
  { name: "Þorgrímur Sigmundsson",       party: "Miðflokkurinn",     born: 1976, stud: null, ba: null,                                     ma: null, noData: true },

  // Sjálfstæðisflokkur
  { name: "Bryndís Haraldsdóttir",       party: "Sjálfstæðisflokkur", born: 1976, stud: 1997, ba: { year: 2001, label: "BS" },             ma: { year: null, label: "Framhaldsnám (óklárað)", unfinished: true } },
  { name: "Árni Helgason",               party: "Sjálfstæðisflokkur", born: 1981, stud: null, ba: null,                                     ma: null, noData: true },
  { name: "Áslaug Arna Sigurbjörnsd.",   party: "Sjálfstæðisflokkur", born: 1990, stud: 2010, ba: { year: 2015, label: "BA" },             ma: { year: 2017, label: "MA" } },
  { name: "Diljá Mist Einarsdóttir",     party: "Sjálfstæðisflokkur", born: 1987, stud: 2006, ba: { year: 2009, label: "BA" },             ma: { year: 2011, label: "MA", extra: "LLM 2017" } },
  { name: "Guðlaugur Þór Þórðarson",     party: "Sjálfstæðisflokkur", born: 1967, stud: 1987, ba: { year: 1996, label: "BA" },             ma: null },
  { name: "Guðrún Hafsteinsdóttir",      party: "Sjálfstæðisflokkur", born: 1970, stud: 1991, ba: { year: 2008, label: "BA" },             ma: { year: 2011, label: "Diplóma" } },
  { name: "Hildur Sverrisdóttir",        party: "Sjálfstæðisflokkur", born: 1978, stud: 2000, ba: null,                                     ma: { year: 2008, label: "Lögfræðipróf", embaetti: true } },
  { name: "Jens Garðar Helgason",        party: "Sjálfstæðisflokkur", born: 1976, stud: 1996, ba: { year: 2000, label: "Nám '97–'00" },    ma: { year: 2020, label: "MBA" } },
  { name: "Jón Gunnarsson",              party: "Sjálfstæðisflokkur", born: 1956, stud: 1975, studLabel: "Iðnskóli", ba: { year: 1996, label: "Rekstrarnám" }, ma: null },
  { name: "Jón Pétur Zimsen",            party: "Sjálfstæðisflokkur", born: 1971, stud: 1993, ba: { year: 1999, label: "B.Ed." },          ma: null },
  { name: "Njáll Trausti Friðbertsson",  party: "Sjálfstæðisflokkur", born: 1969, stud: 1990, ba: { year: 2004, label: "BS" },             ma: null },
  { name: "Ólafur Adolfsson",            party: "Sjálfstæðisflokkur", born: 1967, stud: 1987, ba: null,                                     ma: { year: 1993, label: "Cand.pharm", embaetti: true } },
  { name: "Rósa Guðbjartsdóttir",        party: "Sjálfstæðisflokkur", born: 1965, stud: null, ba: null,                                     ma: null, noData: true },
  { name: "Vilhjálmur Árnason",          party: "Sjálfstæðisflokkur", born: 1983, stud: 2004, ba: { year: 2013, label: "BA" },             ma: { year: 2015, label: "ML" } },

  // Framsóknarflokkur
  { name: "Halla Hrund Logadóttir",      party: "Framsóknarflokkur",  born: 1981, stud: 2001, ba: { year: 2005, label: "BA" },             ma: { year: 2011, label: "MALD", extra: "MPA 2017" } },
  { name: "Ingibjörg Isaksen",           party: "Framsóknarflokkur",  born: 1977, stud: 1997, ba: { year: 2003, label: "BS" },             ma: null },
  { name: "Sigurður Ingi Jóhannsson",    party: "Framsóknarflokkur",  born: 1962, stud: 1982, ba: null,                                     ma: { year: 1989, label: "Dýralækningar", embaetti: true } },
  { name: "Stefán Vagn Stefánsson",      party: "Framsóknarflokkur",  born: 1972, stud: 1995, ba: { year: 2000, label: "Lögregluskóli" }, ma: null },
  { name: "Þórarinn Ingi Pétursson",     party: "Framsóknarflokkur",  born: 1972, stud: null, ba: { year: 1994, label: "Búfræði" },        ma: null },
];

// Viðmið
const EXPECTED = { stud: 20, ba: 23, ma: 25 };

// Flokkalitir
const PARTY = {
  "Miðflokkurinn":      { short: "MIÐ", color: "#7B4B94", bg: "#EEE6F2" },
  "Sjálfstæðisflokkur": { short: "SJÁ", color: "#0F4FA8", bg: "#E2EAF5" },
  "Framsóknarflokkur":  { short: "FRA", color: "#2D7A3F", bg: "#E3EFE5" },
};

function ageAt(mp, year) {
  if (!year || !mp.born) return null;
  return year - mp.born;
}

function computeMP(mp) {
  const studAge = ageAt(mp, mp.stud);
  const baAge   = ageAt(mp, mp.ba && mp.ba.year);
  const maAge   = ageAt(mp, mp.ma && mp.ma.year);
  const studDelay = studAge != null ? studAge - EXPECTED.stud : null;
  const baDelay   = baAge   != null ? baAge   - EXPECTED.ba   : null;
  const maDelay   = maAge   != null ? maAge   - EXPECTED.ma   : null;
  // Total / max delay for sorting
  const delays = [studDelay, baDelay, maDelay].filter(d => d != null && d > 0);
  const maxDelay = delays.length ? Math.max(...delays) : 0;
  const sumDelay = delays.reduce((a, b) => a + b, 0);
  // Top milestone reached
  let top = "none";
  if (mp.ma) top = "ma";
  else if (mp.ba) top = "ba";
  else if (mp.stud) top = "stud";
  return { ...mp, studAge, baAge, maAge, studDelay, baDelay, maDelay, maxDelay, sumDelay, top };
}

const MPS_COMPUTED = MPS.map(computeMP);

window.MPS = MPS_COMPUTED;
window.PARTY = PARTY;
window.EXPECTED = EXPECTED;
