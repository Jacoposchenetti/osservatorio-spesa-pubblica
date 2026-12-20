/-!
# Regole contabili dei rendiconti comunali (D.Lgs. 118/2011, TUEL)

Importi in centesimi di euro, come `Int`. Ogni regola e' una `Prop` decidibile:
per un controllo rispettato si dimostra `regola dati`, per una violazione
`¬ regola dati`; in entrambi i casi la prova e' `by decide`, cioe' il kernel
rifa' il conto sugli interi.

Le regole parlano solo di coerenza aritmetica e di vincoli espliciti dei
modelli ministeriali: non dicono nulla sulla correttezza delle scritture
contabili sottostanti.
-/

namespace BilanciComuni

abbrev Cent := Int

/-- Somma di una lista di importi. -/
def somma (xs : List Cent) : Cent := xs.foldl (· + ·) 0

/-! ## Residui (quadri 2-6) -/

/-- Una riga del conto: residui iniziali `rs`, riscossi/pagati `x`,
riaccertamenti `r`, residui da esercizi precedenti `ep`. -/
structure RigaResidui where
  rs : Cent
  x  : Cent
  r  : Cent
  ep : Cent
deriving Repr

/-- `EP = RS - RR + R` (entrate) e `EP = RS - PR + R` (spese). -/
def RigaResidui.coerente (t : RigaResidui) : Prop := t.ep = t.rs - t.x + t.r

instance (t : RigaResidui) : Decidable t.coerente := by
  unfold RigaResidui.coerente; infer_instance

/-! ## Somme gerarchiche -/

/-- Un totale e' la somma delle sue parti (programmi → missione, voci → titolo...). -/
def sommaOk (totale : Cent) (parti : List Cent) : Prop := totale = somma parti

instance (t : Cent) (p : List Cent) : Decidable (sommaOk t p) := by
  unfold sommaOk; infer_instance

/-! ## Coerenza tra quadri e tra esercizi -/

/-- Lo stesso importo riportato in due punti (due quadri, o due esercizi consecutivi). -/
def concorda (a b : Cent) : Prop := a = b

instance (a b : Cent) : Decidable (concorda a b) := by
  unfold concorda; infer_instance

/-- Vincolo di non negativita' o di soglia minima. -/
def almeno (valore soglia : Cent) : Prop := soglia ≤ valore

instance (a b : Cent) : Decidable (almeno a b) := by
  unfold almeno; infer_instance

/-! ## Prospetto del risultato di amministrazione (quadro 14) -/

structure Cassa where
  fondoIniziale : Cent
  riscossioni   : Cent
  pagamenti     : Cent
  saldo         : Cent
deriving Repr

/-- Saldo di cassa al 31/12 = fondo iniziale + riscossioni - pagamenti. -/
def Cassa.ok (c : Cassa) : Prop := c.saldo = c.fondoIniziale + c.riscossioni - c.pagamenti

instance (c : Cassa) : Decidable c.ok := by unfold Cassa.ok; infer_instance

structure Risultato where
  fondoCassa      : Cent
  residuiAttivi   : Cent
  residuiPassivi  : Cent
  fpvCorrenti     : Cent
  fpvCapitale     : Cent
  risultato       : Cent
deriving Repr

/-- Risultato di amministrazione (A) = fondo cassa + residui attivi
- residui passivi - FPV di spesa. -/
def Risultato.ok (r : Risultato) : Prop :=
  r.risultato = r.fondoCassa + r.residuiAttivi - r.residuiPassivi - r.fpvCorrenti - r.fpvCapitale

instance (r : Risultato) : Decidable r.ok := by unfold Risultato.ok; infer_instance

structure Composizione where
  a : Cent  -- risultato di amministrazione
  b : Cent  -- parte accantonata
  c : Cent  -- parte vincolata
  d : Cent  -- parte destinata agli investimenti
  e : Cent  -- parte disponibile
deriving Repr

/-- `E = A - B - C - D`. Se `E < 0` e' disavanzo da ripianare. -/
def Composizione.ok (k : Composizione) : Prop := k.e = k.a - k.b - k.c - k.d

instance (k : Composizione) : Decidable k.ok := by unfold Composizione.ok; infer_instance

/-! ## Fondo crediti di dubbia esigibilita' (quadro 18) -/

structure RigaFCDE where
  a : Cent  -- residui formatisi nell'esercizio
  b : Cent  -- residui degli esercizi precedenti
  c : Cent  -- totale residui
  d : Cent  -- importo minimo del fondo
  e : Cent  -- fondo accantonato
deriving Repr

/-- `(c) = (a) + (b)`. -/
def RigaFCDE.totaleOk (f : RigaFCDE) : Prop := f.c = f.a + f.b
/-- Il fondo accantonato non e' inferiore all'importo minimo. -/
def RigaFCDE.minimoRispettato (f : RigaFCDE) : Prop := f.d ≤ f.e
/-- L'importo minimo non puo' superare i crediti a cui si riferisce. -/
def RigaFCDE.minimoAmmissibile (f : RigaFCDE) : Prop := f.d ≤ f.c

instance (f : RigaFCDE) : Decidable f.totaleOk := by unfold RigaFCDE.totaleOk; infer_instance
instance (f : RigaFCDE) : Decidable f.minimoRispettato := by unfold RigaFCDE.minimoRispettato; infer_instance
instance (f : RigaFCDE) : Decidable f.minimoAmmissibile := by unfold RigaFCDE.minimoAmmissibile; infer_instance

/-! Piccole verifiche delle definizioni. -/
example : RigaResidui.coerente ⟨100, 30, -10, 60⟩ := by decide
example : ¬ RigaResidui.coerente ⟨100, 30, -10, 61⟩ := by decide
example : sommaOk 6 [1, 2, 3] := by decide
example : ¬ (RigaFCDE.minimoAmmissibile ⟨0, 799, 799, 844, 93⟩) := by decide

end BilanciComuni
