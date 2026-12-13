# MARTI V2

[Fly V2](https://aatabarezz.github.io/marti-play-v2/) · [Fly V1](https://aatabarezz.github.io/marti-play/)

The tiles and waterfront data are derived from OpenStreetMap, © OpenStreetMap contributors, under the [Open Database License](https://www.openstreetmap.org/copyright). The derived data is available in `tiles/` and `world.json`.

Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved

© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

The yellow-legged gull calls are by Cedric MROCZKO, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Yellow-legged_Gull_-_Larus_michahellis_michahellis.ogg). The trimmed, filtered mono excerpts in `audio/` retain the source [CC BY-SA 4.0 license](https://creativecommons.org/licenses/by-sa/4.0/).

Weather data is from [Open-Meteo](https://open-meteo.com/). Astronomy Engine and Three.js are distributed under their bundled MIT notices.

## Ekran görüntüleri

![MARTI V2 İstanbul uçuşundan dokuz sahne](docs/v2/screenshots/istanbul.jpg)

[İDO Yenikapı yanaşması](docs/v2/screenshots/ido-yenikapi.png) · [İDO Kadıköy yanaşması](docs/v2/screenshots/ido-kadikoy.png) · [V1 ve V2 aynı sahnelerde](docs/v2/screenshots/ayni-sahneler.jpg)

## Beş iskele · canlı gündüz ve gece

| İskele | Gündüz | Gece |
|---|---|---|
| [Kadıköy Eski](https://aatabarezz.github.io/marti-play-v2/?view=kadikoy-eski) | [Aç](docs/v2/screenshots/kadikoy-eski-pier-day.png) | [Aç](docs/v2/screenshots/kadikoy-eski-pier-night.png) |
| [Kadıköy Yeni](https://aatabarezz.github.io/marti-play-v2/?view=kadikoy-yeni) | [Aç](docs/v2/screenshots/kadikoy-yeni-pier-day.png) | [Aç](docs/v2/screenshots/kadikoy-yeni-pier-night.png) |
| [Kadıköy İDO](https://aatabarezz.github.io/marti-play-v2/?view=kadikoy-ido) | [Aç](docs/v2/screenshots/kadikoy-ido-pier-day.png) | [Aç](docs/v2/screenshots/kadikoy-ido-pier-night.png) |
| [Karaköy](https://aatabarezz.github.io/marti-play-v2/?view=karakoy-iskele) | [Aç](docs/v2/screenshots/karakoy-iskele-pier-day.png) | [Aç](docs/v2/screenshots/karakoy-iskele-pier-night.png) |
| [Eminönü](https://aatabarezz.github.io/marti-play-v2/?view=eminonu-iskele) | [Aç](docs/v2/screenshots/eminonu-iskele-pier-day.png) | [Aç](docs/v2/screenshots/eminonu-iskele-pier-night.png) |

[Güncel V1 ve V2 rubrik karşılaştırması](docs/v2/rubric-iskele.md)

## V2 geliştirme kaydı

| Ölçüm | Önceki kayıt | Sonraki tamamlanan turlar | Birikimli |
|---|---:|---:|---:|
| Codex turları | 14 | 5 | 19 |
| Toplam süre | 1 saat 40 dk 32 sn | 0 saat 35 dk 16 sn | **2 saat 15 dk 48 sn** |
| Model istekleri | 754 | 383 | 1.137 |
| Toplam model token’ı | 196.505.079 | 93.102.127 | 289.607.206 |
| Girdi token’ı | 196.158.216 | 92.969.291 | 289.127.507 |
| Önbellekten okunan girdi token’ı | 193.681.792 | 92.041.856 | 285.723.648 |
| Çıktı token’ı | 346.863 | 132.836 | 479.699 |
| Standart API tarifesiyle tahmini model maliyeti | 44,19 USD | 19,94 USD | **64,13 USD** |

GPT-6.2 Sol. Kayıt, ilk ayrı V1/V2 yayınından sonra 13 Aralık 2026’da 16.05–20.43 TSİ arasında tamamlanan turları kapsar. Süre, araç ve test beklemeleriyle birlikte tamamlanan turların toplamıdır. Tahmin, her isteğin ölçülen token’larına kısa veya uzun bağlam tarifesi uygulanarak hesaplanmıştır. Açık yayın ve doğrulama turu, araç giderleri ve barındırma bu kaydın kapsamı dışındadır. Tutar Codex faturası değildir. [OpenAI model fiyatları](https://developers.openai.com/api/docs/models/gpt-6.2-sol)
