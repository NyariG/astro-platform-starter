import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { CEG } from '../data/ceg';
import { SZERZO } from '../data/blog';
import { EPULET_TIPUSOK, EPULET_TIPUS_KODOK, KISZALLAS, NAGY_ALAPTERULET_M2, WEKERLE_CSOMAG, WEKERLE_MAX_KM, forint } from '../utils/tanusitvany/arazas';

export async function GET(_context: APIContext) {
    const cikkek = (await getCollection('blog', ({ data }) => !data.vazlat)).sort((a, b) => b.data.megjelent.getTime() - a.data.megjelent.getTime());

    const { kezdo, zaro } = WEKERLE_CSOMAG;
    const simaArak = EPULET_TIPUS_KODOK.map((kod) => `${EPULET_TIPUSOK[kod].nev.toLowerCase()} ${forint(EPULET_TIPUSOK[kod].ar)}`).join(', ');

    const sorok = [
        `# ${CEG.nev}`,
        '',
        `> Épületgépészeti tervezés (fűtés, hűtés, szellőzés, víz, szennyvíz, esővíz), kivitelezés, hibadiagnosztika és energetikai tanúsítvány készítése. Tervezés: az ország egész területén. Kivitelezés és hibadiagnosztika: elsősorban Győr környékén. Tanúsítás: ${CEG.tanusitasiTerulet}. Székhely: ${CEG.iranyitoszam} ${CEG.varos}, ${CEG.utca}.`,
        '',
        `Energetikai tanúsítói engedély: ${CEG.kamara.engedely} (Magyar Mérnöki Kamara, kamarai számok: ${CEG.kamara.szamok}). Wekerle+ felújítási programhoz kiinduló és záró tanúsítvány.`,
        '',
        `Kapcsolat: ${CEG.telefon}, ${CEG.email}. Szerző: ${SZERZO.nev}, ${SZERZO.beosztas.toLowerCase()}.`,
        '',
        '## Oldalak',
        '',
        `- [Kezdőlap](${CEG.url}/): szolgáltatások áttekintése`,
        `- [Energetikai tanúsítvány](${CEG.url}/energetikai-tanusitvany/): mikor kell, hogyan készül, ajánlatkérés azonnali árral. Sima tanúsítvány (adásvétel, bérbeadás, használatbavétel) ${NAGY_ALAPTERULET_M2} m²-ig: ${simaArak}; a kiszállás ${KISZALLAS.kiindulas} ${KISZALLAS.ingyenesKm} km-es körzetében ingyenes. Wekerle+ csomag családi házra és sorházra ${NAGY_ALAPTERULET_M2} m²-ig: ${forint(kezdo.ar + zaro.ar)} (${kezdo.nev.toLowerCase()} ${forint(kezdo.ar)}: ${kezdo.tartalom.join(', ')}; ${zaro.nev.toLowerCase()} ${forint(zaro.ar)}: ${zaro.tartalom.join(', ')}), ${KISZALLAS.kiindulas} ${WEKERLE_MAX_KM} km-es körzetében kiszállással együtt, távolabb egyedi ár`,
        `- [Árak](${CEG.url}/araink/): tervezési díjak, óradíjak, kiszállási díj`,
        `- [Online árajánlat](${CEG.url}/ajanlat/): épületgépészeti árajánlat PDF-ben, 24 órán belül`,
        `- [Tágulási tartály méretező](${CEG.url}/tagtartaly-meretezo/): fűtési és ivóvíz/HMV tágulási tartály térfogata, előfeszítési, töltési és lefúvási nyomása, ajánlott típus`,
        `- [Wekerle+ kalkulátor](${CEG.url}/wekerle-kalkulator/): ingyenes becslő, hogy a tervezett szigetelés, ablakcsere vagy hőszivattyú valószínűleg eléri-e a kötelező 30% primerenergia-megtakarítást, és a ház mai besorolása alapján mennyi támogatás járhat (A–C: nincs, D–G: 30%, H–I: 50%); egy régi, szigeteletlen háznál a fal és a padlás/tető szigetelése együtt jellemzően hozza a 30%-ot, az ablakcsere egyedül nem; az eredmény alatt tájékoztató hitelkalkulátor mutatja a havi törlesztőt a támogatás levonása előtt és után`,
        `- [Blog](${CEG.url}/blog/): gyakorlati cikkek`,
        '',
        '## Cikkek',
        '',
        ...cikkek.map((cikk) => `- [${cikk.data.cim}](${CEG.url}/blog/${cikk.id}/): ${cikk.data.roviden ?? cikk.data.leiras}`)
    ];

    return new Response(sorok.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
