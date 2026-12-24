import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { CEG } from '../data/ceg';
import { SZERZO } from '../data/blog';

export async function GET(_context: APIContext) {
    const cikkek = (await getCollection('blog', ({ data }) => !data.vazlat)).sort((a, b) => b.data.megjelent.getTime() - a.data.megjelent.getTime());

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
        `- [Energetikai tanúsítvány](${CEG.url}/energetikai-tanusitvany/): mikor kell, hogyan készül, ajánlatkérés`,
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
