# Coacher på tävlingar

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
2. Under **Sign-in method**, välj **Email/Password**, slå på den och slå även på **Email link (passwordless sign-in)**. Spara.
   Det här är huvudinloggningen och fungerar med alla mailadresser, även klubbadresser som inte är Google-konton.
3. Valfritt: lägg till **Google** som ytterligare inloggningssätt för dem som har Gmail.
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
1. Öppna sidan, skriv din mailadress, klicka på länken i mailet du får och gå till fliken **Admin**.
2. **Läs in backup** och välj filen `coacher-data.json`, som du har fått separat. Lägg den aldrig i det publika repot, eftersom den innehåller kontaktuppgifter.
3. Gå till **Tävlingar → Vem är du?** och välj *Martin A*.
4. Under **Admin → Behöriga** lägger du till tränarnas mailadresser, med rollen Coach. Valfri mailadress fungerar.

## Behörigheter

| Roll | Kan |
|---|---|
| **Coach** | Se allt, lägga till och ändra tävlingar, skapa och redigera sin egen profil, anmäla sig själv |
| **Admin** | Allt ovan, plus ändra andras anmälningar och profiler, ta bort tävlingar och coacher, hantera behöriga, ta backup |

## Så loggar man in
Man skriver sin mailadress och får ett mail med en inloggningslänk. Ingen behöver något lösenord. Man förblir inloggad på enheten tills man trycker **Logga ut**.
Mailet kommer från `noreply@<projekt>.firebaseapp.com`, så be tränarna titta i skräpposten första gången.

Den som inte står på listan över behöriga kan logga in men ser ingenting.
Reglerna kontrolleras av Googles servrar, så de går inte att kringgå från webbläsaren.

## Backup
Under **Admin → Ladda ner backup** sparas all data som en fil. Ta en backup då och då.
