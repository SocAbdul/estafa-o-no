# ¿Estafa o no? — Scam or Not?

![¿Estafa o no? — paste a suspicious SMS/WhatsApp/email and see the scam signals, analysed 100% locally in your browser](assets/cover.svg)

**Paste that suspicious SMS, WhatsApp or email. See the scam signals one by one — and what to do now.**
Free, no sign-up, **100% local: your message never leaves your phone.** CA / ES / EN.

👉 **Try it in 30 seconds:** https://socabdul.github.io/estafa-o-no/
Tap an example (fake Correos parcel fee, fake DGT fine, fake bank alert, «Mum, it's me») or paste your own message.

## Who it serves and what pain it removes
Older people, migrants, families and anyone who receives a message that smells wrong and does not know whether to tap, pay or ignore it. In Spain the classic smishing impersonates Correos, DGT, Hacienda or your bank. The fear is real; the official advice is scattered. This tool puts the signals in plain language, in Catalan, Spanish and English, with a big-text mode and a copyable summary to send to a family member.

## What it does
- **Local rule engine** (`assets/analyzer.js`, tested): fake/lookalike domains vs official domains (correos.es, dgt.es, agenciatributaria.gob.es, major banks…), shortened links, risky domains, urgency, threats, requests for codes/passwords, small «customs/delivery» fees, prizes, family impersonation («Mum, it's me, new number»), guaranteed-investment and easy-job bait, foreign sender prefixes.
- **Risk score 0–100 with every signal explained** — never a magic verdict: no signals ≠ 100% safe.
- **Personalised next steps**, including urgent steps if you already tapped, entered data or paid.
- **Official free help:** INCIBE «Tu Ayuda en Ciberseguridad» **017** (WhatsApp 900 116 117, Telegram @INCIBE017, 8:00–23:00 daily, free and confidential; advice, not a reporting channel).
- CA/ES/EN, mobile first, big-text toggle, installable PWA, works offline after first load, versioned cache.
- Examples are **made up**, based on real scam patterns documented by official sources (see `docs/SOURCES.md`). No real user messages are collected — there is no server at all.

## Honest positioning
Official help already exists: INCIBE 017, the Correos verifier, and the Catalan Cybersecurity Agency's assistant. This project's layer is different: **analysis without uploading your message**, plain language, three languages, and a shareable family summary. It complements official channels; it does not replace reporting to Mossos/Policía or calling your bank.

## Run / test
Open `index.html` in any browser (or serve the folder). Tests:
```bash
node tests/test_analyzer.js
```

## Offer / collaboration
Built to be given away: libraries, digital-inclusion programmes (Punt TIC, Cibernàrium, Més Digitals), older-people and migrant associations can link it, print a QR poster and use it in workshops for free. Paid adaptation is possible for entities that want their own branding, extra languages, training for facilitators and pattern updates. Proposals are prepared for the author's exact approval before anything is sent.

Spanish guide: [`docs/GUIA-ES.md`](docs/GUIA-ES.md) · Sources: [`docs/SOURCES.md`](docs/SOURCES.md)

## Licence
Code MIT. Built by Abdullah Fasih (Barcelona), data-science student at UOC. Part of a weekly series of free, useful open tools.
