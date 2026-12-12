export type EpitesKora = 'regi' | 'kozepes' | 'uj';
export type Futes = 'regi-gaz' | 'kondenzacios' | 'fa' | 'villany';

export interface Haz {
    epites: EpitesKora;
    falSzigetelt: boolean;
    tetoSzigetelt: boolean;
    ujAblak: boolean;
    futes: Futes;
}

export interface Tervek {
    fal: boolean;
    teto: boolean;
    ablak: boolean;
    padlo: boolean;
    hoszivattyu: boolean;
}

export type Eredmeny = 'otven' | 'harminc' | 'keves';
export type Terv = keyof Tervek;

export const TERV_FELIRATOK: Record<Terv, string> = {
    fal: 'Homlokzat szigetelése',
    teto: 'Padlás vagy tető szigetelése',
    ablak: 'Nyílászárócsere',
    padlo: 'Padló vagy pincefödém szigetelése',
    hoszivattyu: 'Levegő–víz hőszivattyú'
};

export const EREDMENY_CIMEK: Record<Eredmeny, string> = {
    otven: 'Valószínűleg az 50% is meglesz',
    harminc: 'Valószínűleg a 30% meglesz',
    keves: 'Valószínűleg még a 30% sem lesz meg'
};

const U_ERTEKEK: Record<EpitesKora, { fal: number; teto: number; ablak: number; padlo: number }> = {
    regi: { fal: 1.4, teto: 1.1, ablak: 2.8, padlo: 0.9 },
    kozepes: { fal: 0.8, teto: 0.55, ablak: 2.5, padlo: 0.6 },
    uj: { fal: 0.45, teto: 0.3, ablak: 1.8, padlo: 0.35 }
};

const MEGLEVO_U = { fal: 0.4, teto: 0.25, ablak: 1.3 };
const TERVEZETT_U = { fal: 0.22, teto: 0.16, ablak: 1.0, padlo: 0.26 };
const FELULET = { fal: 0.95, teto: 1, ablak: 0.18, padlo: 0.6 };

const RENDSZEREK: Record<Futes, { hatasfok: number; primer: number }> = {
    'regi-gaz': { hatasfok: 0.75, primer: 1.1 },
    kondenzacios: { hatasfok: 0.9, primer: 1.1 },
    fa: { hatasfok: 0.65, primer: 0.6 },
    villany: { hatasfok: 0.95, primer: 2.3 }
};

const VILLAMOS_PRIMER = 2.3;
const HMV_IGENY = 30;
export const KUSZOB_OTVEN = 0.55;
export const KUSZOB_HARMINC = 0.35;

function primerEnergia(haz: Haz, tervek: Tervek): number {
    const alap = U_ERTEKEK[haz.epites];

    const maiFal = haz.falSzigetelt ? Math.min(alap.fal, MEGLEVO_U.fal) : alap.fal;
    const maiTeto = haz.tetoSzigetelt ? Math.min(alap.teto, MEGLEVO_U.teto) : alap.teto;
    const maiAblak = haz.ujAblak ? Math.min(alap.ablak, MEGLEVO_U.ablak) : alap.ablak;

    const fal = tervek.fal ? Math.min(maiFal, TERVEZETT_U.fal) : maiFal;
    const teto = tervek.teto ? Math.min(maiTeto, TERVEZETT_U.teto) : maiTeto;
    const ablak = tervek.ablak ? Math.min(maiAblak, TERVEZETT_U.ablak) : maiAblak;
    const padlo = tervek.padlo ? Math.min(alap.padlo, TERVEZETT_U.padlo) : alap.padlo;

    const legcsere = haz.ujAblak || tervek.ablak ? 0.5 : 0.65;
    const veszteseg = fal * FELULET.fal + teto * FELULET.teto + ablak * FELULET.ablak + padlo * FELULET.padlo + legcsere * 2.7 * 0.34;
    const hoigeny = Math.max(veszteseg * 72 - 35, 15) + HMV_IGENY;

    if (tervek.hoszivattyu) {
        const scop = veszteseg > 1.6 ? 2.8 : 3.3;
        return (hoigeny * VILLAMOS_PRIMER) / scop;
    }
    const rendszer = RENDSZEREK[haz.futes];
    return (hoigeny * rendszer.primer) / rendszer.hatasfok;
}

export function megtakaritas(haz: Haz, tervek: Tervek): number {
    const elotte = primerEnergia(haz, { fal: false, teto: false, ablak: false, padlo: false, hoszivattyu: false });
    return 1 - primerEnergia(haz, tervek) / elotte;
}

export function becsles(haz: Haz, tervek: Tervek): Eredmeny {
    const arany = megtakaritas(haz, tervek);
    if (arany >= KUSZOB_OTVEN) return 'otven';
    if (arany >= KUSZOB_HARMINC) return 'harminc';
    return 'keves';
}

export function javaslat(haz: Haz, tervek: Tervek): { terv: Terv; eredmeny: Eredmeny } | null {
    const mai = becsles(haz, tervek);
    const jeloltek = (Object.keys(TERV_FELIRATOK) as Terv[])
        .filter((terv) => !tervek[terv])
        .map((terv) => {
            const bovitett = { ...tervek, [terv]: true };
            return { terv, eredmeny: becsles(haz, bovitett), arany: megtakaritas(haz, bovitett) };
        })
        .filter((jelolt) => jelolt.eredmeny !== mai && jelolt.arany > megtakaritas(haz, tervek))
        .sort((a, b) => b.arany - a.arany);
    return jeloltek.length ? { terv: jeloltek[0].terv, eredmeny: jeloltek[0].eredmeny } : null;
}
