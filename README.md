# Ängby SK Coach App

En webbsida där klubbens coacher ser vilka tävlingar som är bemannade och anmäler sig själva.
Sidan ligger på **GitHub Pages**, och databasen och inloggningen sköts av **Firebase** (Google). Båda är gratis i klubbens storlek.

## Filer

| Fil | Vad den gör |
|---|---|
| `index.html` | Själva appen |
| `firebase-config.js` | Uppgifterna som kopplar appen till ert Firebase-projekt |
| `firestore.rules` | Säkerhetsreglerna, som klistras in i Firebase |

## Engångsinställning

### 1. Skapa Firebase-projektet
1. Gå till <https://console.firebase.google.com> och logga in med ett Google-konto (behövs bara för att administrera Firebase, inte för att använda sidan).
2. **Lägg till projekt**, döp det till t.ex. `coacher-angby`. Google Analytics behövs inte.

### 2. Slå på inloggningen
1. Välj **Build → Authentication → Kom igång**.
2. Under **Sign-in method**, välj **Email/Password**, slå på den översta reglaget (Email/Password) och spara. *Email link* behöver inte vara på.
3. Valfritt: slå även på **Google** för dem som vill logga in med sitt Google-konto.
4. Under **Settings → Authorized domains**, lägg till `martin89jr-png.github.io`.

### 3. Skapa databasen
1. Välj **Build → Firestore Database → Skapa databas**.
2. Välj platsen **eur3 (Europe)** och **production mode**.
3. Öppna fliken **Rules**, ersätt allt med innehållet i `firestore.rules` och tryck **Publish**.

### 4. Gör dig själv till admin
1. I Firestore, fliken **Data**, välj **Starta samling** och skriv `allowed`.
2. Som **Dokument-ID** skriver du din mailadress, t.ex. `martin@angby.com`, med **små bokstäver**.
3. Lägg till fältet `role` (string) med värdet `admin` och spara.

### 5. Koppla appen till projektet
1. Gå till kugghjulet → **Projektinställningar → Dina appar** och klicka på **</>** (webbapp). Döp den till `coacher` och registrera den.
2. Kopiera värdena i `firebaseConfig` (apiKey, authDomain osv.) in i `firebase-config.js`.
   Uppgifterna är inte hemliga. Säkerheten sköts av reglerna i steg 3.

### 6. Publicera på GitHub Pages
1. Gå till repot på GitHub → **Settings → Pages**.
2. Under **Source** väljer du **Deploy from a branch**, branch `main` och mappen `/ (root)`, och sparar.
3. Efter en minut finns sidan på `https://martin89jr-png.github.io/coacher/`.

### 7. Läs in data och bjud in tränarna
1. Öppna sidan, välj **Första gången**, skapa ett konto med din mailadress och ett lösenord, bekräfta adressen via mailet du får och gå till fliken **Admin**.
2. **Läs in backup** och välj filen `coacher-data.json`, som du har fått separat. Lägg den aldrig i det publika repot, eftersom den innehåller kontaktuppgifter.
3. Gå till **Tävlingar → Vem är du?** och välj *Martin A*.
4. Under **Admin → Behöriga** lägger du till tränarnas mailadresser, med rollen Coach. Valfri mailadress fungerar.

## Behörigheter

| Roll | Kan |
|---|---|
| **Coach** | Se allt, lägga till och ändra tävlingar, skapa och redigera sin egen profil, anmäla sig själv |
| **Admin** | Allt ovan, plus ändra andras anmälningar och profiler, ta bort tävlingar och coacher, hantera behöriga, ta backup |

## Så loggar man in
- **Första gången:** fliken *Första gången* → mailadress + eget lösenord (minst 8 tecken) → klicka på länken i bekräftelsemailet → tryck *Jag har bekräftat*.
- **Därefter:** mailadress + lösenord. Inget mail behövs. Man förblir inloggad på enheten tills man trycker **Logga ut**.
- **Glömt lösenord:** *Glömt lösenord?* skickar en länk där man väljer ett nytt.
- **Google:** den som har ett Google-konto kan i stället trycka *Logga in med Google*.

Mailen kommer från `noreply@coacher-angby.firebaseapp.com`, så be tränarna titta i skräpposten och under fliken *Övrigt* första gången.
Gratisplanen tillåter 1 000 bekräftelsemail och 150 mail för nytt lösenord per dag, vilket räcker gott.

Den som inte står på listan över behöriga kan logga in men ser ingenting.
Reglerna kontrolleras av Googles servrar, så de går inte att kringgå från webbläsaren.

## Backup
Under **Admin → Ladda ner backup** sparas all data som en fil. Ta en backup då och då.

## Bokningssystem (individuell träning) – TESTVERSION

| Sida | Adress |
|---|---|
| Coachappen med fliken **Bokningar** | `https://martin89jr-png.github.io/coacher/beta/` |
| Publik bokningssida | `https://martin89jr-png.github.io/coacher/beta/boka.html` |

Testversionen sparar bokningar i `test_bslots` / `test_bookings`, skilt från riktiga data. Övriga flikar i testversionen använder den riktiga datan.

### Inställning av mailutskick (bekräftelse, påminnelse 2 h innan, avbokning)
1. Skapa ett Gmail-konto för klubben, t.ex. `angbysk.bokning@gmail.com`.
2. Slå på **tvåstegsverifiering** på kontot (myaccount.google.com → Säkerhet).
3. Skapa ett **applösenord** (myaccount.google.com/apppasswords), namn t.ex. "Bokning". Spara de 16 tecknen.
4. Firebase → kugghjulet → **Projektinställningar → Tjänstkonton → Generera ny privat nyckel**. En JSON-fil laddas ner. Lägg den aldrig i repot.
5. GitHub-repot → **Settings → Secrets and variables → Actions → New repository secret**, lägg till:
   - `FIREBASE_SERVICE_ACCOUNT` = hela innehållet i JSON-filen
   - `GMAIL_USER` = Gmail-adressen
   - `GMAIL_APP_PASSWORD` = applösenordet (utan mellanslag)
6. Testa: GitHub → **Actions → Bokningsmail → Run workflow**. Körningen sker sedan automatiskt var 10:e minut.

Obs: GitHub pausar schemalagda körningar om repot inte ändrats på 60 dagar. Du får då ett mail från GitHub; tryck "Enable workflow" under Actions.

## Närvaro (LOK-underlag) – TESTVERSION

Fliken **Närvaro** och knappen **Ta närvaro** på varje träningspass. Finns just nu i testversionen `https://martin89jr-png.github.io/coacher/beta/` och sparar i den riktiga databasen (samlingarna `players` och `attendance`), så det som läggs in följer med när funktionen flyttas till den vanliga appen.

1. **Publicera reglerna först:** kopiera hela `firestore.rules` till Firebase → Firestore Database → Rules → **Publish**. Annars nekas närvaron.
2. **Lägg in spelarna:** Närvaro → **Spelare** → *+ Ny spelare* eller *Importera lista* (Excel/CSV, t.ex. en export av medlemsregistret, eller rader inklistrade från Excel). Av personnummer sparas bara födelseåret och könet.
3. **På träningen:** Träningar → tryck på passet → **Ta närvaro** → bocka av spelarna → **Spara närvaro**. Ordinarie coacher (och ersättare) är förvalda som ledare.
4. **Underlag:** Närvaro → välj grupp och termin → **Excel (LOK-underlag)**. Filen har flikarna *Pass*, *Närvaro per person*, en närvarolista per grupp och *Saknar närvaro*.

Appen kontrollerar RF:s grundkrav för LOK-stöd per pass: minst 1 ledare, minst 3 deltagare som fyller 7–25 år under året och minst 45 minuter. Kontrollera alltid mot RF:s och kommunens aktuella regler.
Närvaron förs inte över automatiskt till Idrottsarenan (det kräver en godkänd systemintegration med RF); Excel-filen är underlaget för registreringen där.
