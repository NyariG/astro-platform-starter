import { describe, expect, it } from 'vitest';
import { fennalloToke, haviTorleszto, hitelSzamitas, legnagyobbHitel, type HitelBemenet } from './hitel';

const alap: HitelBemenet = { hitel: 10_000_000, futamidoEv: 15, tamogatasArany: 0.3, jovairasHonap: 12, levonas: 'torleszto' };

function lepesenkent(toke: number, torleszto: number, honapok: number): number {
    let maradek = toke;
    for (let honap = 0; honap < honapok; honap++) maradek = maradek * 1.0025 - torleszto;
    return maradek;
}

describe('Wekerle hitelszámítás', () => {
    it('10 millió Ft, 15 év, 3%: havi 69 058 Ft', () => {
        expect(Math.round(haviTorleszto(10_000_000, 180))).toBe(69058);
    });

    it('a futamidő végén elfogy a tőke, és a képlet egyezik a havi levezetéssel', () => {
        const torleszto = haviTorleszto(10_000_000, 180);
        expect(fennalloToke(10_000_000, torleszto, 180)).toBeCloseTo(0, 2);
        expect(fennalloToke(10_000_000, torleszto, 12)).toBeCloseTo(lepesenkent(10_000_000, torleszto, 12), 2);
    });

    it('a támogatás a felvett hitel 30, illetve 50%-a', () => {
        expect(hitelSzamitas(alap).tamogatas).toBe(3_000_000);
        expect(hitelSzamitas({ ...alap, hitel: 15_000_000, tamogatasArany: 0.5 }).tamogatas).toBe(7_500_000);
    });

    it('kisebb törlesztővel a futamidő vége nem változik', () => {
        const eredmeny = hitelSzamitas(alap);
        expect(eredmeny.hatralevoHonap).toBe(168);
        expect(eredmeny.ujTorleszto).toBeLessThan(eredmeny.torleszto);
        expect(lepesenkent(eredmeny.tokeUtana, eredmeny.ujTorleszto, 168)).toBeCloseTo(0, 2);
    });

    it('rövidebb futamidővel a törlesztő változatlan, és az utolsó hónapban fogy el a tőke', () => {
        const eredmeny = hitelSzamitas({ ...alap, levonas: 'futamido' });
        expect(eredmeny.ujTorleszto).toBe(eredmeny.torleszto);
        expect(eredmeny.hatralevoHonap).toBeLessThan(168);
        expect(lepesenkent(eredmeny.tokeUtana, eredmeny.torleszto, eredmeny.hatralevoHonap)).toBeLessThanOrEqual(0.01);
        expect(lepesenkent(eredmeny.tokeUtana, eredmeny.torleszto, eredmeny.hatralevoHonap - 1)).toBeGreaterThan(0);
    });

    it('támogatás nélkül a törlesztő és a futamidő marad', () => {
        const eredmeny = hitelSzamitas({ ...alap, tamogatasArany: 0, levonas: 'futamido' });
        expect(eredmeny.tamogatas).toBe(0);
        expect(eredmeny.ujTorleszto).toBeCloseTo(eredmeny.torleszto, 4);
        expect(eredmeny.hatralevoHonap).toBe(168);
    });

    it('a támogatás nem lehet több a fennálló tőkénél', () => {
        const eredmeny = hitelSzamitas({ ...alap, futamidoEv: 3, tamogatasArany: 0.5, jovairasHonap: 24 });
        expect(eredmeny.tokeUtana).toBe(0);
        expect(eredmeny.ujTorleszto).toBe(0);
        expect(eredmeny.hatralevoHonap).toBe(0);
        expect(hitelSzamitas({ ...alap, futamidoEv: 3, tamogatasArany: 0.5, jovairasHonap: 24, levonas: 'futamido' }).hatralevoHonap).toBe(0);
    });

    it('a hitel felső határa: 15 millió Ft és a legkisebb önerő', () => {
        expect(legnagyobbHitel(4_000_000)).toBe(3_800_000);
        expect(legnagyobbHitel(11_000_000)).toBe(10_500_000);
        expect(legnagyobbHitel(30_000_000)).toBe(15_000_000);
    });
});
