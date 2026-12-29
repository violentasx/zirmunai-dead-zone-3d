# Alien Shooter 2 — Ekrano nuotraukos (Screenshots), nuorodos ir nemokami resursai

## 1. Oficialios Alien Shooter 2 ekrano nuotraukos ir dokumentacija

Šiuose oficialiuose šaltiniuose rasi tikrus žaidimo *screenshots*, HUD išdėstymą, lygių atmosferą ir detalius aprašymus:

- **Steam – Alien Shooter 2: Reloaded (App ID `33120`):**
  https://store.steampowered.com/app/33120/Alien_Shooter_2_Reloaded/
  *(Klasikinė izometrinė grafika, masinės ordos, tamsūs koridoriai, transporto misijos, inventoriaus/parduotuvės langai)*
- **Steam – Alien Shooter 2: The Legend (App ID `1007400`):**
  https://store.steampowered.com/app/1007400/Alien_Shooter_2__The_Legend/
  *(Modernizuotas HUD, spalviniai implantai, atnaujinti efektai)*
- **Alien Shooter Wiki (Fandom) – Ginklai, monstrai, įranga:**
  https://alienshooter.fandom.com/wiki/Alien_Shooter_2
- **Oficialus Alien Shooter 2 žinynas (Manual):**
  Paieškos raktažodžiai: `Alien Shooter 2 manual HUD weapons implants` (aprašo visas HUD ikonas, radaro spalvas, parduotuvės skiltis ir įgūdžių medį).

---

## 2. Šiame projekte sukurti vizualiniai pavyzdžiai (`references/`)

Kad turėtum nuosavus, autorinių teisių nevaržomus vizualinius pavyzdžius tiesiai aplanke:
- `references/monsters_bestiary_sheet.jpg` — 5 pagrindinių monstrų archetipų ir 4 spalvų skalavimo (Green/Yellow/Red/Blue) pavyzdžiai.
- `references/weapons_arsenal_sheet.jpg` — 5 ginklų kategorijų ir jų šūvių/efektų (VFX) vizualinė lentelė.
- `references/gameplay_hud_reference.jpg` — Izometrinio mūšio, žibintuvėlio apšvietimo, kraujo sluoksnio ir taktinio HUD maketas.

---

## 3. Nemokami (CC0 / Free Commercial) žaidimų resursai

Jei vėliau norėsi procedūrinę grafiką pakeisti paruoštais spraitais ir tikrais garso failais:

### Grafika ir Spraitai (2D / Top-Down / Isometric)
1. **Kenney.nl (100% CC0 – Public Domain):**
   - https://kenney.nl/assets/top-down-shooter *(žaidėjas su skirtingais ginklais, zombiai, aplinkos plytelės)*
   - https://kenney.nl/assets/isometric-miniature-dungeon arba *Isometric Blocks* *(izometriniai blokai)*
   - https://kenney.nl/assets/smoke-particles ir *Particle Pack* *(ugnis, sprogimai, dūmai, kraujo/rūgšties dalelės)*
   - https://kenney.nl/assets/ui-pack-sci-fi *(taktinis sci-fi HUD ir radaro rėmeliai)*
2. **OpenGameArt.org (filtruoti pagal `CC0`):**
   - https://opengameart.org/ — ieškoti: `top down zombie`, `top down alien`, `blood splatter`, `muzzle flash`, `sci fi floor tiles`.
3. **itch.io (filtruoti `Free` + `CC0`):**
   - https://itch.io/game-assets/free/tag-top-down-shooter
   - https://itch.io/game-assets/free/tag-zombies

### Garsas ir Muzika (SFX & Industrial/Dark Synth Soundtrack)
1. **Kenney Audio Packs (CC0):**
   - https://kenney.nl/assets/sci-fi-sounds *(lazeriai, plazma, UI garsai)*
   - https://kenney.nl/assets/impact-sounds *(smūgiai, sprogimai, dėžių dužimas)*
2. **Freesound.org (CC0 filtras):**
   - https://freesound.org/ — realūs ginklų šūviai, gilzių skambėjimas, monstrų riaumojimas.
3. **JSFXR / ChipTone (nemokami naršykliniai SFX generatoriai):**
   - https://sfxr.me/ — greitam retro/arkadinių garsų generavimui.
4. **OpenGameArt / FreePD (CC0 muzika):**
   - https://freepd.com/ — ieškoti *Industrial*, *Dark Electronic*, *Action Rock* takelių.

---

## 4. Nemokamos programos, kurių gali prireikti (jei norėsi plėsti žaidimą)

Šiuo metu mūsų prototipui **nereikia nieko papildomai diegti** — viskas veikia tiesiog naršyklėje (arba per `Node.js` / `Python`, kurie pas tave jau įdiegti). Jei vėliau norėsi kurti pilną didelį PC žaidimą, rekomenduojamos nemokamos programos:

| Paskirtis | Rekomenduojama nemokama programa | Kam skirta |
|---|---|---|
| **Pilnas žaidimų variklis (jei norėsi .exe)** | **Godot 4** (nemokamas, open-source, lengvas) | Puikus 2D/2.5D izometrinis apšvietimas (`PointLight2D`, šešėliai), dalelės, šimtai priešų, eksportas į Windows/Web/Android. |
| **Web variklis (jei norėsi naršyklėje)** | **HTML5 Canvas / PixiJS / Phaser 3** (su Vite + TypeScript) | Momentinis paleidimas be diegimo, labai lengva dalintis su draugais. |
| **Žemėlapių redaktorius** | **Tiled Map Editor** (nemokamas) | Izometrinių ir top-down lygių kūrimas, slaptų sienų ir spawn zonų žymėjimas. |
| **Spraitų piešimas / animacija** | **LibreSprite** arba **Piskel** / **Krita** | Monstrų, zombių ir ginklų kadrų piešimas. |
| **3D → 2D spraitų renderinimas (kaip originaliame AS2!)** | **Blender** (nemokamas) | Originalus *Alien Shooter 2* buvo kurtas renderinant 3D modelius iš 8/16 krypčių į 2D spraitus! |
| **Garso redagavimas** | **Audacity** (nemokamas) | Šūvių, sprogimų ir muzikos apkarpymas bei miksavimas. |
