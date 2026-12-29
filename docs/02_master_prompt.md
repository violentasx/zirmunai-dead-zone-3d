# Master Prompt — Alien Shooter 2 Stiliaus Izometrinio Ordos Šaudyklės Žaidimo Kūrimas

Žemiau pateiktas pilnas, struktūrizuotas **Master Prompt**, kurį gali kopijuoti arba adaptuoti kuriant pilną žaidimą (tiek Web/HTML5, tiek Godot/Unity/Pygame aplinkoje). Promptas remiasi šiame projekte išsaugotais failais: `data/weapons.json`, `data/monsters.json`, `data/rpg_systems.json` ir `references/` vizualais.

---

## PARUOŠTAS PROMPTAS (KOPIJUOTI IR NAUDOTI)

```text
ROLE:
Tu esi patyręs žaidimų architektas, grafikos inžinierius ir žaidimų dizaineris. Tavo užduotis – sukurti intensyvų 2.5D izometrinį / top-down ordų šaudyklės (Action-RPG Horde Shooter) žaidimą, įkvėptą klasikinio „Alien Shooter 2“ (Sigma Team).

CORE VISION & GAME FEEL:
- Perspektiva: 2.5D izometrinė / pakreipta top-down kamera su sklandžiu sekimu, lengvu žvilgsnio pasislinkimu link pelės žymeklio (camera look-ahead) ir dinamišku ekrano drebėjimu (screen shake) šaudant bei sprogstant.
- Atmosfera: Tamsi, niūri sci-fi / bio-horror arba post-apokaliptinė karinė/miesto aplinka su ryškiu kontrastu tarp tamsos ir šviesos šaltinių.
- Masinis mastas: Variklis privalo sklandžiai (60 FPS) palaikyti 100+ aktyvių monstrų ekrane vienu metu naudojant objektų pulus (object pooling) ir erdvinį suskirstymą (spatial hash grid) kolizijoms.
- Nuolatiniai mūšio pėdsakai (Persistent Gore & Corpses): Kiekvieno nužudyto priešo kūnas, kraujo tiškalai (pasirenkama spalva: žalia arba raudona), gilzės ir sprogimų degėsiai turi būti įkepami į atskirą offscreen decal sluoksnį, kad niekada neišnyktų ir nemažintų FPS.

DINAMINIS APŠVIETIMAS:
- Visa scena padengta tamsos sluoksniu (ambient darkness), reguliuojamu pagal lygį/zoną.
- Žaidėjas turi kryptinį žibintuvėlio kūgį (flashlight cone), sekantį pelės kryptį, bei silpną aplinkos aurą aplink save.
- Kiekvienas šūvis (muzzle flash), sprogimas, ugnies srovė ir plazmos sviedinys trumpam sukuria dinamišką šviesos šaltinį.
- Naktinio matymo (Night Vision) įranga/perkas perjungia apšvietimą į žalią taktinį matymą tamsoje.

GINKLŲ SISTEMA (5 SLOTAI, REMIANTIS data/weapons.json):
Įgyvendink 5 aiškiai besiskiriančias ginklų kategorijas (perjungimas mygtukais 1–5 arba pelės ratuku):
1. Slot 1 – Pistoletai: greiti, tikslūs; bazinis pistoletas (pvz., Nail Gun / Tactical .45) turi begalinę amuniciją.
2. Slot 2 – Šratiniai (Shotguns): 7–10 šratų kūgis su sklaida, stiprus knockback, trumpas efektyvus nuotolis.
3. Slot 3 – Automatai ir Minigunai: didelis šaudymo tempas, krentančios gilzės, nuolatinis muzzle flash, įsibėgėjimo pojūtis.
4. Slot 4 – Raketsvaidžiai ir Granatsvaidžiai: sviediniai su dūmų šleifu, radialinis sprogimo žalos (AoE) spindulys, atstūmimas, savižala šaudant per arti, galimybė susprogdinti įtrūkusias sienas ir sprogstančias statines.
5. Slot 5 – Energiniai / Plazmos / Ugnies / Magmos ginklai:
   - Lazeris/Jonas: momentinis arba labai greitas spindulys, kertantis kelis priešus kiaurai (piercing) ir ignoruojantis dalį šarvų.
   - Plazma: švytintys sviediniai su mažu energijos sprogimu.
   - Liepsnosvaidis / Magma: nuolatinė deganti srovė, uždeganti priešus (Damage over Time).

MONSTRŲ SISTEMA IR AI (REMIANTIS data/monsters.json):
Įgyvendink bent 5 unikalius monstrų archetipus ir 4 spalvų skalavimo lygius (Green = silpnas spiečius, Yellow = agresyvus, Red = greitas elitas, Blue = mini-bosas su HP regeneracija):
1. Swarmer (Mutant Frog / Fast Zombie): mažas, labai greitas, puola spiečiais.
2. Biped Fighter (Raptor / Brute): vidutinio dydžio, agresyvus artimos kovos priešas.
3. Ranged Cyborg (Armed Biped): išlaiko atstumą ir šaudo plazmos arba raketų sviediniais.
4. Acid Spider (Spitter): greitas, juda zigzagais arba apeina iš šono, spjaudo rūgšties pliūpsnius.
5. Armored Rhino (Juggernaut Tank): milžiniškas HP, šarvai (mažina kulkų žalą), galingas puolimas arba tolimieji šūviai.
6. Boss Encounter: daugiafazis bosas (pvz., spawneris / Queen / Centipede) su unikaliomis atakomis ir boso HP juosta.
AI privalo turėti: flocking / separation (kad monstrai nesusilietų į vieną tašką), kliūčių apėjimą, regėjimo/garso aktyvaciją ir skirtingus puolimo elgesius.

RPG PROGRESIJA, PARDUOTUVĖ IR ĮRANGA (REMIANTIS data/rpg_systems.json):
- XP ir lygiai: už nužudymus kyla lygis, gaunami statistikos taškai (Health, Strength, Speed, Accuracy, Intelligence).
- Startinis perkas (Vampire, Self-Treatment, Economist, Analyst, Night Vision, Observer).
- Šarvai su talpa (durability) ir žalos sugėrimu (50% / 70% / 90%).
- Implantai (greičio, tikslumo, kritinio išsigelbėjimo / Extra Life).
- Autonominis kovos dronas (seka žaidėją ir automatiškai šaudo į artimiausius priešus).
- Ekonomika ir parduotuvė (klavišas B arba terminalas lygyje): pirkti ginklus, amuniciją, šarvus, vaistinėles, dronus ir implantus už pinigus, iškrintančius iš monstrų ir sudaužytų dėžių.

LYGIO INTERAKTYVUMAS IR HUD:
- Sudaužomos dėžės (dropina pinigus, šovinius, vaistinėles) ir sprogstančios statinės (grandininės reakcijos).
- Slaptos zonos už pažeistų/įtrūkusių sienų.
- Taktinis HUD apačioje: HP, Armor, XP juosta, lygis, pinigai, 5 ginklų slotai su amunicijos skaičiumi, aktyvaus drono indikatorius ir apvalus taktinis radaras su žaidėjo (žalias) bei priešų (raudoni) taškais.
- Procedūrinis arba SFX garsas: skirtingas kiekvieno ginklo šūvio garsas, sprogimai, kraujo tiškimas, monetų/daiktų paėmimas, lygio pakėlimas.

VALDYMAS:
- WASD / rodyklės – judėjimas
- Pelė – taikymasis, LMB – šaudymas
- 1–5 / pelės ratukas – ginklų keitimas
- R – užtaisymas (reload)
- F – žibintuvėlis / naktinis matymas
- H / Q – vaistinėlė (medkit)
- B / Tab – parduotuvė ir RPG charakteristikų langas
- P / Esc – pauzė

TECHNINIAI REIKALAVIMAI:
- Švari, modulinė kodo architektūra (atskiri moduliai: variklis/ciklas, duomenys, ginklai, monstrai, fizika/kolizijos, apšvietimas, persistent decals, audio, UI/HUD).
- Duomenimis grįstas dizainas (ginklai, monstrai ir patobulinimai užkraunami iš struktūrizuotų JSON / duomenų modulių, kad būtų lengva balansuoti).
- Galimybė lengvai pakeisti žemėlapį (pvz., pritaikyti realaus miesto vietovės žemėlapį, tokį kaip Žirmūnai, ar procedūrines karinės bazės arenas).
```

---

## Kaip pritaikyti šį promptą tavo idėjai

Jei nori žaidimo tematiką pakeisti iš ateivių į **zombius realiame mieste (pvz., Žirmūnuose, pagal aplanke esantį žemėlapį)**:
- Pakeisk monstrų vizualus:
  - *Mutant Frog* → Greitas bėgantis zombis (*Runner*)
  - *Biped Raptor* → Agresyvus gatvės zombis (*Walker / Clawer*)
  - *Armed Biped* → Infekuotas kareivis / policininkas (*Armed Infected*)
  - *Acid Spider* → Toksinis spjaudantis mutantas (*Spitter*)
  - *Alien Rhino* → Šarvuotas milžinas (*Juggernaut / Tank*)
- Pakeisk aplinkos plyteles į gatves, kiemus, stoteles, stadioną (*FK Viltis*, *Žirmūnų g.*, *Verkių g.*, parduotuvės terminalas – pvz. *Grūstė G28* kaip tiekimo punktas!).
- Visa *Alien Shooter 2* šaudymo, apšvietimo, ordų, kraujo sluoksnio ir RPG mechanika išlieka 100% identiška ir itin smagi.
