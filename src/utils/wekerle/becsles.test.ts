import { describe, expect, it } from 'vitest';
import { becsles, javaslat, megtakaritas, type Haz, type Tervek } from './becsles';

const regiHaz: Haz = { epites: 'regi', falSzigetelt: false, tetoSzigetelt: false, ujAblak: false, futes: 'regi-gaz' };
const semmi: Tervek = { fal: false, teto: false, ablak: false, padlo: false, hoszivattyu: false };

describe('Wekerle gyors becslő', () => {
    it('terv nélkül nincs megtakarítás', () => {
        expect(megtakaritas(regiHaz, semmi)).toBeCloseTo(0);
    });

    it('egyedül a nyílászárócsere nem hozza a 30%-ot', () => {
        expect(becsles(regiHaz, { ...semmi, ablak: true })).toBe('keves');
    });

    it('régi háznál a fal és a tető együtt a 30%-ot hozza', () => {
        expect(becsles(regiHaz, { ...semmi, fal: true, teto: true })).toBe('harminc');
    });

    it('régi háznál a teljes csomag az 50%-ot is hozza', () => {
        expect(becsles(regiHaz, { fal: true, teto: true, ablak: true, padlo: true, hoszivattyu: true })).toBe('otven');
    });

    it('fatüzelésről hőszivattyúra váltás önmagában kevés', () => {
        expect(becsles({ ...regiHaz, futes: 'fa' }, { ...semmi, hoszivattyu: true })).toBe('keves');
    });

    it('már elvégzett szigetelés újbóli bejelölése kevesebbet hoz', () => {
        const szigetelt = { ...regiHaz, falSzigetelt: true };
        expect(megtakaritas(szigetelt, { ...semmi, fal: true })).toBeLessThan(megtakaritas(regiHaz, { ...semmi, fal: true }));
    });

    it('megmondja, melyik további tétel visz egy szinttel feljebb', () => {
        const eredmeny = javaslat(regiHaz, { ...semmi, fal: true });
        expect(eredmeny).not.toBeNull();
        expect(eredmeny!.eredmeny).not.toBe('keves');
    });

    it('50%-nál már nincs javaslat', () => {
        expect(javaslat(regiHaz, { fal: true, teto: true, ablak: true, padlo: false, hoszivattyu: true })).toBeNull();
    });
});
