# Žirmūnai 3D — Google Maps / Street View Apžvalga ir 3D Web Architektūra

Šis dokumentas apibendrina realios vietovės iš [Screenshot 2026-12-29 000022.png](file:///c:/Users/lukma/Desktop/zombiai/Screenshot%202026-12-29%20000022.png) analizę „Google Maps“ (palydovinis vaizdas + 5 „Street View“ taškai) ir rekomenduojamą 3D Web žaidimo variklio bei kameros architektūrą.

---

## 1. Tikslios teritorijos koordinatės (Šiaurės Žirmūnai, Vilnius)

- **Šiaurė:** `~54.7278° N` (Žirmūnų g. šiaurinė kilpa, *E. Pliaterytės progimnazija*, *Eduvio*, *RMA*, Neries miško juosta)
- **Pietūs:** `~54.7215° N` (*Verkių g. žiedas* `54.72183, 25.29597`, *VESK* pietinė riba)
- **Vakarai:** `~25.2935° E` (*Verkių g.* koridorius, *Žirmūnų padelio arena*, *Žirmūnų autocentras*)
- **Rytai:** `~25.3050° E` (rytinė *Žirmūnų g.* atkarpa ties *Grūstė G28*, *FK Viltis* ir futbolo aikšte)

### Patikrinti orientyrai žemėlapyje:
| Objektas | Koordinatės / Vieta | Žaidimo funkcija (idėja) |
|---|---|---|
| **VESK** (*Žirmūnų g. 143*) | `54.72328, 25.29672` | 4 aukštų tamsus antracito pastatas su bėgimo taku ir garažais (*VIANOR*) — stipri gynybos/misijos zona |
| **Žirmūnų padelio arena** (*139*) | `54.72499, 25.29815` | Didelis sandėlio tipo sporto angaras + didelė automobilių aikštelė — puiki atvira ordų arena |
| **Iki Šaltinėlis / Stotelė** (*114*) | `54.72527, 25.29816` | 2 aukštų prekybos paviljonas + stiklinė Vilniaus stotelė + troleibusų žiedas šiauriau |
| **Grūstė G28 / 78 Žirmūnų g.** | `54.72406, 25.30191` | Rytinė gyvenamųjų kiemų zona — **Parduotuvės / tiekimo terminalas** |
| **Pasaka & VU Reabilitacijos** | Centrinis kvartalas | Du 2 aukštų sovietiniai H/E formos pastatai aptvertuose žaliuose kiemuose — labirintinės kovos |
| **Futbolo aikštė / FK Viltis** | Šiaurės rytai / Rytai | Pilno dydžio stadionas su raudonu bėgimo taku — **Boso kovos arena** |
| **Verkių g. žiedas** | `54.72183, 25.29597` | Granito trinkelių žiedinė sankryža su pėsčiųjų perėjomis — transporto / evakuacijos taškas |

---

## 2. Reali „Street View“ architektūra ir detalės 3D scenai

1. **Renovuoti 5 aukštų blokiniai namai** (*Žirmūnų g. kiemai*):
   - Kreminės / šiltos smėlinės / prislopintos oranžinės-rudos juostos, tamsiai rudi cokoliai su rūsio langeliais, balti plastikiniai langai, plokšti stogai, betoniniai įėjimų stogeliai ir baltos ažūrinės laiptinių grotelės.
2. **Nerenovuoti 9 aukštų sovietiniai bokštai** (3 kvadratiniai bokštai rytinėje dalyje):
   - Pilkos betoninės plokštės su matomomis siūlėmis, įgilinti balkonai/lodžijos, liftų šachtų antstatai ant stogų.
3. **VESK ir Padelio arena:**
   - Modernūs tamsiai pilki (antracito) fasadai su ilgais horizontaliais langais ir metalo/stiklo konstrukcijomis; šalia – mėlynas gofruoto metalo *VIANOR* autoservisas.
4. **Gatvės, stotelės ir Vilniaus detalės:**
   - **Žirmūnų g.** – 4 juostų pilkas asfaltas su balta `A` autobuso juosta, šaligatvio pilkomis plytelėmis ir geltonomis taktilinėmis juostomis.
   - **Troleibusų laidai** (dvigubi viršutiniai kontaktiniai laidai ant metalinių/betoninių stulpų) ir **troleibusų žiedas** šiaurinėje dalyje!
   - **Vilniaus autobusų stotelės** – tamsiai pilki stikliniai paviljonai su apšviestu reklamos stendu ir mėlynu stotelės ženklu.
   - **Žaluma ir kiemai** – plačios pievos tarp namų, brandžios liepos, klevai, beržai bei eglės/pušys prie *VESK* ir kiemuose, pilnos mašinų stovėjimo aikštelės, tinklinės tvoros aplink mokyklas/darželius.

---

## 3. Rekomenduojamas 3D Web žaidimų varikliukas

### Pasirinkimas Nr. 1 (Rekomenduojamas): **Three.js + Vite + TypeScript (WebGL2)**
- **Kodėl idealus šiam projektui:**
  - 100% natyvus **Web 3D** – kraunasi per 1–2 sekundes naršyklėje, jokio 100 MB siuntimo.
  - Nereikia diegti sunkaus IDE (Unity/Unreal) – užtenka `Node.js` (jau turi įdiegtą!).
  - **OpenStreetMap (Overpass API)** leidžia nemokamai parsisiųsti **tikslų 1:1 šios Žirmūnų teritorijos pastatų, aukštų, gatvių, takų ir aikščių GeoJSON** ir tiesiogiai iš jo sugeneruoti 3D miestą Three.js variklyje su mūsų *Street View* tekstūromis!
  - **Performance:** `InstancedMesh` leidžia vienu metu sklandžiai (60 FPS) rodyti 150–300+ 3D zombių/monstrų, o *SpotLight* + *PointLight* sukuria tikrą *Alien Shooter 2* žibintuvėlio, šūvių ir gatvės žibintų apšvietimą bei dinaminius 3D šešėlius.
  - **Nuolatinis kraujas ir lavonai 3D erdvėje:** Didelė `CanvasTexture` ant žemės plokštumos (arba *Decal/Instanced* kūnų masyvas), į kurią įkepamas kraujas, sprogimų žymės ir gulintys kūnai.

### 3D Kameros dizainas (*Alien Shooter 2* pojūtis 3D erdvėje)
- **Klasikinis izometrinis 3D kampas:** ~50°–55° pasvirimas į žemę, aukštis ~24–32 m (reguliuojamas pelės ratuku).
- **Mouse Look-Ahead:** Kamera subtiliai slenkasi taikiklio kryptimi, kad matytum atbėgančią ordą priekyje.
- **Pastatų permatomumas (Building Cutaway / Occlusion Fade):** Kai žaidėjas įbėga į kiemą už aukšto 5/9 aukštų namo, kamerą užstojantis pastatas sklandžiai tampa pusiau permatomas, kad visada matytum savo veikėją ir priešus!
- **Pasirenkamas pasukimas:** `Q / E` (arba dešinys pelės mygtukas) pasukti kamerą 45°/90°, jei patogiau apžvelgti siaurus Žirmūnų kiemus.
