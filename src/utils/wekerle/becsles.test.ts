import { describe, expect, it } from 'vitest';
import { becsles, javaslat, maiBesorolas, megtakaritas, tamogatasArany, type Haz, type Tervek } from './becsles';

const regiHaz: Haz = { epites: 'regi', falSzigetelt: false, tetoSzigetelt: false, ujAblak: false, futes: 'regi-gaz' };
const semmi: Tervek = { fal: false, teto: false, ablak: false, padlo: false, hoszivattyu: false };

describe('Wekerle gyors becslő', () => {
    it('terv nélkül nincs megtakarítás', () => {
        expect(megtakaritas(regiHaz, semmi)).toBeCloseTo(0);
    });

    it('egyedül a nyílászárócsere nem hozza a 30%-ot', () => {
        expect(becsles(regiHaz, { ...semmi, ablak: true })).toBe('nem');
    });

    it('régi háznál a fal és a tető együtt a 30%-ot hozza', () => {
        expect(becsles(regiHaz, { ...semmi, fal: true, teto: true })).toBe('igen');
    });

    it('régi háznál a teljes csomag is hozza a 30%-ot', () => {
        expect(becsles(regiHaz, { fal: true, teto: true, ablak: true, padlo: true, hoszivattyu: true })).toBe('igen');
    });

    it('fatüzelésről hőszivattyúra váltás önmagában kevés', () => {
        expect(becsles({ ...regiHaz, futes: 'fa' }, { ...semmi, hoszivattyu: true })).toBe('nem');
    });

    it('már elvégzett szigetelés újbóli bejelölése kevesebbet hoz', () => {
        const szigetelt = { ...regiHaz, falSzigetelt: true };
        expect(megtakaritas(szigetelt, { ...semmi, fal: true })).toBeLessThan(megtakaritas(regiHaz, { ...semmi, fal: true }));
    });

    it('megmondja, melyik további tétellel lesz meg a 30%', () => {
        const tipp = javaslat(regiHaz, { ...semmi, fal: true });
        expect(tipp).not.toBeNull();
        expect(becsles(regiHaz, { ...semmi, fal: true, [tipp!]: true })).toBe('igen');
    });

    it('ha megvan a 30%, nincs javaslat', () => {
        expect(javaslat(regiHaz, { ...semmi, fal: true, teto: true })).toBeNull();
    });

    it('a mai besorolás a ház állapotát követi', () => {
        expect(maiBesorolas(regiHaz)).toEqual({ besorolas: 'hi', hatareset: false });
        expect(maiBesorolas({ ...regiHaz, epites: 'kozepes', futes: 'kondenzacios' })).toEqual({ besorolas: 'dg', hatareset: false });
        expect(maiBesorolas({ epites: 'uj', falSzigetelt: true, tetoSzigetelt: true, ujAblak: true, futes: 'fa' }).besorolas).toBe('ac');
    });

    it('a határhoz közeli házat határesetként jelzi', () => {
        expect(maiBesorolas({ ...regiHaz, epites: 'kozepes' })).toEqual({ besorolas: 'dg', hatareset: true });
    });

    it('a támogatás a mai besorolástól függ, de csak ha megvan a 30% megtakarítás', () => {
        expect(tamogatasArany('igen', 'ac')).toBe(0);
        expect(tamogatasArany('igen', 'dg')).toBe(0.3);
        expect(tamogatasArany('igen', 'hi')).toBe(0.5);
        expect(tamogatasArany('nem', 'hi')).toBe(0);
    });
});
