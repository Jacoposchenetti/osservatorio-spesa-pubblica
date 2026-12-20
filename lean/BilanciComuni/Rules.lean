/-!
# BilanciComuni.Rules
Formalizzazione in Lean 4 delle identità contabili e dei vincoli di finanza pubblica
(TUEL D.Lgs. 267/2000 e armonizzazione contabile D.Lgs. 118/2011) sui flussi SIOPE comunali.

Tutti gli importi sono espressi in **centesimi di euro** (`Int`), eliminando ogni errore
di arrotondamento in virgola mobile.
-/

namespace BilanciComuni

/-- Sintesi contabile SIOPE (anno chiuso) di un comune italiano, in centesimi di euro. -/
structure BilancioSiope where
  istat            : String
  ente             : String
  provincia        : String
  anno             : Nat
  totEntrate       : Int
  totUscite        : Int
  saldoCassa       : Int
  eCorrenti        : Int  -- Titoli I + II + III Entrate
  uCorrenti        : Int  -- Titolo I Spese
  uRimbPrestiti    : Int  -- Titolo IV Spese (Rimborso prestiti)
  interessiPassivi : Int  -- Macroaggregato U.1.07 (Interessi passivi)
  eAnticip         : Int  -- Titolo VII Entrate (Anticipazioni da istituto tesoriere)
  uAnticip         : Int  -- Titolo V Spese (Chiusura anticipazioni tesoreria)
  ePartiteGiro     : Int  -- Titolo IX Entrate (Servizi per conto terzi e partite di giro)
  uPartiteGiro     : Int  -- Titolo VII Spese (Servizi per conto terzi e partite di giro)
  deriving Repr

/-- Identità di quadratura del saldo di cassa: Entrate - Uscite = Saldo di cassa. -/
def quadraturaSaldoCassa (b : BilancioSiope) : Prop :=
  b.totEntrate - b.totUscite = b.saldoCassa

/-- Art. 222 TUEL / Parametro di deficitarietà strutturale:
    le anticipazioni di tesoreria incassate nell'esercizio devono essere integralmente restituite. -/
def anticipazioniRestituite (b : BilancioSiope) : Prop :=
  b.eAnticip ≤ b.uAnticip

/-- Equilibrio di cassa di parte corrente:
    le entrate correnti (Titoli I-III) coprono spese correnti (Titolo I) + rimborso prestiti (Titolo IV). -/
def equilibrioCassaCorrente (b : BilancioSiope) : Prop :=
  b.uCorrenti + b.uRimbPrestiti ≤ b.eCorrenti

/-- Art. 204 TUEL (proxy di cassa):
    gli interessi passivi non superano il 10% delle entrate correnti dei primi tre titoli. -/
def limiteInteressiArt204 (b : BilancioSiope) : Prop :=
  b.interessiPassivi * 10 ≤ b.eCorrenti

/-- D.Lgs. 118/2011 (Partite di giro / Servizi per conto terzi):
    lo scarto tra E9 e U7 non supera il 5% della maggiore delle due poste. -/
def partiteGiroEntro5Pct (b : BilancioSiope) : Prop :=
  let diff := Int.natAbs (b.ePartiteGiro - b.uPartiteGiro)
  let base := max (Int.natAbs b.ePartiteGiro) (Int.natAbs b.uPartiteGiro)
  diff * 100 ≤ 5 * base

/-- Monotonicità di una serie cumulata mensile SIOPE: il cumulato al mese t+1 non può scendere sotto t. -/
def serieCumulataMonotona (vMese1 vMese2 : Int) : Prop :=
  vMese1 ≤ vMese2

/-- D.Lgs. 118/2011 (Chiarezza e Piano dei Conti Integrato SIOPE+):
    la quota di beni/servizi "n.a.c." (U103...999) resta sotto il 20% della spesa corrente U1
    e non si registrano buchi contabili a zero su tutte le voci essenziali (rifiuti, utenze, manutenzioni). -/
def classificazioneSiopeTrasparente (u1 nacU103 rifiuti utenze manutenzioni : Int) : Prop :=
  nacU103 * 100 < 20 * u1 ∧ (rifiuti > 0 ∨ utenze > 0 ∨ manutenzioni > 0)

theorem violazione_trasparenza_nac {u1 nacU103 rifiuti utenze manutenzioni : Int}
    (h : 20 * u1 ≤ nacU103 * 100) :
    ¬ classificazioneSiopeTrasparente u1 nacU103 rifiuti utenze manutenzioni := by
  intro hok
  unfold classificazioneSiopeTrasparente at hok
  omega

theorem violazione_buco_voci_essenziali {u1 nacU103 : Int} :
    ¬ classificazioneSiopeTrasparente u1 nacU103 0 0 0 := by
  intro hok
  unfold classificazioneSiopeTrasparente at hok
  omega

/-- Coerenza cross-fonte ANAC BDNCP vs SIOPE:
    una singola aggiudicazione (o anomalia ANAC) non supera l'intera spesa annua di cassa SIOPE del Comune. -/
def aggiudicazioneAnacEntroBilancio (importoAnacCents spesaAnnuaSiopeCents : Int) : Prop :=
  importoAnacCents ≤ spesaAnnuaSiopeCents

theorem violazione_anac_oltre_bilancio {anac siope : Int} (h : siope < anac) :
    ¬ aggiudicazioneAnacEntroBilancio anac siope := by
  intro hok
  unfold aggiudicazioneAnacEntroBilancio at hok
  omega

-- Teoremi strutturali generali
theorem violazione_anticipazioni {b : BilancioSiope} (h : b.uAnticip < b.eAnticip) :
    ¬ anticipazioniRestituite b := by
  intro hok
  unfold anticipazioniRestituite at hok
  omega

theorem violazione_equilibrio_corrente {b : BilancioSiope} (h : b.eCorrenti < b.uCorrenti + b.uRimbPrestiti) :
    ¬ equilibrioCassaCorrente b := by
  intro hok
  unfold equilibrioCassaCorrente at hok
  omega

theorem violazione_art204 {b : BilancioSiope} (h : b.eCorrenti < b.interessiPassivi * 10) :
    ¬ limiteInteressiArt204 b := by
  intro hok
  unfold limiteInteressiArt204 at hok
  omega

theorem violazione_monotonicita {v1 v2 : Int} (h : v2 < v1) :
    ¬ serieCumulataMonotona v1 v2 := by
  intro hok
  unfold serieCumulataMonotona at hok
  omega

end BilanciComuni
