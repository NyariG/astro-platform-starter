export type Levonas = 'torleszto' | 'futamido';

export const EVES_KAMAT = 0.03;
export const HITEL_MAX = 15_000_000;
export const FUTAMIDO_MAX_EV = 15;
export const ONERO_ARANY = 0.05;
export const ONERO_MAX = 500_000;

export interface HitelBemenet {
    hitel: number;
    futamidoEv: number;
    tamogatasArany: number;
    jovairasHonap: number;
    levonas: Levonas;
}

export interface HitelEredmeny {
    torleszto: number;
    tamogatas: number;
    tokeElotte: number;
    tokeUtana: number;
    hatralevoHonap: number;
    ujTorleszto: number;
}

const HAVI_KAMAT = EVES_KAMAT / 12;

export function legnagyobbHitel(beruhazas: number): number {
    return Math.min(HITEL_MAX, beruhazas - Math.min(beruhazas * ONERO_ARANY, ONERO_MAX));
}

export function haviTorleszto(toke: number, honapok: number): number {
    return (toke * HAVI_KAMAT) / (1 - (1 + HAVI_KAMAT) ** -honapok);
}

export function fennalloToke(toke: number, torleszto: number, elteltHonap: number): number {
    const szorzo = (1 + HAVI_KAMAT) ** elteltHonap;
    return toke * szorzo - (torleszto * (szorzo - 1)) / HAVI_KAMAT;
}

export function hatralevoFutamido(toke: number, torleszto: number): number {
    const honapok = -Math.log(1 - (toke * HAVI_KAMAT) / torleszto) / Math.log(1 + HAVI_KAMAT);
    return Math.max(0, Math.ceil(honapok - 1e-6));
}

export function hitelSzamitas({ hitel, futamidoEv, tamogatasArany, jovairasHonap, levonas }: HitelBemenet): HitelEredmeny {
    const honapok = futamidoEv * 12;
    const torleszto = haviTorleszto(hitel, honapok);
    const tokeElotte = fennalloToke(hitel, torleszto, jovairasHonap);
    const tamogatas = Math.min(hitel * tamogatasArany, tokeElotte);
    const tokeUtana = tokeElotte - tamogatas;
    const maradek = honapok - jovairasHonap;
    const rovidit = levonas === 'futamido' && tamogatas > 0;

    if (tokeUtana <= 0) return { torleszto, tamogatas, tokeElotte, tokeUtana: 0, hatralevoHonap: 0, ujTorleszto: 0 };

    return {
        torleszto,
        tamogatas,
        tokeElotte,
        tokeUtana,
        hatralevoHonap: rovidit ? hatralevoFutamido(tokeUtana, torleszto) : maradek,
        ujTorleszto: rovidit ? torleszto : haviTorleszto(tokeUtana, maradek)
    };
}
