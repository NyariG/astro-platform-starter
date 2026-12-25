import { describe, expect, it } from 'vitest';
import { WEKERLE_MAX_KM, arajanlat, forint, kiszallasDij, telepulesKeres } from './arazas';
import telepulesek from '../../data/telepulesek-abda.json';
import { tanusitvanyKeresSema } from './schema';
import { adminLevel, telegramUzenet, ugyfelLevel } from './uzenetek';

const ervenyes = {
    tipus: 'haz-egyszintes',
    nagy: false,
    telepules: 'Pannonhalma',
    nev: 'Teszt Elek',
    telefon: '+36 30 123 4567',
    email: 'teszt@example.com',
    mikor: 'jövő héten',
    adatkezeles: true,
    weboldal: ''
};

describe('kiszallasDij', () => {
    it('15 km-ig ingyenes', () => {
        expect(kiszallasDij(0)).toBe(0);
        expect(kiszallasDij(15)).toBe(0);
    });

    it('minden megkezdett 5 km 2000 Ft', () => {
        expect(kiszallasDij(15.1)).toBe(2000);
        expect(kiszallasDij(20)).toBe(2000);
        expect(kiszallasDij(20.1)).toBe(4000);
        expect(kiszallasDij(27)).toBe(6000);
    });
});

describe('telepulesKeres', () => {
    it('kis- és nagybetűtől, szóköztől függetlenül talál', () => {
        expect(telepulesKeres('  győr ')?.nev).toBe('Győr');
        expect(telepulesKeres('Abda')?.km).toBe(0);
    });

    it('ismeretlen településre null', () => {
        expect(telepulesKeres('Nincsilyenfalva')).toBeNull();
    });
});

describe('arajanlat', () => {
    it('Győr a 15 km-es körön belül van, csak az alapdíj fizetendő', () => {
        const ar = arajanlat('lakas', 'Győr', false);
        expect(ar.kiszallas).toBe(0);
        expect(ar.vegosszeg).toBe(30000);
    });

    it('távolabbi településnél hozzáadja a kiszállást', () => {
        const ar = arajanlat('haz-tobbszintes', 'Pannonhalma', false);
        expect(ar.km).toBeGreaterThan(15);
        expect(ar.vegosszeg).toBe(42000 + kiszallasDij(ar.km!));
    });

    it('nagy alapterületnél és ismeretlen településnél egyedi ár', () => {
        expect(arajanlat('lakas', 'Győr', true).vegosszeg).toBeNull();
        const ismeretlen = arajanlat('lakas', 'Nincsilyenfalva', false);
        expect(ismeretlen.telepulesIsmert).toBe(false);
        expect(ismeretlen.vegosszeg).toBeNull();
    });
});

describe('Wekerle+ csomag', () => {
    it('135 000 + 45 000 Ft, a kiszállás távolabbi településnél is az árban van', () => {
        for (const telepules of ['Győr', 'Pannonhalma']) {
            const ar = arajanlat('haz-tobbszintes', telepules, false, 'wekerle');
            expect(ar.kezdo).toBe(135000);
            expect(ar.zaro).toBe(45000);
            expect(ar.kiszallas).toBe(0);
            expect(ar.vegosszeg).toBe(180000);
        }
    });

    it('nagy alapterületnél és ismeretlen településnél egyedi ár', () => {
        expect(arajanlat('haz-egyszintes', 'Győr', true, 'wekerle').vegosszeg).toBeNull();
        expect(arajanlat('haz-egyszintes', 'Nincsilyenfalva', false, 'wekerle').vegosszeg).toBeNull();
    });

    it('50 km-ig fix ár, felette egyedi', () => {
        const sorban = [...telepulesek].sort((a, b) => a.km - b.km);
        const bent = sorban.filter((t) => t.km <= WEKERLE_MAX_KM).at(-1)!;
        const kint = sorban.find((t) => t.km > WEKERLE_MAX_KM)!;
        expect(arajanlat('haz-egyszintes', bent.nev, false, 'wekerle').vegosszeg).toBe(180000);
        const tavoli = arajanlat('haz-egyszintes', kint.nev, false, 'wekerle');
        expect([tavoli.kezdo, tavoli.zaro, tavoli.kiszallas, tavoli.vegosszeg]).toEqual([null, null, null, null]);
        expect(arajanlat('haz-egyszintes', kint.nev, false).vegosszeg).toBe(35000 + kiszallasDij(kint.km));
        const keres = tanusitvanyKeresSema.parse({ ...ervenyes, cel: 'wekerle', telepules: kint.nev });
        expect(ugyfelLevel(keres, tavoli).text).toContain('egyedileg');
        expect(ugyfelLevel(keres, tavoli).text).toContain('Hamarosan felhívom');
    });

    it('lakásra nem kérhető, házra igen, cél nélkül sima tanúsítvány', () => {
        const lakas = tanusitvanyKeresSema.safeParse({ ...ervenyes, cel: 'wekerle', tipus: 'lakas' });
        expect(lakas.success).toBe(false);
        expect(lakas.success ? [] : lakas.error.issues.map((i) => i.path[0])).toEqual(['tipus']);
        expect(tanusitvanyKeresSema.safeParse({ ...ervenyes, cel: 'wekerle' }).success).toBe(true);
        expect(tanusitvanyKeresSema.parse(ervenyes).cel).toBe('sima');
    });

    it('az üzenetekben külön szerepel a két részlet és a tartalom', () => {
        const keres = tanusitvanyKeresSema.parse({ ...ervenyes, cel: 'wekerle' });
        const ar = arajanlat(keres.tipus, keres.telepules, keres.nagy, keres.cel);
        for (const szoveg of [adminLevel(keres, ar).text, ugyfelLevel(keres, ar).text, telegramUzenet(keres, ar)]) {
            for (const osszeg of [135000, 45000, 180000]) expect(szoveg).toContain(forint(osszeg));
        }
        expect(adminLevel(keres, ar).subject).toContain('Wekerle+');
        expect(ugyfelLevel(keres, ar).text).toContain('záró energetikai nyilatkozat');
    });
});

describe('tanusitvanyKeresSema', () => {
    it('elfogadja az érvényes kérést', () => {
        expect(tanusitvanyKeresSema.safeParse(ervenyes).success).toBe(true);
    });

    it('elutasítja a hiányzó hozzájárulást, rossz telefont és e-mailt', () => {
        const eredmeny = tanusitvanyKeresSema.safeParse({ ...ervenyes, adatkezeles: false, telefon: 'abc', email: 'nem-email' });
        expect(eredmeny.success).toBe(false);
        const mezok = eredmeny.success ? [] : eredmeny.error.issues.map((i) => i.path[0]);
        expect(mezok).toEqual(expect.arrayContaining(['adatkezeles', 'telefon', 'email']));
    });

    it('a kitöltött csapdamező hibát ad', () => {
        expect(tanusitvanyKeresSema.safeParse({ ...ervenyes, weboldal: 'http://spam' }).success).toBe(false);
    });

    it('ismeretlen épülettípust elutasít', () => {
        expect(tanusitvanyKeresSema.safeParse({ ...ervenyes, tipus: 'kastely' }).success).toBe(false);
    });
});

describe('üzenetek', () => {
    const keres = tanusitvanyKeresSema.parse({ ...ervenyes, nev: 'Teszt <b>Elek</b>' });
    const ar = arajanlat(keres.tipus, keres.telepules, keres.nagy);

    it('a HTML-t escape-eli a Telegramban és a levélben', () => {
        expect(telegramUzenet(keres, ar)).toContain('Teszt &lt;b&gt;Elek&lt;/b&gt;');
        expect(adminLevel(keres, ar).html).not.toContain('<b>Elek</b>');
    });

    it('a levelekben szerepel a végösszeg és a telefonszám', () => {
        const osszeg = new Intl.NumberFormat('hu-HU').format(ar.vegosszeg!);
        expect(adminLevel(keres, ar).text).toContain(osszeg);
        expect(adminLevel(keres, ar).text).toContain('+36 30 123 4567');
        expect(ugyfelLevel(keres, ar).text).toContain(osszeg);
    });

    it('egyedi árnál nem ír összeget az ügyfélnek', () => {
        const egyedi = arajanlat('lakas', 'Győr', true);
        expect(ugyfelLevel(keres, egyedi).text).toContain('egyedileg');
    });
});
