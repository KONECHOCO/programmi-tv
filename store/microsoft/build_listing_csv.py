"""CSV di importazione delle schede Microsoft Store (Partner Center -> Import listings).

Testi presi da store/listing.json, adattati al web: sul PC i promemoria arrivano finché
l'app è aperta (niente "funziona ad app chiusa") e i dati restano "sul dispositivo".
Olandese e giapponese non sono in listing.json: i testi sono qui sotto. Uso:
    python store/microsoft/build_listing_csv.py
"""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).with_name("listing-import.csv")
TITLE = "CineGuide: Guida TV"  # nome prenotato in Partner Center

# lingua di listing.json -> colonna Partner Center ('it' = lingua del pacchetto, codice esatto)
LANGS = {"it": "it", "en": "en-us", "fr": "fr-fr", "es": "es-es", "de": "de-de", "pt": "pt-br"}

WEB_FIXES = {
    "it": [(" Funziona anche con l'app chiusa.", " Funziona finché CineGuide è aperta."),
           ("restano sul telefono", "restano sul dispositivo")],
    "en": [(" Works even when the app is closed.", " Works while CineGuide is open."),
           ("stays on your phone", "stays on your device")],
    "es": [(", incluso con la app cerrada.", ".")],
    "fr": [(", même app fermée.", ".")],
    "de": [(" – auch bei geschlossener App.", ".")],
    "pt": [(", mesmo com a app fechada.", ".")],
}

EXTRA = {
    "nl-nl": {
        "short": "Tv-gids voor vanavond, volledige gids en herinneringen voor films en series.",
        "description": """CineGuide is de snelle, complete tv-gids: zie wat er nu, vanavond en de komende dagen op tv is.

NU OP TV
Alle zenders met het huidige programma, een voortgangsbalk en wat er daarna komt: NPO, RTL, SBS, Ziggo Sport, ESPN en honderden andere zenders in 29 landen.

VANAVOND
Prime time en late avond op alle zenders in één oogopslag, met posters en genrefilters: films, series, sport, entertainment, documentaires, kinderen en nieuws.

VOLLEDIGE GIDS
Het programma van elke zender voor vandaag en de komende dagen, met beschrijving, cast, regie en afleveringen.

HERINNERINGEN
Tik op de bel en krijg een melding bij de start of 5, 15, 30 of 60 minuten ervoor, zolang CineGuide open is.

VOLG JE SERIES
Volg een serie of programma en CineGuide laat je weten wanneer het wordt uitgezonden, op elke zender.

BEOORDEEL EN DEEL
Geef 1 tot 5 sterren, houd je tv-dagboek bij en deel programma's en beoordelingen met vrienden. Trailers, IMDb en "waar kijken" met één klik.

ZOEKEN
Vind een film of serie op alle zenders voor de komende dagen.

29 LANDEN, 8 TALEN
Nederland, België, Duitsland, Oostenrijk, Zwitserland, Frankrijk, Italië, Spanje, Portugal, Verenigd Koninkrijk, Ierland, Verenigde Staten, Canada, Australië, Nieuw-Zeeland, Polen, Zweden, Denemarken, Noorwegen, Finland, Mexico, Argentinië, Chili, Colombia, Peru, Brazilië, Zuid-Afrika, India en Japan.

Favoriete zenders, filter gratis/betaal-tv, licht en donker thema, geen registratie: je gegevens blijven op je apparaat.

CINEGUIDE PRO
Eén aankoop, voor altijd (geen abonnement): geen advertenties en onbeperkt series volgen.

De programmagegevens komen van de omroepen via openbare bronnen en kunnen wijzigen. CineGuide zendt zelf geen programma's uit.""",
    },
    "ja-jp": {
        "short": "今夜のテレビ番組表、全チャンネルのガイド、映画やドラマのリマインダー。",
        "description": """CineGuide は、今・今夜・数日先のテレビ番組がすぐにわかる、速くて充実したテレビ番組表アプリです。

いま放送中
全チャンネルの放送中の番組と進行バー、次の番組を一覧表示。NHK、日本テレビ、テレビ朝日、TBS、テレビ東京、フジテレビなど、29か国の数百チャンネルに対応。

今夜のテレビ
ゴールデンタイムと深夜の番組を全チャンネルまとめて表示。映画、ドラマ、スポーツ、バラエティ、ドキュメンタリー、キッズ、ニュースのジャンル別フィルター付き。

番組表
各チャンネルの今日と数日先の番組表。あらすじ、出演者、監督、エピソード情報も。

リマインダー
ベルをタップすると、放送開始時または 5・15・30・60 分前に通知します(CineGuide を開いている間)。

シリーズをフォロー
ドラマや番組をフォローすると、どのチャンネルで放送されてもお知らせします。

評価とシェア
見た番組を 1〜5 の星で評価し、視聴日記をつけ、友だちとシェア。予告編、IMDb、配信サービス情報もワンタップ。

検索
数日先までの全チャンネルから映画やドラマを検索。

29 か国・8 言語
日本、アメリカ、イギリス、アイルランド、カナダ、オーストラリア、ニュージーランド、インド、南アフリカ、イタリア、ドイツ、オーストリア、スイス、フランス、ベルギー、スペイン、ポルトガル、オランダ、ポーランド、スウェーデン、デンマーク、ノルウェー、フィンランド、メキシコ、アルゼンチン、チリ、コロンビア、ペルー、ブラジル。

お気に入りチャンネル、無料/有料放送フィルター、ライト/ダークテーマ。登録不要で、データは端末内に保存されます。

CINEGUIDE PRO
一度の購入でずっと使えます(サブスクなし):広告なし、シリーズのフォロー無制限。

番組情報は各放送局の公開情報に基づいており、変更される場合があります。CineGuide は番組を配信しません。""",
    },
}

SEARCH = {
    "it": ["programmi tv", "guida tv", "stasera in tv", "palinsesto", "film", "serie tv", "promemoria"],
    "en-us": ["tv guide", "tv listings", "tonight on tv", "tv schedule", "movies", "tv series", "reminders"],
    "fr-fr": ["programme tv", "guide tv", "ce soir à la tv", "chaînes", "films", "séries", "rappels"],
    "es-es": ["programación tv", "guía tv", "esta noche en tv", "parrilla", "películas", "series", "recordatorios"],
    "de-de": ["tv programm", "fernsehprogramm", "heute abend", "tv guide", "filme", "serien", "erinnerung"],
    "pt-br": ["programação tv", "guia de tv", "hoje na tv", "grade", "filmes", "séries", "lembretes"],
    "nl-nl": ["tv gids", "tv programma", "vanavond op tv", "zenders", "films", "series", "herinneringen"],
    "ja-jp": ["テレビ番組表", "番組表", "今夜のテレビ", "テレビ", "映画", "ドラマ", "リマインダー"],
}


def main() -> None:
    locales = json.loads((ROOT / "store/listing.json").read_text(encoding="utf-8"))["locales"]
    per: dict[str, dict[str, str]] = {}
    for lang, col in LANGS.items():
        desc = locales[lang]["description"]
        for old, new in WEB_FIXES[lang]:
            assert old in desc, (lang, old)
            desc = desc.replace(old, new)
        per[col] = {"short": locales[lang]["playShort"], "description": desc}
    per.update(EXTRA)
    cols = list(per)
    rows: list[list[str]] = []

    def row(field: str, fid: int, values: dict[str, str]) -> None:
        rows.append([field, str(fid), "Text", ""] + [values.get(c, "") for c in cols])

    row("Description", 2, {c: v["description"] for c, v in per.items()})
    row("ReleaseNotes", 3, {})
    row("Title", 4, {c: TITLE for c in cols})
    row("ShortDescription", 8, {c: v["short"] for c, v in per.items()})
    row("DevStudio", 9, {c: "Ikonet Solutions" for c in cols})
    row("CopyrightTrademarkInformation", 12, {c: "© 2026 Ikonet Solutions" for c in cols})
    for n in range(7):
        row(f"SearchTerm{n + 1}", 900 + n, {c: SEARCH[c][n] for c in cols})

    with OUT.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["Field", "ID", "Type", "default"] + cols)
        writer.writerows(rows)
    for c in cols:
        assert len(per[c]["description"]) <= 10000 and len(per[c]["short"]) <= 270, c
    print(OUT, len(rows), "righe,", ", ".join(cols))


if __name__ == "__main__":
    main()
