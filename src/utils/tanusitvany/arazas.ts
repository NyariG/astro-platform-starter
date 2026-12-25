import telepulesek from '../../data/telepulesek-abda.json';

export const EPULET_TIPUSOK = {
    lakas: { nev: 'Társasházi lakás', ar: 30000 },
    sorhaz: { nev: 'Sorház', ar: 35000 },
    'haz-egyszintes': { nev: 'Családi ház, egyszintes', ar: 35000 },
    'haz-tobbszintes': { nev: 'Családi ház, többszintes', ar: 42000 }
} as const;

export type EpuletTipus = keyof typeof EPULET_TIPUSOK;

export const EPULET_TIPUS_KODOK = Object.keys(EPULET_TIPUSOK) as [EpuletTipus, ...EpuletTipus[]];

export const CELOK = {
    sima: { nev: 'Sima tanúsítvány', leiras: 'Adásvételhez, bérbeadáshoz, használatbavételhez vagy saját célra' },
    wekerle: { nev: 'Wekerle+ pályázat', leiras: 'Kiinduló és záró tanúsítvány a szükséges számításokkal, családi házra és sorházra' }
} as const;

export type Cel = keyof typeof CELOK;

export const CEL_KODOK = Object.keys(CELOK) as [Cel, ...Cel[]];

export const WEKERLE_MAX_KM = 50;

export const WEKERLE_CSOMAG = {
    kezdo: {
        nev: 'Kezdő csomag',
        ar: 135000,
        tartalom: ['helyszíni felmérés', 'kiinduló energetikai tanúsítvány', 'a tervezett felújítás energetikai számítása, 2 változattal', 'írásos vélemény: meglesz-e a 30% megtakarítás', 'energetikai nyilatkozat a pályázathoz']
    },
    zaro: {
        nev: 'Végtanúsítás',
        ar: 45000,
        tartalom: ['helyszíni ellenőrzés a felújítás után', 'záró energetikai tanúsítvány számítással', 'záró energetikai nyilatkozat']
    }
} as const;

export function tipusValaszthato(cel: Cel, tipus: EpuletTipus): boolean {
    return cel === 'sima' || tipus !== 'lakas';
}

export const KISZALLAS = {
    kiindulas: 'Abda',
    ingyenesKm: 15,
    savKm: 5,
    savDij: 2000
} as const;

export const NAGY_ALAPTERULET_M2 = 200;

export type Telepules = { nev: string; km: number };

const TELEPULESEK = telepulesek as Telepules[];

function normalizal(szoveg: string): string {
    return szoveg.trim().replace(/\s+/g, ' ').toLocaleLowerCase('hu');
}

const TELEPULES_INDEX = new Map(TELEPULESEK.map((t) => [normalizal(t.nev), t]));

export function telepulesKeres(nev: string): Telepules | null {
    return TELEPULES_INDEX.get(normalizal(nev)) ?? null;
}

export function kiszallasDij(km: number): number {
    if (km <= KISZALLAS.ingyenesKm) return 0;
    return Math.ceil((km - KISZALLAS.ingyenesKm) / KISZALLAS.savKm) * KISZALLAS.savDij;
}

export type Arajanlat = {
    cel: Cel;
    tipus: EpuletTipus;
    tipusNev: string;
    nagy: boolean;
    telepules: string;
    telepulesIsmert: boolean;
    km: number | null;
    alapdij: number | null;
    kezdo: number | null;
    zaro: number | null;
    kiszallas: number | null;
    vegosszeg: number | null;
};

export function arajanlat(tipus: EpuletTipus, telepulesNev: string, nagy: boolean, cel: Cel = 'sima'): Arajanlat {
    const telepules = telepulesKeres(telepulesNev);
    const wekerle = cel === 'wekerle';
    const wekerleEgyedi = nagy || (telepulesNev.trim() !== '' && (!telepules || telepules.km > WEKERLE_MAX_KM));
    const kezdo = wekerle && !wekerleEgyedi ? WEKERLE_CSOMAG.kezdo.ar : null;
    const zaro = wekerle && !wekerleEgyedi ? WEKERLE_CSOMAG.zaro.ar : null;
    const simaDij = nagy ? null : EPULET_TIPUSOK[tipus].ar;
    const alapdij = kezdo !== null && zaro !== null ? kezdo + zaro : wekerle ? null : simaDij;
    const tavolsagiDij = telepules ? kiszallasDij(telepules.km) : null;
    const wekerleKiszallas = telepules && telepules.km <= WEKERLE_MAX_KM ? 0 : null;
    const kiszallas = wekerle ? wekerleKiszallas : tavolsagiDij;
    return {
        cel,
        tipus,
        tipusNev: EPULET_TIPUSOK[tipus].nev,
        nagy,
        telepules: telepules?.nev ?? telepulesNev.trim(),
        telepulesIsmert: Boolean(telepules),
        km: telepules?.km ?? null,
        alapdij,
        kezdo,
        zaro,
        kiszallas,
        vegosszeg: alapdij !== null && kiszallas !== null ? alapdij + kiszallas : null
    };
}

export function forint(osszeg: number): string {
    return `${new Intl.NumberFormat('hu-HU').format(osszeg)} Ft`;
}
