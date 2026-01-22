# 🎯 Bibliotekets Årshjul - FERDIG VERSJON

## ✅ Alt er klart - følg bare disse stegene !

---

## STEG 1: Supabase Setup (10 minutter)

### A. Opprett Supabase-konto
1. Gå til [supabase.com](https://supabase.com)
2. Sign up with GitHub
3. Create new project:
   - Name: `bibliotek-arshjul`
   - Database Password: (skriv ned!)
   - Region: Europe West (Frankfurt)
   - Pricing: FREE
4. Vent 2 minutter mens den settes opp

### B. Kjør SQL-script
1. Klikk **SQL Editor** (venstre meny)
2. Klikk **"+ New query"**
3. Kopier og lim inn denne koden:

```sql
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS settings CASCADE;

CREATE TABLE events (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  month INTEGER NOT NULL,
  week INTEGER,
  responsible TEXT,
  status TEXT DEFAULT 'planlagt',
  event_type TEXT DEFAULT 'enkelt',
  start_date DATE,
  end_date DATE,
  start_time TIME,
  end_time TIME,
  created_by TEXT,
  updated_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notifications (
  id BIGSERIAL PRIMARY KEY,
  user_name TEXT NOT NULL,
  action TEXT NOT NULL,
  event_title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all" ON events FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON notifications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON settings FOR ALL USING (true) WITH CHECK (true);
```

4. Klikk **RUN** ▶️
5. Du skal se: "Success. No rows returned" ✅

### C. Kopier API-nøkler
1. Klikk **Settings** (nederst i venstre meny)
2. Klikk **API**
3. Kopier disse to:
   - **Project URL:** `https://xxxxx.supabase.co`
   - **anon public key:** `sb_publishable_...` (lang nøkkel)

**SKRIV NED BEGGE - du trenger dem straks!**

---

## STEG 2: GitHub (5 minutter)

### A. Last opp til GitHub
1. Åpne GitHub Desktop
2. File → Add Local Repository
3. Velg denne `bibliotek-arshjul-CLEAN` mappen
4. Klikk "Create Repository"
5. Commit: "Initial commit"
6. Klikk "Publish Repository"
   - Navn: `bibliotek-arshjul`
   - Public eller Private (ditt valg)
7. Klikk "Publish"

---

## STEG 3: Vercel Deploy (5 minutter)

### A. Import til Vercel
1. Gå til [vercel.com](https://vercel.com)
2. Sign in with GitHub
3. Klikk "Add New..." → "Project"
4. Find `bibliotek-arshjul`
5. Klikk "Import"

### B. VIKTIG: Legg til miljøvariabler FØR deploy!

**Klikk "Environment Variables" før du deployer:**

Variabel 1:
- Key: `REACT_APP_SUPABASE_URL`
- Value: (din Project URL fra Supabase)
- Environments: ✅ Production ✅ Preview ✅ Development

Variabel 2:
- Key: `REACT_APP_SUPABASE_ANON_KEY`
- Value: (din anon public key fra Supabase)
- Environments: ✅ Production ✅ Preview ✅ Development

### C. Deploy!
1. Klikk **"Deploy"**
2. Vent 3-4 minutter
3. Du får en URL: `https://bibliotek-arshjul.vercel.app`

---

## STEG 4: TEST! 🎉

1. Åpne Vercel-URLen
2. Skriv inn navnet ditt
3. Klikk på Januar
4. Legg til et test-arrangement
5. **Refresh siden (F5)**
6. **Er arrangementet fortsatt der?** ✅

---

## ❓ Feilsøking

### "Kunne ikke laste data"
→ Miljøvariablene er ikke satt riktig i Vercel
→ Sjekk at du skrev dem riktig (ingen mellomrom!)

### Build feiler
→ Sjekk at alle filer er i GitHub
→ Gå til github.com/dinbruker/bibliotek-arshjul
→ Skal se: package.json, src/, public/

### Data lagres ikke
→ SQL-scriptet ikke kjørt riktig
→ Gå til Supabase → Table Editor
→ Skal se: events, notifications, settings

---

## 🎊 Gratulerer!

Du har nå en fullverdig web-app med:
- ✅ Ekte database
- ✅ Team-deling
- ✅ Automatisk backup
- ✅ Gratis hosting

**Send URLen til teamet og dere er i gang!** 🚀
