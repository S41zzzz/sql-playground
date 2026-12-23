/**
 * Fictional sample database for Quarry.
 * Names, places, measurements, and grants are invented for practice.
 * Nothing here describes a real organisation or a real survey.
 */

export const DATABASE_TITLE = 'Redcedar Field Network'

type Station = {
  id: number
  name: string
  region: 'coast' | 'upland' | 'wetland' | 'island'
  elevationM: number
  openedYear: number
  hasLab: 0 | 1
}

type Researcher = {
  id: number
  name: string
  role: 'lead' | 'technician' | 'fellow' | 'volunteer'
  stationId: number
  hiredOn: string
  active: 0 | 1
}

type Species = {
  id: number
  commonName: string
  scientificName: string
  taxon: 'bird' | 'mammal' | 'plant' | 'amphibian' | 'insect'
  status: string | null
}

const stations: Station[] = [
  { id: 1, name: 'Redcedar Cove', region: 'coast', elevationM: 12, openedYear: 1998, hasLab: 1 },
  { id: 2, name: 'Gull Point', region: 'coast', elevationM: 8, openedYear: 2004, hasLab: 0 },
  { id: 3, name: 'Bracken Ridge', region: 'upland', elevationM: 640, openedYear: 1991, hasLab: 1 },
  { id: 4, name: 'Moss Stair', region: 'upland', elevationM: 410, openedYear: 2011, hasLab: 0 },
  { id: 5, name: 'Lantern Fen', region: 'wetland', elevationM: 6, openedYear: 2001, hasLab: 1 },
  { id: 6, name: 'Heron Basin', region: 'wetland', elevationM: 4, openedYear: 2016, hasLab: 0 },
  { id: 7, name: 'Skellig Watch', region: 'island', elevationM: 55, openedYear: 1987, hasLab: 1 },
  { id: 8, name: 'Puffin Stair', region: 'island', elevationM: 38, openedYear: 2009, hasLab: 0 },
  { id: 9, name: 'Alder Hollow', region: 'upland', elevationM: 280, openedYear: 1995, hasLab: 1 },
  { id: 10, name: 'Tidepool Gate', region: 'coast', elevationM: 3, openedYear: 2019, hasLab: 0 },
]

const researchers: Researcher[] = [
  { id: 1, name: 'Aoife Brennan', role: 'lead', stationId: 1, hiredOn: '2014-03-12', active: 1 },
  { id: 2, name: 'Mateo Ruiz', role: 'technician', stationId: 1, hiredOn: '2018-06-01', active: 1 },
  { id: 3, name: 'Priya Shah', role: 'fellow', stationId: 1, hiredOn: '2022-09-15', active: 1 },
  { id: 4, name: 'Jonas Keller', role: 'lead', stationId: 3, hiredOn: '2009-01-20', active: 1 },
  { id: 5, name: 'Niamh Okafor', role: 'technician', stationId: 3, hiredOn: '2016-11-03', active: 1 },
  { id: 6, name: 'Leo Hart', role: 'volunteer', stationId: 3, hiredOn: '2024-04-08', active: 1 },
  { id: 7, name: 'Sofia Alvarez', role: 'lead', stationId: 5, hiredOn: '2012-05-19', active: 1 },
  { id: 8, name: 'Ben Okonkwo', role: 'fellow', stationId: 5, hiredOn: '2021-02-01', active: 0 },
  { id: 9, name: 'Hana Suzuki', role: 'lead', stationId: 7, hiredOn: '2006-08-22', active: 1 },
  { id: 10, name: 'Callum Byrne', role: 'technician', stationId: 7, hiredOn: '2015-07-14', active: 1 },
  { id: 11, name: 'Mira Solberg', role: 'fellow', stationId: 7, hiredOn: '2023-01-09', active: 1 },
  { id: 12, name: 'Owen Fraser', role: 'lead', stationId: 9, hiredOn: '2010-10-30', active: 1 },
  { id: 13, name: 'Elena Voss', role: 'technician', stationId: 9, hiredOn: '2019-03-18', active: 1 },
  { id: 14, name: 'Tariq Mensah', role: 'volunteer', stationId: 2, hiredOn: '2023-05-02', active: 1 },
  { id: 15, name: 'Ruth Kimani', role: 'technician', stationId: 4, hiredOn: '2017-09-11', active: 1 },
  { id: 16, name: 'Felix Moreau', role: 'fellow', stationId: 6, hiredOn: '2020-06-25', active: 1 },
  { id: 17, name: 'Isla Chen', role: 'lead', stationId: 8, hiredOn: '2013-12-04', active: 1 },
  { id: 18, name: 'Noah Petersen', role: 'volunteer', stationId: 8, hiredOn: '2024-02-17', active: 0 },
  { id: 19, name: 'Amara Diallo', role: 'technician', stationId: 10, hiredOn: '2021-08-06', active: 1 },
  { id: 20, name: 'Sean Gallagher', role: 'fellow', stationId: 2, hiredOn: '2022-11-28', active: 1 },
  { id: 21, name: 'Lina Petrova', role: 'volunteer', stationId: 5, hiredOn: '2025-03-01', active: 1 },
  { id: 22, name: 'Diego Santos', role: 'technician', stationId: 6, hiredOn: '2018-04-16', active: 0 },
  { id: 23, name: 'Freya Lind', role: 'fellow', stationId: 4, hiredOn: '2023-07-10', active: 1 },
  { id: 24, name: 'Yusuf Rahman', role: 'volunteer', stationId: 10, hiredOn: '2024-09-23', active: 1 },
]

const species: Species[] = [
  { id: 1, commonName: 'Red kite', scientificName: 'Milvus milvus', taxon: 'bird', status: 'near threatened' },
  { id: 2, commonName: 'Harbour seal', scientificName: 'Phoca vitulina', taxon: 'mammal', status: 'least concern' },
  { id: 3, commonName: 'Bog asphodel', scientificName: 'Narthecium ossifragum', taxon: 'plant', status: null },
  { id: 4, commonName: 'Common frog', scientificName: 'Rana temporaria', taxon: 'amphibian', status: 'least concern' },
  { id: 5, commonName: 'Marsh fritillary', scientificName: 'Euphydryas aurinia', taxon: 'insect', status: 'vulnerable' },
  { id: 6, commonName: 'Atlantic puffin', scientificName: 'Fratercula arctica', taxon: 'bird', status: 'vulnerable' },
  { id: 7, commonName: 'Pine marten', scientificName: 'Martes martes', taxon: 'mammal', status: 'least concern' },
  { id: 8, commonName: 'Irish hare', scientificName: 'Lepus timidus hibernicus', taxon: 'mammal', status: 'least concern' },
  { id: 9, commonName: 'Otter', scientificName: 'Lutra lutra', taxon: 'mammal', status: 'near threatened' },
  { id: 10, commonName: 'Curlew', scientificName: 'Numenius arquata', taxon: 'bird', status: 'vulnerable' },
  { id: 11, commonName: 'Sundew', scientificName: 'Drosera rotundifolia', taxon: 'plant', status: null },
  { id: 12, commonName: 'Smooth newt', scientificName: 'Lissotriton vulgaris', taxon: 'amphibian', status: 'least concern' },
  { id: 13, commonName: 'Emperor dragonfly', scientificName: 'Anax imperator', taxon: 'insect', status: 'least concern' },
  { id: 14, commonName: 'Chough', scientificName: 'Pyrrhocorax pyrrhocorax', taxon: 'bird', status: 'near threatened' },
  { id: 15, commonName: 'Grey seal', scientificName: 'Halichoerus grypus', taxon: 'mammal', status: 'least concern' },
  { id: 16, commonName: 'Sea campion', scientificName: 'Silene uniflora', taxon: 'plant', status: null },
  { id: 17, commonName: 'Natterjack toad', scientificName: 'Epidalea calamita', taxon: 'amphibian', status: 'vulnerable' },
  { id: 18, commonName: 'Dark green fritillary', scientificName: 'Speyeria aglaja', taxon: 'insect', status: null },
  { id: 19, commonName: 'Hen harrier', scientificName: 'Circus cyaneus', taxon: 'bird', status: 'vulnerable' },
  { id: 20, commonName: 'Red squirrel', scientificName: 'Sciurus vulgaris', taxon: 'mammal', status: 'least concern' },
  { id: 21, commonName: 'Bogbean', scientificName: 'Menyanthes trifoliata', taxon: 'plant', status: null },
  { id: 22, commonName: 'Palmate newt', scientificName: 'Lissotriton helveticus', taxon: 'amphibian', status: 'least concern' },
  { id: 23, commonName: 'Six-spot burnet', scientificName: 'Zygaena filipendulae', taxon: 'insect', status: 'least concern' },
  { id: 24, commonName: 'Storm petrel', scientificName: 'Hydrobates pelagicus', taxon: 'bird', status: null },
  { id: 25, commonName: 'Lesser horseshoe bat', scientificName: 'Rhinolophus hipposideros', taxon: 'mammal', status: 'near threatened' },
]

const habitats: Record<Station['region'], string[]> = {
  coast: ['shore', 'dune', 'cliff'],
  upland: ['heath', 'woodland', 'ridge'],
  wetland: ['fen', 'reedbed', 'open water'],
  island: ['cliff', 'shore', 'grassland'],
}

const speciesByRegion: Record<Station['region'], number[]> = {
  coast: [2, 9, 14, 15, 16, 17],
  upland: [1, 7, 8, 18, 19, 20, 23],
  wetland: [3, 4, 5, 10, 11, 12, 13, 21, 22],
  island: [6, 9, 14, 15, 16, 17],
}

const equipment: Array<[number, number, string, string, string, string]> = [
  [1, 1, 'Cove weather mast', 'sensor', '2016-04-02', 'in service'],
  [2, 1, 'Shore telescope', 'optics', '2012-08-19', 'in service'],
  [3, 1, 'Lab freezer', 'lab', '2019-01-11', 'repair'],
  [4, 2, 'Point rain gauge', 'sensor', '2015-03-30', 'in service'],
  [5, 2, 'Inflatable tender', 'vehicle', '2018-06-14', 'retired'],
  [6, 3, 'Ridge anemometer', 'sensor', '2011-10-05', 'in service'],
  [7, 3, 'Upland binoculars', 'optics', '2008-05-22', 'in service'],
  [8, 3, 'Sample microscope', 'lab', '2014-09-09', 'in service'],
  [9, 4, 'Stair trail camera', 'sensor', '2020-02-18', 'repair'],
  [10, 5, 'Fen boardwalk counter', 'sensor', '2013-07-01', 'in service'],
  [11, 5, 'Water chemistry kit', 'lab', '2017-11-27', 'in service'],
  [12, 6, 'Basin dip net set', 'optics', '2019-04-12', 'in service'],
  [13, 6, 'Portable fridge', 'lab', '2021-08-03', 'retired'],
  [14, 7, 'Watch cliff camera', 'sensor', '2010-06-16', 'in service'],
  [15, 7, 'Island pickup', 'vehicle', '2016-02-25', 'repair'],
  [16, 7, 'Seabird ringing kit', 'lab', '2009-03-08', 'in service'],
  [17, 8, 'Stair spotting scope', 'optics', '2014-05-29', 'in service'],
  [18, 8, 'Handheld GPS', 'sensor', '2018-09-17', 'in service'],
  [19, 9, 'Hollow moth trap', 'sensor', '2012-07-21', 'in service'],
  [20, 9, 'Drying oven', 'lab', '2015-12-02', 'retired'],
  [21, 10, 'Gate tide logger', 'sensor', '2020-10-10', 'in service'],
  [22, 10, 'Rockpool viewer', 'optics', '2022-04-06', 'in service'],
  [23, 2, 'Coastal quad bike', 'vehicle', '2017-01-15', 'repair'],
  [24, 4, 'Moss weather mast', 'sensor', '2019-06-28', 'in service'],
]

const grants: Array<[number, number, string, number, number, 0 | 1]> = [
  [1, 1, 'Cove seal watch', 42000, 2022, 1],
  [2, 1, 'Shoreline sensor renewal', 18500, 2024, 0],
  [3, 3, 'Ridge raptor survey', 36000, 2021, 1],
  [4, 3, 'Heath restoration plots', 51000, 2023, 0],
  [5, 5, 'Fen hydrology year', 27500, 2022, 1],
  [6, 5, 'Wetland moth nights', 9800, 2024, 0],
  [7, 7, 'Island seabird census', 64000, 2020, 1],
  [8, 7, 'Cliff camera upgrade', 22000, 2024, 0],
  [9, 9, 'Hollow woodland mammals', 31000, 2023, 0],
  [10, 2, 'Point visitor counts', 7400, 2023, 1],
  [11, 8, 'Puffin burrow mapping', 19800, 2022, 1],
  [12, 4, 'Stair weather continuity', 12600, 2024, 0],
  [13, 6, 'Basin amphibian watch', 15300, 2021, 1],
]

function quote(value: string): string {
  return `'${value.replaceAll("'", "''")}'`
}

function sqlValue(value: string | number | null): string {
  if (value === null) return 'NULL'
  if (typeof value === 'number') return String(value)
  return quote(value)
}

function insert(table: string, rows: Array<Array<string | number | null>>): string {
  const values = rows.map((row) => `(${row.map(sqlValue).join(', ')})`).join(',\n  ')
  return `INSERT INTO ${table} VALUES\n  ${values};`
}

function researchersAt(stationId: number): Researcher[] {
  return researchers.filter((person) => person.stationId === stationId)
}

function buildSurveysAndObservations(): {
  surveys: Array<Array<string | number | null>>
  observations: Array<Array<string | number | null>>
} {
  const surveys: Array<Array<string | number | null>> = []
  const observations: Array<Array<string | number | null>> = []
  let surveyId = 1
  let observationId = 1

  for (const station of stations) {
    const crew = researchersAt(station.id)
    const pool = speciesByRegion[station.region]
    const habitatChoices = habitats[station.region]

    const surveyCount = 4 + ((station.id * 3) % 5)
    for (let index = 0; index < surveyCount; index += 1) {
      const automated = index === surveyCount - 1 && station.id % 3 === 0
      const lead = crew.find((person) => person.role === 'lead') ?? crew[0]
      const researcher = automated
        ? null
        : index % 3 === 0
          ? lead
          : crew[index % crew.length]
      const year = index < 3 ? 2023 : 2024
      const month = String(3 + ((station.id + index) % 8)).padStart(2, '0')
      const day = String(1 + ((station.id * 3 + index * 5) % 27)).padStart(2, '0')
      const habitat = habitatChoices[index % habitatChoices.length] ?? 'shore'
      const duration = 30 + ((station.id * 11 + index * 7) % 90)

      surveys.push([
        surveyId,
        station.id,
        researcher ? researcher.id : null,
        `${year}-${month}-${day}`,
        habitat,
        duration,
      ])

      const sightings = 3 + ((station.id + index) % 3)
      for (let sighting = 0; sighting < sightings; sighting += 1) {
        const speciesId = pool[(station.id + index + sighting * 2) % pool.length]
        if (speciesId === undefined) continue
        const individuals = 1 + ((surveyId * 7 + speciesId * 3 + sighting) % 18)
        const notes =
          (surveyId + sighting) % 5 === 0 ? 'Recorded at dusk' : null
        observations.push([observationId, surveyId, speciesId, individuals, notes])
        observationId += 1
      }

      surveyId += 1
    }
  }

  return { surveys, observations }
}

function buildWeather(): Array<Array<string | number | null>> {
  const rows: Array<Array<string | number | null>> = []
  let readingId = 1

  for (const station of stations) {
    for (let day = 0; day < 14; day += 1) {
      const date = new Date(Date.UTC(2024, 5, 1 + day))
      const observedOn = date.toISOString().slice(0, 10)
      const missingTemp = (station.id + day) % 11 === 0
      const base = station.region === 'upland' ? 11 : station.region === 'island' ? 13 : 15
      const temp = missingTemp ? null : Number((base + Math.sin(day / 2 + station.id) * 3).toFixed(1))
      const rainfall = Number((((station.id * 3 + day * 5) % 17) * 0.4).toFixed(1))
      const wind = Number((8 + ((station.id + day * 2) % 30) + (station.region === 'island' ? 6 : 0)).toFixed(1))
      rows.push([readingId, station.id, observedOn, temp, rainfall, wind])
      readingId += 1
    }
  }

  return rows
}

export function buildSeedSql(): string {
  const { surveys, observations } = buildSurveysAndObservations()

  return `
PRAGMA foreign_keys = ON;

CREATE TABLE stations (
  station_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  elevation_m INTEGER NOT NULL,
  opened_year INTEGER NOT NULL,
  has_lab INTEGER NOT NULL
);

CREATE TABLE researchers (
  researcher_id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL,
  station_id INTEGER NOT NULL REFERENCES stations(station_id),
  hired_on TEXT NOT NULL,
  active INTEGER NOT NULL
);

CREATE TABLE species (
  species_id INTEGER PRIMARY KEY,
  common_name TEXT NOT NULL,
  scientific_name TEXT NOT NULL,
  taxon TEXT NOT NULL,
  conservation_status TEXT
);

CREATE TABLE surveys (
  survey_id INTEGER PRIMARY KEY,
  station_id INTEGER NOT NULL REFERENCES stations(station_id),
  researcher_id INTEGER REFERENCES researchers(researcher_id),
  surveyed_on TEXT NOT NULL,
  habitat TEXT NOT NULL,
  duration_min INTEGER NOT NULL
);

CREATE TABLE observations (
  observation_id INTEGER PRIMARY KEY,
  survey_id INTEGER NOT NULL REFERENCES surveys(survey_id),
  species_id INTEGER NOT NULL REFERENCES species(species_id),
  individuals INTEGER NOT NULL,
  notes TEXT
);

CREATE TABLE equipment (
  equipment_id INTEGER PRIMARY KEY,
  station_id INTEGER NOT NULL REFERENCES stations(station_id),
  label TEXT NOT NULL,
  category TEXT NOT NULL,
  acquired_on TEXT NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE weather_daily (
  reading_id INTEGER PRIMARY KEY,
  station_id INTEGER NOT NULL REFERENCES stations(station_id),
  observed_on TEXT NOT NULL,
  temp_c REAL,
  rainfall_mm REAL NOT NULL,
  wind_kph REAL
);

CREATE TABLE grants (
  grant_id INTEGER PRIMARY KEY,
  station_id INTEGER NOT NULL REFERENCES stations(station_id),
  title TEXT NOT NULL,
  amount_eur INTEGER NOT NULL,
  award_year INTEGER NOT NULL,
  closed INTEGER NOT NULL
);

${insert(
  'stations',
  stations.map((station) => [
    station.id,
    station.name,
    station.region,
    station.elevationM,
    station.openedYear,
    station.hasLab,
  ]),
)}

${insert(
  'researchers',
  researchers.map((person) => [
    person.id,
    person.name,
    person.role,
    person.stationId,
    person.hiredOn,
    person.active,
  ]),
)}

${insert(
  'species',
  species.map((item) => [item.id, item.commonName, item.scientificName, item.taxon, item.status]),
)}

${insert('surveys', surveys)}

${insert('observations', observations)}

${insert('equipment', equipment)}

${insert('weather_daily', buildWeather())}

${insert('grants', grants)}
`.trim()
}

export const SEED_SQL = buildSeedSql()
