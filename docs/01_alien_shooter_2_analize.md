# Alien Shooter 2 — Išsami žaidimo analizė ir architektūrinis aprašas

Šis dokumentas apibendrina **Alien Shooter 2** (*Vengeance* / *Reloaded* / *The Legend*, kūrėjas – *Sigma Team*) pagrindines mechanikas, žaidimo pojūtį (*game feel*), vizualinę sistemą, ginklų balistiką, monstrų AI, RPG progresiją ir lygių dizainą.

---

## 1. Pagrindinis žaidimo ciklas (Core Loop) ir „Game Feel“

*Alien Shooter 2* išsiskiria tuo, kad sujungia **arkadinį masinių ordų šaudymą** (kaip *Crimsonland*) su **izometriniu Action-RPG** (kaip *Diablo II*):

1. **Tyrinėjimas tamsoje:** Žaidėjas juda tamsiais kariniais bunkeriais, laboratorijomis ar apleistais miestais su žibintuvėliu arba naktiniu matymu.
2. **Ordos išsiveržimas:** Iš šešėlių, ventiliacijos angų ar portalų vienu metu plūsta **50–100+ monstrų ekrane** (iki kelių tūkstančių viename lygyje).
3. **Kitingas ir ginklų rotacija:** Žaidėjas traukiasi atbulas (*strafing / kiting*), keičia ginklus tarp 5 slotų pagal grėsmę (šratinis arti, kulkosvaidis/minigun vidutiniam atstumui, raketos tankams, plazma/magma šarvuotoms minioms).
4. **Visceralinis grįžtamasis ryšys:**
   - **Išliekantys kūnai ir kraujas:** Lavonai ir žalias arba raudonas kraujas **neišnyksta** – jie nuolat sluoksniuojasi ant grindų, sukurdami masyvaus mūšio pėdsaką.
   - **Dinaminis apšvietimas:** Šūvių blyksniai (*muzzle flash*), sprogimai, plazmos šūviai ir žibintuvėlio kūgis realiu laiku nušviečia tamsą ir meta dinamiškus šešėlius.
   - **Fizikinės detalės:** Krentančios gilzės, dūmų šleifai, dužtančios dėžės, sprogstančios statinės ir ekrano drebėjimas (*screen shake*).
5. **Grožio/ekonomikos ciklas:** Surinkti pinigai, amunicija, vaistinėlės, paslaptys už susprogdintų sienų → apsilankymas parduotuvės terminale → stipresni ginklai, šarvai, implantai, dronai → nauji lygiai ir perkai.

---

## 2. Perspektiva ir grafikos variklio sprendimai

- **Kamera:** Klasikinė **izometrinė / 2.5D top-down** projekcija (~45° kampas, 2:1 izometrinė arba „tilted top-down“ perspektyva).
- **Sluoksniavimas (Render Pipeline):**
  1. **Grindų sluoksnis** (plytelės, keliai, metalinės grotelės, pavojaus juostos).
  2. **Nuolatinių žymių sluoksnis (Persistent Decal Buffer):** Offscreen drobė (*offscreen canvas / render texture*), į kurią „įkepamas“ kraujas, ištaškytos dalys, sprogimų nudegimai, gilzės ir nukritusių monstrų kūnai. Tai leidžia turėti tūkstančius lavonų be FPS kritimo!
  3. **Objektų ir veikėjų sluoksnis (Y-sorted):** Sienos, dėžės, statinės, žaidėjas, monstrai, dronai – rikiuojami pagal `Y` koordinatę.
  4. **Efektų sluoksnis:** Kulku traseriai, ugnis, plazmos švytėjimas, dalelės (*additive blending*).
  5. **Tamsos ir apšvietimo sluoksnis (Lighting Overlay):** Tamsus sluoksnis su išpjautu žibintuvėlio kūgiu, žaidėjo aura, sprogimų ir šūvių šviesos šaltiniais, mirgančiomis avarinėmis lempomis.
  6. **HUD ir radaras.**

---

## 3. Ginklų sistema (5 inventoriaus slotai)

Kiekvienas ginklas priklauso vienam iš 5 slotų, naudoja atitinkamą amunicijos tipą ir reikalauja tam tikrų charakteristikų (**Strength** / ginklo įgūdžio). Detalios specifikacijos išsaugotos [data/weapons.json](file:///c:/Users/lukma/Desktop/zombiai/data/weapons.json).

| Slotas | Kategorija | Mechanikos esmė | Ikoniški pavyzdžiai |
|---|---|---|---|
| **1** | **Pistoletai** | Greitas šaudymas, mažesnė žala; kai kurie turi **begalinę amuniciją** (paskutinė viltis) arba apšvietimo raketas. | Nail Gun (∞), Flash Pistol (∞), PM-5, Colt .45, SIG P250, Beretta GL15, Desert Eagle |
| **2** | **Šratiniai (Shotguns)** | Kūginis kelių šratų (6–12) pasklidimas, stiprus atstūmimas (*knockback*), geriausi arti prieš greitas ordas. | Mossberg 500, Beretta 1201 FP, FABARM SDASS, Craft SP200 |
| **3** | **Automatai ir Minigunai** | Didelis šaudymo tempas (600–1800 RPM), nepertraukiama kulkų srovė, didelė amunicijos sąnauda, šarvus pramušantys modeliai. | Mini Uzi, MP-5, AKM, M16A1, Steyr AUG, XM-29 OICW, M240G, Volcano G2000, Minigun |
| **4** | **Granatsvaidžiai ir Raketsvaidžiai** | Didelė sprogimo zona (*splash AoE*), lėtesni sviediniai su dūmų šleifu, **savižala arti**, sprogdina silpnas sienas ir šarvuotus tankus. | M-79, RG-6, RPG-7V, RPG-29 Vampir, FLY-2, DSx4, NTR-40 S1 (branduolinis), Rocket Volcano TF5 |
| **5** | **Energiniai, Plazmos, Ugnies ir Magmos** | Pažangiausi ginklai: kiaurai šarvus kertantys lazeriai/jonai, sprogstantys plazmos kamuoliai, deganti ugnies srovė (DoT), magmos kulkosvaidis. | Laser Pistol S50, GP53 Laser, G200 Ion Rifle, Plasma Rifle, Flamethrower GH5, Plasma Minigun SL2000, Magma Minigun, G5000 Ion Cannon |

---

## 4. Monstrų bestiarijus ir 4 spalvų skalavimo sistema

*Alien Shooter 2* naudoja genialią **4 spalvų skalavimo (tiering)** sistemą, leidžiančią tą patį monstro archetipą pritaikyti viso žaidimo metu. Pilna schema: [data/monsters.json](file:///c:/Users/lukma/Desktop/zombiai/data/monsters.json).

### 4 spalvų lygiai:
- **Žalias (Tier 1 – Swarm):** Maža gyvybė, lėtesnis, žema žala. Pavojingas tik masėmis.
- **Geltonas (Tier 2 – Aggressive):** Vidutinė gyvybė, greitesnis, agresyvesnis puolimas.
- **Raudonas (Tier 3 – Elite):** Didelė gyvybė, labai greitas, smarkiai kerta arba šaudo raketomis/rūgštimi.
- **Mėlynas (Tier 4 – Champion / Mini-Boss):** Milžiniška gyvybė, šarvai, dažnai turi **gyvybės regeneraciją** ir stipriausius tolimojo nuotolio šūvius.

### Pagrindiniai monstrų tipai:
1. **Mutant Frog (Varlė / Spawn):** Mažas, greitas, susikūprinęs bėgikas. Pagrindinė „mėsa“ didžiulėms bangoms.
2. **Multi-Armed Biped (Raptor):** Žmogaus ūgio dvikojis mutantas su papildomomis galūnėmis. Greitas artimos kovos plėšrūnas.
3. **Armed Biped (Ginkluotas kiborgas):** Šarvuotas dvikojis su pritaisytais ginklais – žali/geltoni šaudo plazma, raudoni/mėlyni šaudo raketomis.
4. **Giant Spider (Milžiniškas voras):** Vienas greičiausių priešų žaidime. Aukštesni lygiai spjaudo nuodingos rūgšties srovę.
5. **Alien Rhino (Šarvuotas raganosis):** Milžiniškas tankas su sulaužoma šarvų danga; priklausomai nuo spalvos šaudo plazma, lazeriais ar raketomis.
6. **Bosai:** Alien Portal (spawneris), Corrupted Scientist/Doctor (su generatorių skydu), Alien Queen (leidžia ordas ir rūgšties balas), Giant Scolopendra (milžiniška šimtakojė), General Baker (žmogus-bosas su kariniu arsenalu), Basilisk (galutinis bosas).

---

## 5. RPG sistema, implantai, šarvai ir pagalbinė įranga

Detali duomenų struktūra: [data/rpg_systems.json](file:///c:/Users/lukma/Desktop/zombiai/data/rpg_systems.json).

- **Pagrindinės charakteristikos:** `Health`, `Strength` (sunkiems ginklams/šarvams), `Speed`, `Accuracy` (mažina sklaidą), `Intelligence` (būtinas aukštesniems implantams), `Ability` (stiprina startinį perką), `Armor Skill` ir ginklų įgūdžiai.
- **Startiniai perkai (Special Abilities):**
  - *Self-Treatment* (pasyvi HP regeneracija)
  - *Vampire* (gydo HP už kiekvieną nužudytą priešą)
  - *Economist* (daugiau pinigų iš priešų ir dėžių)
  - *Analyst* (daugiau XP)
  - *Night Vision* (matymas tamsoje be žibintuvėlio)
  - *Observer* (rodo slaptas zonas ir daiktus)
  - *Hypnotizer* (manipuliuoja priešais)
  - *Boxer* (sustiprinta artima kova)
- **Implantai:** Keičiami kūno patobulinimai (pvz., *Speed Implant*, *Accuracy Implant*, *Extra Life Implant* – kritinėje situacijoje teleportuoja į saugią vietą ir atstato HP).
- **Šarvai:** Turi **talpą (durability)**, **sugėrimo procentą (50% → 70% → 90%)** ir **svorio baudą judėjimo greičiui**.
- **Dronai:** Autonominiai skraidantys bokšteliai (*Drone M-20*, *M-50*), sekantys žaidėją ir automatiškai šaudantys į artimiausius priešus.
- **Transporto priemonės:** Tam tikruose lygiuose valdomi šarvuoti visureigiai su bokšteliais/raketomis.

---

## 6. Lygių dizainas, HUD ir garsas

- **Slaptos vietos ir destrukcija:** Įtrūkusios sienos, kurias galima susprogdinti raketa arba statine – už jų slepiasi ankstyvi galingi ginklai, pinigai ir implantai.
- **HUD elementai:** HP ir XP juostos, šarvų būklė, gyvybių skaitiklis, 5 ginklų slotai su amunicijos indikacija (raudonas kryžius = nėra šovinių, raudonas rėmelis = trūksta įgūdžių), aktyvus dronas/žibintuvėlis/vaistinėlės, **taktinis radaras** (žali taškai – žaidėjas/dronai, mėlyni – sąjungininkai, raudoni – monstrai).
- **Garsas ir muzika:** Pramoninis metalas (*industrial metal / dark techno*), pereinantis iš tamsaus ambient garsovaizdžio į agresyvius rifus pasirodžius ordai, plius ryškūs ginklų, gilzių, rūgšties ir monstrų riksmų efektai.
- **Žaidimo režimai:**
  1. **Campaign (Istorija):** Misijos su užduotimis (įjungti elektrą, rasti korteles, padėti sprogmenis, nužudyti bosą).
  2. **Survival (Išgyvenimas):** Begalinės stiprėjančios bangos vienoje arenoje.
  3. **Gun Stand (Gynyba):** Stacionaraus bokštelio/barikadų gynyba.
