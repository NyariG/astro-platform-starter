export const CEG = {
    nev: 'Nyári Terv',
    jogiNev: 'Nyári Gergő Mátyás e.v.',
    url: 'https://nyariterv.hu',
    telefon: '+36 70 318 7843',
    telefonHref: 'tel:+36703187843',
    email: 'info@nyariterv.hu',
    iranyitoszam: '9151',
    varos: 'Abda',
    utca: 'Bécsi utca 2/c',
    tanusitasiTerulet: 'Győr és környéke',
    kamara: {
        url: 'https://mernokvagyok.hu/nevjegyzek/?id=89262',
        szamok: '08-02028, 08-07268',
        engedely: 'TÉ – épületek energetikai tanúsítása',
        ervenyes: '2031.10.19.'
    },
    profilok: [
        'https://share.google/V4QHdJHU3fVDC6tvQ',
        'https://www.facebook.com/nyariterv/',
        'https://www.linkedin.com/company/145368120/',
        'https://mernokvagyok.hu/nevjegyzek/?id=89262'
    ]
} as const;

export const NAVIGACIO = [
    { felirat: 'Szolgáltatások', href: '/#szolgaltatasok' },
    { felirat: 'Energetikai tanúsítvány', href: '/energetikai-tanusitvany/' },
    { felirat: 'Árak', href: '/araink/' },
    { felirat: 'Blog', href: '/blog/' },
    { felirat: 'Kapcsolat', href: '/#kapcsolat' }
] as const;
