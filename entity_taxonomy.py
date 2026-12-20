"""
Tassonomia gerarchica a 2 livelli (Macro-gruppo -> Sotto-tipologia) per tutti gli enti pubblici italiani.
Combina i codici categoria ufficiali IndicePA (Codice_Categoria), la natura giuridica ANAC BDNCP
e il matching lessicale sulla denominazione ufficiale, eliminando il calderone opaco 'Altro Ente Pubblico'.
"""
import csv
import io
import os
import zipfile

TAXONOMY = [
    {
        "id": "LOCALI",
        "label": "Enti Locali & Territorio",
        "children": [
            {"id": "COMUNE", "label": "Comuni"},
            {"id": "UNIONE_COMUNI", "label": "Unioni di Comuni & Comunità Montane"},
            {"id": "PROVINCIA", "label": "Province & Liberi Consorzi"},
            {"id": "CITTA_METR", "label": "Città Metropolitane"},
            {"id": "REGIONE", "label": "Regioni & Province Autonome"},
        ],
    },
    {
        "id": "SANITA",
        "label": "Sanità & Welfare",
        "children": [
            {"id": "ASL", "label": "ASL / AUSL / ASP / ATS"},
            {"id": "OSPEDALE", "label": "Ospedali, ASST, Policlinici & IRCCS"},
            {"id": "AGENZIA_SAN", "label": "Centrali & Agenzie Sanitarie (ESTAR, SoReSa, ARES...)"},
            {"id": "IZS", "label": "Istituti Zooprofilattici Sperimentali"},
            {"id": "ASP_IPAB", "label": "ASP, IPAB, Case di Riposo & Consorzi Socio-Assist."},
        ],
    },
    {
        "id": "STATO",
        "label": "Stato, Ministeri & Sicurezza",
        "children": [
            {"id": "MINISTERO", "label": "Ministeri & Presidenza del Consiglio"},
            {"id": "PREFETTURA_FORZE", "label": "Prefetture, Difesa, Forze dell'Ordine & Vigili Fuoco"},
            {"id": "AGENZIA_FISCO", "label": "Agenzie Fiscali, Demanio & Enti Nazionali"},
            {"id": "AUTORITA_IND", "label": "Autorità Indipendenti & Banca d'Italia"},
            {"id": "PREVIDENZA", "label": "Enti Previdenziali & Casse Professionali"},
        ],
    },
    {
        "id": "EMERGENZE",
        "label": "Ricostruzione & Emergenze",
        "children": [
            {"id": "RICOSTRUZIONE", "label": "USR Ricostruzione, Commissari Straord. & Prot. Civile"},
        ],
    },
    {
        "id": "ISTRUZIONE",
        "label": "Università, Ricerca & Scuola",
        "children": [
            {"id": "UNIVERSITA", "label": "Università & Politecnici"},
            {"id": "RICERCA", "label": "Enti Pubblici di Ricerca (CNR, INFN, ENEA, ISS...)"},
            {"id": "SCUOLA", "label": "Scuole, Licei & Istituti Comprensivi"},
        ],
    },
    {
        "id": "PARTECIPATE",
        "label": "Partecipate, Utility & Infrastrutture",
        "children": [
            {"id": "TRASPORTI_INFRA", "label": "Trasporti, Ferrovie, Aeroporti & Strade (ANAS, RFI, TPL...)"},
            {"id": "ACQUA_RIFIUTI_ENERGIA", "label": "Acqua, Rifiuti, Energia & Multiservizi"},
            {"id": "INHOUSE_ICT", "label": "Società In-House, ICT & Partecipate Regionali/Locali"},
            {"id": "PORTI_BONIFICA", "label": "Autorità Portuali & Consorzi di Bonifica"},
            {"id": "ERP_CASE", "label": "ATER / ALER / IACP (Edilizia Residenziale Pubblica)"},
        ],
    },
    {
        "id": "ALTRI",
        "label": "Ambiente, Cultura, Economia & Altri",
        "children": [
            {"id": "AMBIENTE_PARCHI", "label": "ARPA / Agenzie Ambiente & Parchi Naturali"},
            {"id": "CULTURA_TURISMO", "label": "Musei, Teatri, Fondazioni Culturali & Turismo"},
            {"id": "CCIAA", "label": "Camere di Commercio (CCIAA)"},
            {"id": "ALTRO_ENTE", "label": "Altri Enti Pubblici / Fondazioni / Consorzi"},
        ],
    },
]

SUBTYPE_TO_GROUP = {}
SUBTYPE_LABEL = {}
for grp in TAXONOMY:
    for ch in grp["children"]:
        SUBTYPE_TO_GROUP[ch["id"]] = grp["id"]
        SUBTYPE_LABEL[ch["id"]] = ch["label"]


def load_reference_maps(base_dir):
    ipa_map = {}  # cf -> (cod_cat, tipologia)
    ipa_path = os.path.join(base_dir, "data", "public_entities", "indicepa_amministrazioni.csv")
    if os.path.exists(ipa_path):
        with open(ipa_path, encoding="utf-8-sig", errors="replace") as f:
            for r in csv.DictReader(f):
                cf = (r.get("Codice_fiscale_ente") or "").strip().upper()
                if cf:
                    ipa_map[cf] = (
                        (r.get("Codice_Categoria") or "").strip().upper(),
                        (r.get("Tipologia") or "").strip(),
                    )
                    if cf.isdigit():
                        ipa_map[cf.zfill(11)] = ipa_map[cf]

    sa_map = {}  # cf -> (nat_giur, is_inhouse, is_partec)
    sa_path = os.path.join(base_dir, "data", "anac_bdncp", "stazioni-appaltanti_csv.zip")
    if os.path.exists(sa_path):
        with zipfile.ZipFile(sa_path) as z:
            mems = [n for n in z.namelist() if n.lower().endswith(".csv")]
            if mems:
                with z.open(mems[0]) as f:
                    for r in csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig", errors="replace"), delimiter=";"):
                        cf = (r.get("codice_fiscale") or "").strip().upper()
                        if cf:
                            sa_map[cf] = (
                                (r.get("natura_giuridica_descrizione") or "").strip().upper(),
                                (r.get("flag_inHouse") or "").lower() == "true",
                                (r.get("flag_partecipata") or "").lower() == "true",
                            )
    return ipa_map, sa_map


def classify_granular(cf, denom, old_type="", comune_cfs=None, ipa_map=None, sa_map=None):
    """Returns (group_id, subtype_id, short_label)."""
    cf_u = (cf or "").strip().upper()
    cf_z = cf_u.zfill(11) if cf_u.isdigit() else cf_u
    d = (denom or "").upper()
    ot = (old_type or "").upper()

    ipa_cat, ipa_tip = ("", "")
    if ipa_map:
        ipa_cat, ipa_tip = ipa_map.get(cf_u) or ipa_map.get(cf_z) or ("", "")

    ng, is_ih, is_pt = ("", False, False)
    if sa_map:
        ng, is_ih, is_pt = sa_map.get(cf_u) or sa_map.get(cf_z) or ("", False, False)

    # 1. Exact Comune match
    if (comune_cfs and (cf_u in comune_cfs or cf_z in comune_cfs)) or ipa_cat == "L6" or ot == "COMUNE":
        return "LOCALI", "COMUNE", "Comune"

    # 2. Ricostruzione / Commissari / Protezione Civile (high-priority check before generic L1)
    if any(k in d for k in (
        "UFFICIO SPECIALE RICOSTRUZ", "UFFICIO SPECIALE PER LA RICOSTRUZ",
        "COMMISSARIO STRAORDINARIO", "COMMISSARIO DELEGATO", "COMMISSARIO DI GOVERNO",
        "PROTEZIONE CIVILE", "STRUTTURA COMMISSARIALE",
    )):
        return "EMERGENZE", "RICOSTRUZIONE", "Ricostruzione / Commissario"

    # 3. IndicePA exact official categories
    if ipa_cat == "L4":
        return "LOCALI", "REGIONE", "Regione / Prov. Aut."
    if ipa_cat == "L45":
        return "LOCALI", "CITTA_METR", "Città Metropolitana"
    if ipa_cat == "L5":
        return "LOCALI", "PROVINCIA", "Provincia"
    if ipa_cat in ("L18", "L12"):
        return "LOCALI", "UNIONE_COMUNI", "Unione Comuni / Com. Montana"
    if ipa_cat == "L7":
        return "SANITA", "ASL", "ASL / AUSL / ASP"
    if ipa_cat == "L8":
        return "SANITA", "OSPEDALE", "Ospedale / ASST / IRCCS"
    if ipa_cat == "L22":
        return "SANITA", "AGENZIA_SAN", "Agenzia / Centrale Sanitaria"
    if ipa_cat == "C12":
        return "SANITA", "IZS", "Istituto Zooprofilattico"
    if ipa_cat in ("L34", "L36"):
        return "SANITA", "ASP_IPAB", "ASP / IPAB / Socio-Assist."
    if ipa_cat == "C1":
        return "STATO", "MINISTERO", "Ministero / Stato"
    if ipa_cat == "C11":
        return "STATO", "PREFETTURA_FORZE", "Forze Ordine / Difesa / Pref."
    if ipa_cat in ("C10", "C3"):
        return "STATO", "AGENZIA_FISCO", "Agenzia Fiscale / Nazionale"
    if ipa_cat == "C5":
        return "STATO", "AUTORITA_IND", "Autorità Indip. / Banca d'Italia"
    if ipa_cat == "C17" or "PREVIDENZA" in ipa_tip.upper():
        return "STATO", "PREVIDENZA", "Ente Previdenziale / Cassa"
    if ipa_cat == "L17":
        return "ISTRUZIONE", "UNIVERSITA", "Università / Politecnico"
    if ipa_cat == "C8":
        return "ISTRUZIONE", "RICERCA", "Ente Pubblico di Ricerca"
    if ipa_cat == "L33":
        return "ISTRUZIONE", "SCUOLA", "Scuola / Istituto"
    if ipa_cat == "L11":
        return "PARTECIPATE", "PORTI_BONIFICA", "Autorità Portuale"
    if ipa_cat == "L39":
        return "PARTECIPATE", "ERP_CASE", "ATER / ALER / IACP (Case)"
    if ipa_cat == "L2":
        return "ALTRI", "AMBIENTE_PARCHI", "ARPA / Ambiente"
    if ipa_cat == "L38":
        return "ALTRI", "AMBIENTE_PARCHI", "Parco / Area Protetta"
    if ipa_cat in ("C7", "L10"):
        return "ALTRI", "CULTURA_TURISMO", "Cultura / Museo / Turismo"
    if ipa_cat == "L35":
        return "ALTRI", "CCIAA", "Camera di Commercio"

    # 4. Lexical + Natura Giuridica classification (catches entities without IndicePA or under generic L37/SA/SAG/S01/L1)
    # 4a. Sanità
    if any(k in d for k in ("ISTITUTO ZOOPROFILATTICO", "IZS ")):
        return "SANITA", "IZS", "Istituto Zooprofilattico"
    if any(k in d for k in ("ESTAR", "SO.RE.SA", "SORESA", "ARES ", "AZIENDA ZERO", "ARCS ", "AGENZIA REGIONALE SANIT", "AGENZIA REGIONALE PER LA SALUTE", "A.R.E.U", "AREU ")):
        return "SANITA", "AGENZIA_SAN", "Agenzia / Centrale Sanitaria"
    if any(k in d for k in (
        "AZIENDA SOCIO SANITARIA", "AZIENDA SOCIO-SANITARIA", "ASST ", "(ASST)",
        "AZIENDA OSPEDALIERA", "AZIENDA OSPEDALIERO", "AZ. OSP", "OSPEDALE ", "OSPEDALI ",
        "POLICLINICO", "I.R.C.C.S", "IRCCS", "ARNAS", "ISTITUTO NAZIONALE TUMORI", "ISTITUTO ORTOPEDICO",
        "ISTITUTO GERIATRICO", "ISTITUTI FISIOTERAPICI", "SAN CAMILLO", "SAN MATTEO", "NIGUARDA", "BURLO GAROFOLO",
    )) or ng == "ENTI OSPEDALIERI":
        return "SANITA", "OSPEDALE", "Ospedale / ASST / IRCCS"
    if any(k in d for k in (
        "AZIENDA SANITARIA", "AZIENDA U.S.L", "AZIENDA USL", "AZIENDA UNITA' SANITARIA",
        "AZIENDA UNITÀ SANITARIA", "A.S.L.", "ASL ", "AUSL", "ATS ", "ULSS", "USL ",
        "AZIENDA TUTELA DELLA SALUTE", "AZIENDA PROVINCIALE PER I SERVIZI SANITARI", "AZIENDA SANITARIA DELL'ALTO ADIGE",
    )):
        return "SANITA", "ASL", "ASL / AUSL / ASP"
    if any(k in d for k in ("CASA DI RIPOSO", "A.S.P.", "ASP ", "IPAB", "OPERA PIA", "ISTITUTO ASSISTENZA", "SERVIZI ALLA PERSONA", "CONSORZIO SOCIO", "SOCIO-ASSISTENZ", "SOCIO ASSISTENZ")):
        return "SANITA", "ASP_IPAB", "ASP / IPAB / Socio-Assist."

    # 4b. Enti locali
    if d.startswith("REGIONE ") or d.startswith("GIUNTA REGIONALE") or d.startswith("CONSIGLIO REGIONALE") or d.startswith("PROVINCIA AUTONOMA"):
        return "LOCALI", "REGIONE", "Regione / Prov. Aut."
    if d.startswith("CITTA' METROPOLITANA") or d.startswith("CITTÀ METROPOLITANA"):
        return "LOCALI", "CITTA_METR", "Città Metropolitana"
    if d.startswith("PROVINCIA DI ") or d.startswith("AMMINISTRAZIONE PROVINCIALE") or d.startswith("LIBERO CONSORZIO"):
        return "LOCALI", "PROVINCIA", "Provincia"
    if any(k in d for k in ("UNIONE DEI COMUNI", "UNIONE DI COMUNI", "UNIONE COMUNI", "UNIONE MONTANA", "UNIONE DELLA ", "UNIONE TERRE", "COMUNITA' MONTANA", "COMUNITÀ MONTANA", "COMUNITA MONTANA", "COMUNITA' DELLA ", "COMUNITA' DI VALLE", "COMUNITÀ DI VALLE")):
        return "LOCALI", "UNIONE_COMUNI", "Unione Comuni / Com. Montana"

    # 4c. Stato, Difesa, Forze dell'Ordine, Autorità
    if any(k in d for k in (
        "PREFETTURA", "QUESTURA", "CARABINIERI", "GUARDIA DI FINANZA", "POLIZIA DI STATO",
        "POLIZIA PENITENZIARIA", "VIGILI DEL FUOCO", "ESERCITO", "MARINA MILITARE", "AERONAUTICA",
        "REPARTO INFRASTRUTTURE", "COMANDO ", "BRIGATA ", "ARSENALE MILITARE", "DIREZIONE DI INTENDENZA",
        "DIREZIONE LAVORI E DEMANIO", "GENIO MILITARE", "CAPITANERIA DI PORTO", "GUARDIA COSTIERA",
    )):
        return "STATO", "PREFETTURA_FORZE", "Forze Ordine / Difesa / Pref."
    if any(k in d for k in ("MINISTERO ", "PRESIDENZA DEL CONSIGLIO", "SENATO DELLA REPUBBLICA", "CAMERA DEI DEPUTATI", "CORTE DEI CONTI", "CONSIGLIO DI STATO", "PROVVEDITORATO INTERREGIONALE")):
        return "STATO", "MINISTERO", "Ministero / Stato"
    if any(k in d for k in ("BANCA D'ITALIA", "CONSOB", "AGCOM", "AGCM", "ARERA", "IVASS", "ANAC", "GARANTE PER LA PROTEZIONE", "AUTORITA' DI REGOLAZIONE", "AUTORITA' GARANTE")):
        return "STATO", "AUTORITA_IND", "Autorità Indip. / Banca d'Italia"
    if any(k in d for k in ("INPS", "INAIL", "ENPAM", "INARCASSA", "CASSA FORENSE", "CASSA NAZIONALE", "PREVIDENZA")):
        return "STATO", "PREVIDENZA", "Ente Previdenziale / Cassa"
    if any(k in d for k in ("AGENZIA DELLE ", "AGENZIA DEL DEMANIO", "AGENZIA NAZIONALE", "ISPETTORATO NAZIONALE", "ISTAT", "AGENZIA ITALIANA", "AIFA", "AGENAS", "AGEA", "ICE - AGENZIA")):
        # Note: ENEA -> Ricerca below unless explicitly checked
        if "NUOVE TECNOLOGIE" in d or "ENEA" in d:
            return "ISTRUZIONE", "RICERCA", "Ente Pubblico di Ricerca"
        return "STATO", "AGENZIA_FISCO", "Agenzia Fiscale / Nazionale"

    # 4d. Istruzione & Ricerca
    if any(k in d for k in ("UNIVERSITA", "UNIVERSITÀ", "POLITECNICO DI", "SCUOLA NORMALE", "SCUOLA SUPERIORE SANT", "LUISS", "BOCCONI", "CONSERVATORIO DI MUSICA", "ACCADEMIA DI BELLE ARTI")):
        return "ISTRUZIONE", "UNIVERSITA", "Università / Politecnico"
    if any(k in d for k in (
        "CONSIGLIO NAZIONALE DELLE RICERCHE", "C.N.R.", "ISTITUTO NAZIONALE DI FISICA NUCLEARE", "I.N.F.N",
        "ISTITUTO NAZIONALE DI ASTROFISICA", "I.N.A.F", "ISTITUTO NAZIONALE DI GEOFISICA", "I.N.G.V",
        "ISTITUTO SUPERIORE DI SANITA", "ISTITUTO ITALIANO DI TECNOLOGIA", "FONDAZIONE BRUNO KESSLER",
        "ENEA", "NUOVE TECNOLOGIE, L'ENERGIA", "ISPRA", "CREA - CONSIGLIO", "ISTITUTO NAZIONALE DI OCEANOGRAFIA",
        "AREA SCIENCE PARK", "ELETTRA SINCROTRONE", "ELETTRASINCROTRONE", "SINCROTRONE", "RICERCA SCIENTIFICA",
    )):
        return "ISTRUZIONE", "RICERCA", "Ente Pubblico di Ricerca"
    if any(k in d for k in ("ISTITUTO COMPRENSIVO", "LICEO ", "ISTITUTO DI ISTRUZIONE", "ISTITUTO TECNICO", "ISTITUTO PROFESSIONALE", "DIREZIONE DIDATTICA", "CONVITTO NAZIONALE")):
        return "ISTRUZIONE", "SCUOLA", "Scuola / Istituto"

    # 4e. Partecipate, Utility, Infrastrutture, Porti, Bonifica, ERP
    if any(k in d for k in ("AUTORITA' DI SISTEMA PORTUALE", "AUTORITÀ DI SISTEMA PORTUALE", "AUTORITA PORTUALE", "CONSORZIO DI BONIFICA", "BONIFICA ")):
        return "PARTECIPATE", "PORTI_BONIFICA", "Autorità Portuale / Bonifica"
    if any(k in d for k in ("ATER ", "A.T.E.R", "ALER ", "A.L.E.R", "IACP", "I.A.C.P", "ACER ", "EDILIZIA RESIDENZIALE", "CASE POPOLARI", "EDILIZIA SOCIALE", "ARCA PUGLIA", "ARCA CAPITANATA", "ARCA SUD", "AREA - AZIENDA REGIONALE PER L'EDILIZIA")):
        return "PARTECIPATE", "ERP_CASE", "ATER / ALER / IACP (Case)"
    if any(k in d for k in (
        "ANAS ", "RETE FERROVIARIA", "RFI ", "TRENITALIA", "TRENORD", "FERROVIE ", "FERROVIA ", "FERROTRAMVIARIA",
        "AUTOSTRAD", "ENAV ", "AEROPORT", "S.E.A.", "ADR ", "SO.G.AER", "GESAC", "SAVE ",
        "A.T.A.C", "ATAC ", "ATM ", "A.T.M.", "GTT ", "ANM ", "EAV ", "COTRAL", "TPER", "ATVO", "ACTV",
        "TRASPORT", "MOBILITA", "MOBILITÀ", "TPL ", "BUSITALIA", "AUTOLINEE", "METRO ", "METROPOLITANA", "MM S.P.A", "STRADE ", "VIABILITA", "VIABILITÀ", "ASTRAL",
    )):
        return "PARTECIPATE", "TRASPORTI_INFRA", "Trasporti / Infrastrutture"
    if any(k in d for k in (
        "ACQUEDOTT", "ACQUE ", "ACQUA ", "IDRIC", "SII ", "ABBANOA", "GORI ", "SMAT ", "CAP HOLDING", "BRIANZACQUE",
        "RIVIERACQUA", "PUBLIACQUA", "ACEA", "HERA ", "IREN ", "A2A ", "ALPERIA", "DOLOMITI ENERGIA",
        "AMA ", "A.M.A.", "AMSA", "AMIU", "ASIA ", "AMIA", "VERITAS", "ALIA ", "CONTARINA", "RAP ", "AMBIENTE ",
        "RIFIUTI", "IGIENE URBANA", "ECOLOGIA", "ENERGIA", "ENEL", "TERNA", "SNAM", "SOGIN", "MULTISERVIZI", "UTILITY",
    )):
        return "PARTECIPATE", "ACQUA_RIFIUTI_ENERGIA", "Acqua / Rifiuti / Energia"

    # 4f. Ambiente, Cultura, CCIAA
    if any(k in d for k in ("ARPA ", "A.R.P.A", "ARPAL", "ARPAV", "ARPAE", "ARPAT", "ARPAC", "AGENZIA REGIONALE PER LA PROTEZIONE", "PARCO NAZIONALE", "PARCO REGIONALE", "PARCO ARCHEOLOGICO", "PARCO NORD", "ENTE PARCO", "AREA MARINA")):
        return "ALTRI", "AMBIENTE_PARCHI", "ARPA / Parco"
    if any(k in d for k in ("CAMERA DI COMMERCIO", "C.C.I.A.A", "UNIONCAMERE")):
        return "ALTRI", "CCIAA", "Camera di Commercio"
    if any(k in d for k in ("TEATRO ", "MUSEO ", "MUSEI ", "BIENNALE", "FONDAZIONE LIRICO", "OPERA DI ", "PINACOTECA", "GALLERIA ", "ARCHEOLOG", "CINEMATOGRAF", "TURISMO", "PROMOTURISMO", "APT SERVIZI", "PATRIMONIO CULTURALE", "BENI CULTURALI")):
        return "ALTRI", "CULTURA_TURISMO", "Cultura / Museo / Turismo"

    # 4g. Remaining Partecipate / In-House / Consorzi / Gestori Pubblici Servizi
    if (
        is_ih or is_pt or ipa_cat in ("S01", "SA", "SAG")
        or "GESTORI DI PUBBLICI SERVIZI" in ipa_tip.upper()
        or "CONTO ECONOMICO CONSOLIDATO" in ipa_tip.upper()
        or any(k in ng for k in ("S.R.L", "S.P.A", "SOCIETA' A RESPONSABILITA", "SOCIETA' PER AZIONI", "AZIENDE REGIONALI"))
        or any(k in d for k in (" S.P.A", " SPA", " S.R.L", " SRL", "IN HOUSE", "DIGITALE", "INFORMATICA", "SERVIZI ", "AZIENDA SPECIALE", "SPORT E SALUTE", "CONSIP", "ARIA S.P.A", "INVITALIA", "OPEN FIBER", "POSTE ITALIANE", "RAI "))
    ):
        return "PARTECIPATE", "INHOUSE_ICT", "Partecipata / In-House / ICT"

    return "ALTRI", "ALTRO_ENTE", "Altro Ente Pubblico"
