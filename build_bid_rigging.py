"""
Builds app/bid_rigging.js (window.ANAC_BID_RIGGING):
OECD / AGCM Competition & Bid-Rigging Screens on ANAC BDNCP Open Data (2019-2026):
  - Joins all 10 ANAC `partecipanti` archives (historical + 2026 monthly) with
    `aggiudicatari`, `aggiudicazioni` (winning discounts & offers), and 93 monthly `cig` ZIPs.
  - Strict anti-false-positive methodology:
      * Excludes direct awards, Consip/AQ conventions, in-house awards, and multi-winner CIGs.
      * Excludes joint-bid partners (MANDANTE, IMPRESA AUSILIARIA, CONSORZIATA, PROGETTISTA,
        COOPTATA, SUBAPPALTATORE) and STAZIONE APPALTANTE entries so RTI/consortium partners
        are NEVER mistaken for competing bidders.
      * Keeps ONLY competitive multi-bidder tenders (n_bidders >= 2, n_winners == 1, >= EUR 40k).
  - 4 forensic screens:
      1. Cover-Bidding / Asymmetric Co-Bidding pairs ("Coppie Spalla" sullo stesso ente):
         pairs (E, Winner W, Rival L) meeting >= 6 times on small/medium-N competitive tenders
         (<= 15 bidders) where W wins >= 80% and L wins <= 10% (with avg winning discount).
      2. Bid Rotation / Turn-Taking pairs ("Rotazione tra Concorrenti"):
         pairs (E, A, B) meeting >= 6 times on the same entity where BOTH win >= 3 times
         and together capture >= 75% of shared competitive tenders.
      3. Anomalous Win Rate ("Tasso di Vittoria Anomalo"):
         legal entities entering >= 10 competitive tenders (avg >= 2 bidders) with win rate >= 65%
         and observed/expected win ratio >= 2.0x (expected = mean(1 / k_i), exact binomial p < 0.001).
      4. Contracting-Authority Competition Profile & Regional Benchmark (20 regions).
  - 100% GDPR-compliant: ONLY 11-digit legal entities (P.IVA); ZERO natural-person CFs or names!
"""
import csv
import glob
import io
import json
import math
import os
import re
import time
import zipfile
from collections import Counter, defaultdict

from entity_taxonomy import classify_granular, load_reference_maps

csv.field_size_limit(10**8)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ANAC_DIR = os.path.join(BASE_DIR, "data", "anac_bdncp")
APP_DIR = os.path.join(BASE_DIR, "app")
t0 = time.time()

CF16_RE = re.compile(r"\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b")
NON_COMP_PROC_RE = re.compile(
    r"AFFIDAMENTO DIRETTO|ADESIONE|CONVENZION|ACCORDO QUADRO|IN HOUSE|IN ECONOMIA.*DIRETTO|"
    r"SISTEMA DINAMICO|CONFRONTO COMPETITIVO IN ADESIONE",
    re.I,
)
NON_BIDDER_ROLE_RE = re.compile(
    r"MANDANT|AUSILIARI|CONSORZIAT|ASSOCIAT|PROGETTIST|COOPTAT|SUBAPPALT",
    re.I,
)
NON_LEGAL_TIPO_RE = re.compile(
    r"DITT[AE]\s+INDIVIDUAL|PERSONA\s+FISICA|STAZIONE\s+APPALTANTE|PROFESSIONISTA\s+SINGOLO",
    re.I,
)


def is_valid_piva(cf):
    return len(cf) == 11 and cf.isdigit() and cf != "00000000000"


def parse_float(v):
    if not v:
        return None
    try:
        return float(v.replace(",", "."))
    except Exception:
        return None


def norm_reg_anac(sez):
    s = (sez or "").upper().replace("SEZIONE REGIONALE", "").replace("SEZIONE PROVINCIALE", "").strip()
    if "VALLE D" in s or "AOSTA" in s:
        return "VALLE D'AOSTA"
    if "TRENTO" in s or "BOLZANO" in s or "TRENTINO" in s:
        return "TRENTINO-ALTO ADIGE"
    if "FRIULI" in s:
        return "FRIULI-VENEZIA GIULIA"
    if "EMILIA" in s:
        return "EMILIA-ROMAGNA"
    if "CENTRALE" in s or not s:
        return "NAZIONALE / CENTRALE"
    return s


def iter_csv_zip_rows(path):
    with zipfile.ZipFile(path) as z:
        mems = [n for n in z.namelist() if n.lower().endswith(".csv")]
        if not mems:
            return
        with z.open(mems[0]) as f:
            txt = io.TextIOWrapper(f, encoding="utf-8", errors="replace", newline="")
            first = txt.readline()
            if not first:
                return
            sep = ";" if first.count(";") >= first.count(",") else ","
            header = [c.strip().strip('"') for c in next(csv.reader([first], delimiter=sep))]
            yield header
            for row in csv.reader(txt, delimiter=sep):
                if row:
                    yield row


def clean_legal_name(name, piva):
    s = re.sub(r"\s+", " ", (name or "").strip())
    s = CF16_RE.sub("", s).strip()
    return (s[:72] if s else f"P.IVA {piva}")


def binom_sf(k, n, p):
    """Upper-tail P(X >= k) for Binomial(n, p) via log-gamma (no scipy dependency for CI)."""
    if p <= 0.0:
        return 0.0 if k > 0 else 1.0
    if p >= 1.0:
        return 1.0
    if k <= 0:
        return 1.0
    if k > n:
        return 0.0
    lg_n1 = math.lgamma(n + 1)
    lp = math.log(p)
    lq = math.log(1.0 - p)
    tot = 0.0
    for i in range(k, n + 1):
        term = lg_n1 - math.lgamma(i + 1) - math.lgamma(n - i + 1) + i * lp + (n - i) * lq
        if term > -700:
            tot += math.exp(term)
    return min(1.0, tot)


print("[1/5] Loading reference entity maps + aggiudicazioni + aggiudicatari...", flush=True)
ipa_map, anac_sa_map = load_reference_maps(BASE_DIR)
comuni_cf = {}
with open(os.path.join(APP_DIR, "data.js"), encoding="utf-8") as _f:
    _d = json.loads(_f.read().split("=", 1)[1].strip().rstrip(";"))
    for _m in _d.get("comuni", []):
        _cf = str(_m.get("cf", "")).strip().upper()
        if _cf:
            comuni_cf[_cf] = _m
            if _cf.isdigit():
                comuni_cf[_cf.zfill(11)] = _m

# 1A. Stream aggiudicazioni: cig -> (imp_agg, ribasso, n_off_amm)
agg_files = []
if os.path.exists(os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip")):
    agg_files.append(os.path.join(ANAC_DIR, "aggiudicazioni_csv.zip"))
agg_files += sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicazioni_csv.zip")))

agg_info = {}  # cig -> (imp_agg, ribasso_or_none)
for zp in agg_files:
    for idx, row in enumerate(iter_csv_zip_rows(zp)):
        if idx == 0:
            ci = {c.lower(): i for i, c in enumerate(row)}
            ic = ci.get("cig", -1)
            iimp = ci.get("importo_aggiudicazione", -1)
            irib = ci.get("ribasso_aggiudicazione", -1)
            continue
        rl = len(row)
        if ic < 0 or ic >= rl:
            continue
        cig = row[ic].strip()
        if not cig:
            continue
        imp = parse_float(row[iimp]) if 0 <= iimp < rl else None
        rib = parse_float(row[irib]) if 0 <= irib < rl else None
        if rib is not None and (rib < -5.0 or rib > 99.0):
            rib = None
        if cig not in agg_info or (imp and (agg_info[cig][0] or 0) == 0):
            agg_info[cig] = (imp or 0.0, rib)
print(f"  aggiudicazioni loaded: {len(agg_info):,} CIGs ({time.time()-t0:.1f}s)", flush=True)

# 1B. Stream aggiudicatari: cig -> single-winner 11-digit P.IVA (or None if multi/personal)
agi_files = []
if os.path.exists(os.path.join(ANAC_DIR, "aggiudicatari_csv.zip")):
    agi_files.append(os.path.join(ANAC_DIR, "aggiudicatari_csv.zip"))
agi_files += sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-aggiudicatari_csv.zip")))

# Track per CIG: set of lead winner P.IVAs + flag if non-legal winner exists
cig_winner_piva = {}   # cig -> piva str, or "" if invalid/multi-winner
piva_names = {}        # piva -> legal entity name
personal_pivas = set() # safeguard if any 11-digit CF is ever tagged DITTA INDIVIDUALE

for zp in agi_files:
    for idx, row in enumerate(iter_csv_zip_rows(zp)):
        if idx == 0:
            ci = {c.lower(): i for i, c in enumerate(row)}
            ic = ci.get("cig", -1)
            icf = ci.get("codice_fiscale", -1)
            iden = ci.get("denominazione", -1)
            iru = ci.get("ruolo", -1)
            itp = ci.get("tipo_soggetto", -1)
            continue
        rl = len(row)
        if ic < 0 or ic >= rl or icf < 0 or icf >= rl:
            continue
        cig = row[ic].strip()
        cf = row[icf].strip().upper()
        if not cig or not cf:
            continue
        ru = row[iru].strip() if 0 <= iru < rl else ""
        tp = row[itp].strip() if 0 <= itp < rl else ""
        # Skip RTI mandanti / ausiliarie as separate winners so RTI = 1 lead winner
        if ru and NON_BIDDER_ROLE_RE.search(ru):
            continue
        if tp and NON_LEGAL_TIPO_RE.search(tp):
            cig_winner_piva[cig] = ""
            if is_valid_piva(cf):
                personal_pivas.add(cf)
            continue
        if not is_valid_piva(cf):
            cig_winner_piva[cig] = ""
            continue
        prev = cig_winner_piva.get(cig)
        if prev is None:
            cig_winner_piva[cig] = cf
        elif prev != cf:
            # Multiple distinct winners on same CIG (multi-lot/AQ) -> mark invalid for 1-winner race
            cig_winner_piva[cig] = ""
        if cf not in piva_names and 0 <= iden < rl and row[iden].strip():
            piva_names[cf] = clean_legal_name(row[iden], cf)

single_winner_cigs = {c: w for c, w in cig_winner_piva.items() if w and w not in personal_pivas}
del cig_winner_piva
print(f"  single-winner legal-entity CIGs: {len(single_winner_cigs):,} ({time.time()-t0:.1f}s)", flush=True)

# 2. Stream 93 monthly CIG ZIPs (2019-2026) -> filter to competitive procedures >= 40k with single legal winner
print("[2/5] Streaming 93 CIG archives (2019-2026) to identify competitive tenders >= EUR 40k...", flush=True)
cig_files = sorted(glob.glob(os.path.join(ANAC_DIR, "cig_csv_*.zip"))) + sorted(
    glob.glob(os.path.join(ANAC_DIR, "2026*01-cig_csv.zip"))
)
# cig -> (cf_sa, year, imp, reg, sa_name, obj_short)
comp_cigs = {}
sa_meta = {}  # cf_sa -> [name, reg]
tot_cig_scanned = 0
for zp in cig_files:
    for idx, row in enumerate(iter_csv_zip_rows(zp)):
        if idx == 0:
            ci = {c.lower(): i for i, c in enumerate(row)}
            ic = ci.get("cig", -1)
            isa = ci.get("cf_amministrazione_appaltante", -1)
            inam = ci.get("denominazione_amministrazione_appaltante", -1)
            iimp = ci.get("importo_complessivo_gara", -1)
            ilotto = ci.get("importo_lotto", -1)
            iproc = ci.get("tipo_scelta_contraente", -1)
            ianno = ci.get("anno_pubblicazione", -1)
            isez = ci.get("sezione_regionale", -1)
            iobj = ci.get("oggetto_gara", ci.get("oggetto_lotto", -1))
            continue
        rl = len(row)
        if ic < 0 or ic >= rl:
            continue
        tot_cig_scanned += 1
        cig = row[ic].strip()
        if cig not in single_winner_cigs:
            continue
        proc = row[iproc].strip() if 0 <= iproc < rl else ""
        if proc and NON_COMP_PROC_RE.search(proc):
            continue
        yr = 0
        if 0 <= ianno < rl and row[ianno].strip()[:4].isdigit():
            yr = int(row[ianno].strip()[:4])
        if yr < 2019 or yr > 2026:
            continue
        imp_l = parse_float(row[ilotto]) if 0 <= ilotto < rl else None
        imp_g = parse_float(row[iimp]) if 0 <= iimp < rl else None
        imp_a = agg_info[cig][0] if cig in agg_info else 0.0
        imp = imp_a if (imp_a and imp_a >= 1000) else (imp_l if (imp_l and imp_l >= 1000) else (imp_g or 0.0))
        # Filter meaningful competitive contracts (>= 40k, <= 2B sanity cap)
        if imp < 40000.0 or imp > 2e9:
            continue
        cf_sa = row[isa].strip().upper() if 0 <= isa < rl else ""
        if not cf_sa or CF16_RE.search(cf_sa):
            continue
        reg = norm_reg_anac(row[isez] if 0 <= isez < rl else "")
        sa_nm = row[inam].strip() if 0 <= inam < rl else ""
        if cf_sa not in sa_meta and sa_nm:
            sa_meta[cf_sa] = [clean_legal_name(sa_nm, cf_sa), reg]
        obj = (row[iobj].strip()[:80] if 0 <= iobj < rl else "")
        obj = CF16_RE.sub("", obj)
        comp_cigs[cig] = (cf_sa, yr, imp, reg, obj)

print(f"  scanned {tot_cig_scanned:,} CIG rows -> {len(comp_cigs):,} eligible competitive tenders >= EUR 40k ({time.time()-t0:.1f}s)", flush=True)

# 3. Stream all 10 partecipanti ZIPs -> map cig -> set of independent legal-entity bidders
print("[3/5] Streaming all 10 ANAC partecipanti archives (excluding RTI mandanti/ausiliarie & personal CFs)...", flush=True)
part_files = []
if os.path.exists(os.path.join(ANAC_DIR, "partecipanti_csv.zip")):
    part_files.append(os.path.join(ANAC_DIR, "partecipanti_csv.zip"))
part_files += sorted(glob.glob(os.path.join(ANAC_DIR, "2026*01-partecipanti_csv.zip")))

cig_bidders = defaultdict(set)    # cig -> set of independent 11-digit P.IVA
cig_total_bids = defaultdict(int) # cig -> count including non-legal independent bidders (for accurate k!)
cig_seen_raw = defaultdict(set)   # dedup across historical + monthly overlaps
tot_part_rows = 0
matched_part_rows = 0

for zp in part_files:
    for idx, row in enumerate(iter_csv_zip_rows(zp)):
        if idx == 0:
            ci = {c.lower(): i for i, c in enumerate(row)}
            ic = ci.get("cig", -1)
            iru = ci.get("ruolo", -1)
            icf = ci.get("codice_fiscale", -1)
            iden = ci.get("denominazione", -1)
            itp = ci.get("tipo_soggetto", -1)
            continue
        rl = len(row)
        if ic < 0 or ic >= rl or icf < 0 or icf >= rl:
            continue
        tot_part_rows += 1
        cig = row[ic].strip()
        info = comp_cigs.get(cig)
        if info is None:
            continue
        cf = row[icf].strip().upper()
        if not cf or cf == info[0]:  # exclude contracting authority itself
            continue
        ru = row[iru].strip() if 0 <= iru < rl else ""
        tp = row[itp].strip() if 0 <= itp < rl else ""
        # Exclude RTI mandanti, ausiliarie, consorziate esecutrici, progettisti, cooptate, subappaltatori
        if ru and NON_BIDDER_ROLE_RE.search(ru):
            continue
        if tp and "STAZIONE APPALTANTE" in tp.upper():
            continue
        matched_part_rows += 1
        # Deduplicate across historical & 2026 monthly files
        seen_s = cig_seen_raw[cig]
        if cf in seen_s:
            continue
        seen_s.add(cf)
        cig_total_bids[cig] += 1
        if tp and NON_LEGAL_TIPO_RE.search(tp):
            if is_valid_piva(cf):
                personal_pivas.add(cf)
            continue
        if not is_valid_piva(cf) or cf in personal_pivas:
            continue
        cig_bidders[cig].add(cf)
        if cf not in piva_names and 0 <= iden < rl and row[iden].strip():
            piva_names[cf] = clean_legal_name(row[iden], cf)

del cig_seen_raw
print(f"  streamed {tot_part_rows:,} bidder rows ({matched_part_rows:,} on eligible tenders) -> {len(cig_bidders):,} CIGs with bidders ({time.time()-t0:.1f}s)", flush=True)

# 4. Compute OECD/AGCM Bid-Rigging & Competition Screens
print("[4/5] Computing OECD/AGCM screens (Cover Bidding, Bid Rotation, Anomalous Win Rate, Entity & Regional profiles)...", flush=True)

# Filter to multi-bidder tenders where winner is among legal bidders (or add winner to bidder set if missing from partecipanti)
valid_multi_cigs = 0
total_multi_eur = 0.0
sum_k = 0
low_rib_cnt = 0
rib_cnt = 0
k_hist = Counter()  # 2, 3, 4, 5, 6-10, 11+

# Pairwise stats per (cf_sa, p1, p2) where p1 < p2: [co, w1, w2, tot_eur, rib_sum, rib_n, k_sum, sample_cigs_list]
pair_stats = {}
# Firm win-rate stats: piva -> [n_bids, n_wins, exp_wins, tot_win_eur, rib_sum, rib_n, k_sum, sa_wins_Counter, sample_cigs]
firm_bids = defaultdict(int)
firm_wins = defaultdict(int)
firm_exp = defaultdict(float)
firm_eur = defaultdict(float)
firm_rib_s = defaultdict(float)
firm_rib_n = defaultdict(int)
firm_k_s = defaultdict(int)
firm_sa_wins = defaultdict(Counter)
firm_cigs = defaultdict(list)

# Entity competition stats: cf_sa -> [n_comp, tot_eur, k_sum, rib_sum, rib_n, low_rib_n, unique_winners_set]
sa_comp = defaultdict(lambda: [0, 0.0, 0, 0.0, 0, 0])
sa_winners = defaultdict(set)
# Regional stats: reg -> [n_comp, tot_eur, k_sum, low_rib_n, rib_n]
reg_comp = defaultdict(lambda: [0, 0.0, 0, 0, 0])

for cig, bidders in cig_bidders.items():
    w = single_winner_cigs.get(cig)
    if not w or w in personal_pivas:
        continue
    # Ensure winner is counted in bidders if participants table omitted winner row
    if w not in bidders:
        bidders.add(w)
    k_legal = len(bidders)
    k_tot = max(k_legal, cig_total_bids.get(cig, k_legal))
    if k_tot < 2 or k_legal < 2:
        continue

    cf_sa, yr, imp, reg, obj = comp_cigs[cig]
    rib = agg_info[cig][1] if cig in agg_info else None

    valid_multi_cigs += 1
    total_multi_eur += imp
    sum_k += k_tot
    if k_tot <= 5:
        k_hist[str(k_tot)] += 1
    elif k_tot <= 10:
        k_hist["6-10"] += 1
    else:
        k_hist["11+"] += 1

    sc = sa_comp[cf_sa]
    sc[0] += 1
    sc[1] += imp
    sc[2] += k_tot
    sa_winners[cf_sa].add(w)

    rc = reg_comp[reg]
    rc[0] += 1
    rc[1] += imp
    rc[2] += k_tot

    if rib is not None:
        rib_cnt += 1
        sc[3] += rib
        sc[4] += 1
        rc[4] += 1
        if rib <= 3.0:
            low_rib_cnt += 1
            sc[5] += 1
            rc[3] += 1

    # Firm win-rate stats (cap at <= 100 bidders for clean expectation)
    inv_k = 1.0 / k_tot
    for p in bidders:
        firm_bids[p] += 1
        firm_exp[p] += inv_k
        firm_k_s[p] += k_tot
    firm_wins[w] += 1
    firm_eur[w] += imp
    firm_sa_wins[w][cf_sa] += 1
    if len(firm_cigs[w]) < 4:
        firm_cigs[w].append(cig)
    if rib is not None:
        firm_rib_s[w] += rib
        firm_rib_n[w] += 1

    # Pairwise co-bidding only on small/medium-N competitive tenders (2 <= k_tot <= 15)
    # (Cartels operate in small-N races; mega-open tenders with 50+ bidders are excluded)
    if k_tot <= 15 and k_legal <= 15:
        blist = sorted(bidders)
        nb = len(blist)
        for i in range(nb):
            p1 = blist[i]
            for j in range(i + 1, nb):
                p2 = blist[j]
                pk = (cf_sa, p1, p2)
                st = pair_stats.get(pk)
                if st is None:
                    st = [0, 0, 0, 0.0, 0.0, 0, 0, []]
                    pair_stats[pk] = st
                st[0] += 1
                if w == p1:
                    st[1] += 1
                elif w == p2:
                    st[2] += 1
                st[3] += imp
                if rib is not None:
                    st[4] += rib
                    st[5] += 1
                st[6] += k_tot
                if len(st[7]) < 4:
                    st[7].append(cig)

print(f"  valid multi-bidder competitive tenders: {valid_multi_cigs:,} (EUR {total_multi_eur/1e9:.2f}B, avg k={sum_k/max(valid_multi_cigs,1):.2f}), pairs={len(pair_stats):,} ({time.time()-t0:.1f}s)", flush=True)


_resolve_cache = {}

def resolve_entity(cf_sa):
    hit = _resolve_cache.get(cf_sa)
    if hit is not None:
        return hit
    name, reg = sa_meta.get(cf_sa, [f"Ente {cf_sa}", "NAZIONALE / CENTRALE"])
    if cf_sa in comuni_cf:
        cm = comuni_cf[cf_sa]
        name = f"COMUNE DI {cm['ente']}"
        reg = cm["reg"]
        res = (name, reg, "LOCALI", "Comuni")
    else:
        grp, sub, lbl = classify_granular(cf_sa, name, "", comuni_cf, ipa_map, anac_sa_map)
        res = (name[:68], reg, grp, lbl)
    _resolve_cache[cf_sa] = res
    return res


# Extract Screen 1: Cover-Bidding / Asymmetric Co-Bidding pairs
cover_all = []
rot_all = []
sa_cover_cnt = Counter()
sa_rot_cnt = Counter()
reg_cover_cnt = Counter()
reg_rot_cnt = Counter()

for (cf_sa, p1, p2), st in pair_stats.items():
    co, w1, w2, eur, rsum, rn, ksum, cigs = st
    if co < 6:
        continue
    avg_rib = round(rsum / rn, 2) if rn > 0 else None
    avg_k = round(ksum / co, 1)

    # Check Cover-Bidding (Asymmetric): one wins >= 80% of shared races, the other <= 10% (max 1 win)
    if w1 >= 5 and (w1 / co) >= 0.80 and w2 <= max(1, int(0.10 * co)):
        sa_cover_cnt[cf_sa] += 1
        sa_n, reg, grp, lbl = resolve_entity(cf_sa)
        reg_cover_cnt[reg] += 1
        cover_all.append({
            "sa": sa_n, "saCf": cf_sa, "r": reg, "g": grp, "t": lbl,
            "wP": p1, "wN": piva_names.get(p1, f"P.IVA {p1}"),
            "lP": p2, "lN": piva_names.get(p2, f"P.IVA {p2}"),
            "co": co, "wW": w1, "lW": w2,
            "wPct": round(100.0 * w1 / co, 1),
            "eur": round(eur), "rib": avg_rib, "k": avg_k, "cigs": cigs,
        })
    elif w2 >= 5 and (w2 / co) >= 0.80 and w1 <= max(1, int(0.10 * co)):
        sa_cover_cnt[cf_sa] += 1
        sa_n, reg, grp, lbl = resolve_entity(cf_sa)
        reg_cover_cnt[reg] += 1
        cover_all.append({
            "sa": sa_n, "saCf": cf_sa, "r": reg, "g": grp, "t": lbl,
            "wP": p2, "wN": piva_names.get(p2, f"P.IVA {p2}"),
            "lP": p1, "lN": piva_names.get(p1, f"P.IVA {p1}"),
            "co": co, "wW": w2, "lW": w1,
            "wPct": round(100.0 * w2 / co, 1),
            "eur": round(eur), "rib": avg_rib, "k": avg_k, "cigs": cigs,
        })
    # Check Bid Rotation (Turn-Taking): both win >= 3 times AND together take >= 75% of shared races
    elif min(w1, w2) >= 3 and ((w1 + w2) / co) >= 0.75:
        sa_rot_cnt[cf_sa] += 1
        sa_n, reg, grp, lbl = resolve_entity(cf_sa)
        reg_rot_cnt[reg] += 1
        rot_all.append({
            "sa": sa_n, "saCf": cf_sa, "r": reg, "g": grp, "t": lbl,
            "aP": p1, "aN": piva_names.get(p1, f"P.IVA {p1}"), "aW": w1,
            "bP": p2, "bN": piva_names.get(p2, f"P.IVA {p2}"), "bW": w2,
            "co": co, "shPct": round(100.0 * (w1 + w2) / co, 1),
            "eur": round(eur), "rib": avg_rib, "k": avg_k, "cigs": cigs,
        })

# Sort Cover Bidding by (co * low-discount boost, eur)
cover_all.sort(key=lambda x: (-x["co"], -(1 if (x["rib"] is not None and x["rib"] <= 5) else 0), -x["eur"]))
rot_all.sort(key=lambda x: (-x["co"], -x["shPct"], -x["eur"]))

# Extract Screen 3: Anomalous Win Rate (Legal Entities with >= 10 competitive bids, win rate >= 65%, ratio >= 2.0x, p < 0.001)
winrate_all = []
reg_winrate_cnt = Counter()
for p, nb in firm_bids.items():
    if nb < 10 or p in personal_pivas:
        continue
    nw = firm_wins.get(p, 0)
    wr = nw / nb
    if wr < 0.65:
        continue
    exp_w = firm_exp[p]
    exp_r = exp_w / nb
    if exp_r <= 0:
        continue
    ratio = wr / exp_r
    if ratio < 2.0:
        continue
    pval = binom_sf(nw, nb, min(exp_r, 0.999))
    if pval > 0.001:
        continue
    top_sa_cf, top_sa_w = firm_sa_wins[p].most_common(1)[0]
    sa_n, reg, grp, lbl = resolve_entity(top_sa_cf)
    reg_winrate_cnt[reg] += 1
    avg_rib = round(firm_rib_s[p] / firm_rib_n[p], 2) if firm_rib_n[p] > 0 else None
    winrate_all.append({
        "p": p, "n": piva_names.get(p, f"P.IVA {p}"),
        "bids": nb, "wins": nw,
        "wr": round(100.0 * wr, 1),
        "exp": round(100.0 * exp_r, 1),
        "rat": round(ratio, 2),
        "avgK": round(firm_k_s[p] / nb, 1),
        "rib": avg_rib,
        "eur": round(firm_eur[p]),
        "nEnt": len(firm_sa_wins[p]),
        "topSa": sa_n, "r": reg, "g": grp,
        "topPct": round(100.0 * top_sa_w / max(nw, 1), 1),
        "cigs": firm_cigs[p],
    })

winrate_all.sort(key=lambda x: (-x["rat"], -x["wins"], -x["eur"]))

# Extract Screen 4: Top 150 Contracting Authorities by bid-rigging screen intensity
sa_rows = []
for cf_sa, sc in sa_comp.items():
    n_c, eur, ksum, rsum, rn, low_r = sc
    cv = sa_cover_cnt.get(cf_sa, 0)
    rt = sa_rot_cnt.get(cf_sa, 0)
    if cv == 0 and rt == 0 and n_c < 25:
        continue
    if cv == 0 and rt == 0:
        continue
    sa_n, reg, grp, lbl = resolve_entity(cf_sa)
    sa_rows.append({
        "sa": sa_n, "cf": cf_sa, "r": reg, "g": grp, "t": lbl,
        "n": n_c, "eur": round(eur),
        "avgK": round(ksum / max(n_c, 1), 1),
        "avgRib": round(rsum / rn, 1) if rn > 0 else None,
        "lowRibP": round(100.0 * low_r / rn, 1) if rn > 0 else None,
        "cv": cv, "rt": rt, "totSig": cv + rt,
        "uniqW": len(sa_winners[cf_sa]),
    })
sa_rows.sort(key=lambda x: (-x["totSig"], -x["cv"], -x["eur"]))

# Regional summary (20 regions)
reg_rows = []
for reg, rc in reg_comp.items():
    n_c, eur, ksum, low_r, rn = rc
    if n_c < 50:
        continue
    reg_rows.append({
        "r": reg, "n": n_c, "eur": round(eur),
        "avgK": round(ksum / n_c, 2),
        "lowRibP": round(100.0 * low_r / rn, 1) if rn > 0 else 0.0,
        "cv": reg_cover_cnt.get(reg, 0),
        "rt": reg_rot_cnt.get(reg, 0),
        "wr": reg_winrate_cnt.get(reg, 0),
    })
reg_rows.sort(key=lambda x: (-(x["cv"] + x["rt"]), -x["n"]))

# 5. Build payload & enforce mandatory GDPR 0-CF gate
print("[5/5] Writing app/bid_rigging.js & running GDPR 0-CF gate...", flush=True)
payload = {
    "meta": {
        "source": "ANAC BDNCP Open Data (CC BY 4.0): Partecipanti (storico + mensili 2026), Aggiudicatari, Aggiudicazioni, CIG 2019-2026",
        "method": "Screen concorrenza OCSE/AGCM su gare competitive multi-offerente (>=2 offerenti indipendenti, 1 aggiudicatario persona giuridica, >= EUR 40k; esclusi affidamenti diretti, AQ/Consip e partner RTI/ausiliari).",
        "totPartRows": tot_part_rows,
        "validMultiCigs": valid_multi_cigs,
        "totalMultiEur": round(total_multi_eur),
        "avgBidders": round(sum_k / max(valid_multi_cigs, 1), 2),
        "lowRibPct": round(100.0 * low_rib_cnt / max(rib_cnt, 1), 1),
        "coverTotal": len(cover_all),
        "rotTotal": len(rot_all),
        "winrateTotal": len(winrate_all),
        "entitiesFlagged": len(sa_rows),
        "kHist": [
            {"lbl": k, "n": k_hist.get(k, 0)}
            for k in ["2", "3", "4", "5", "6-10", "11+"]
        ],
    },
    "regions": reg_rows,
    "cover": cover_all[:200],
    "rotation": rot_all[:180],
    "winrate": winrate_all[:200],
    "entities": sa_rows[:160],
}

js_text = "window.ANAC_BID_RIGGING = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"

# Mandatory GDPR 0-CF gate
cf_hits = CF16_RE.findall(js_text)
assert len(cf_hits) == 0, f"GDPR GATE FAILED! Found {len(cf_hits)} 16-char CFs: {cf_hits[:5]}"

out_path = os.path.join(APP_DIR, "bid_rigging.js")
with open(out_path, "w", encoding="utf-8") as f:
    f.write(js_text)

print(f"\n[OK] Wrote {out_path} ({os.path.getsize(out_path)/1024:.1f} KB) in {time.time()-t0:.1f}s — GDPR 0 CF verified!")
print(f"Summary:")
print(f"  Total bidder rows streamed:        {tot_part_rows:,}")
print(f"  Competitive multi-bidder CIGs:     {valid_multi_cigs:,} (EUR {total_multi_eur/1e9:.2f}B, avg {sum_k/max(valid_multi_cigs,1):.2f} bidders/tender)")
print(f"  Cover-Bidding asymmetric pairs:    {len(cover_all):,} (top 200 exported)")
print(f"  Bid-Rotation turn-taking pairs:    {len(rot_all):,} (top 180 exported)")
print(f"  Anomalous win-rate legal entities: {len(winrate_all):,} (top 200 exported)")
print(f"  Entities with signals:             {len(sa_rows):,} (top 160 exported)")
print("\nTop 5 Cover-Bidding pairs:")
for x in cover_all[:5]:
    print(f"  {x['sa'][:35]:35s} ({x['r'][:10]:10s}) | {x['wN'][:26]:26s} vs {x['lN'][:26]:26s} | {x['wW']}/{x['co']} ({x['wPct']}%) | rib={x['rib']}% | EUR {x['eur']/1e6:.2f}M")
print("\nTop 5 Bid-Rotation pairs:")
for x in rot_all[:5]:
    print(f"  {x['sa'][:35]:35s} ({x['r'][:10]:10s}) | {x['aN'][:24]:24s} ({x['aW']}) <-> {x['bN'][:24]:24s} ({x['bW']}) / {x['co']} ({x['shPct']}%) | rib={x['rib']}%")
print("\nTop 5 Anomalous Win-Rate firms:")
for x in winrate_all[:5]:
    print(f"  {x['n'][:35]:35s} | {x['wins']}/{x['bids']} ({x['wr']}% vs atteso {x['exp']}%, {x['rat']}x) | rib={x['rib']}% | top={x['topSa'][:30]} ({x['topPct']}%)")
