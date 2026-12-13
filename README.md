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

## Karaköy FPS karşılaştırması

[V1](docs/v2/screenshots/karakoy-fps-v1.png) · [V2 düzeltme öncesi](docs/v2/screenshots/karakoy-fps-v2-once.png) · [V2 yerel düzeltme](docs/v2/screenshots/karakoy-fps-v2-sonra.png) · [Ölçümler](docs/v2/karakoy-fps.md)

## V2 geliştirme kaydı

| Ölçüm | İlk kayıt | Sonraki tamamlanan turlar | Birikimli |
|---|---:|---:|---:|
| Codex turları | 14 | 7 | 21 |
| Toplam süre | 1 saat 40 dk 32 sn | 0 saat 54 dk 53 sn | **2 saat 35 dk 25 sn** |
| Model istekleri | 754 | 496 | 1.250 |
| Toplam model token’ı | 196.505.079 | 105.708.417 | 302.213.496 |
| Girdi token’ı | 196.158.216 | 105.552.418 | 301.710.634 |
| Önbellekten okunan girdi token’ı | 193.681.792 | 104.404.608 | 298.086.400 |
| Çıktı token’ı | 346.863 | 155.999 | 502.862 |
| Standart API tarifesiyle tahmini model maliyeti | 44,19 USD | 21,85 USD | **66,04 USD** |

GPT-6.2 Sol. Kayıt, ilk ayrı V1/V2 yayınından sonra 13 Aralık 2026’da 16.05–21.12 TSİ arasında tamamlanan 21 turu kapsar. Süre, araç ve test beklemeleriyle birlikte tamamlanan turların toplamıdır. Tahmin, ölçülen token’lara kısa veya uzun bağlam için Standart API tarifesi uygulanarak hesaplandı. Bu belgelerin güncellendiği açık tur, araç giderleri ve barındırma hesap dışında. Tutar Codex faturası değildir. [OpenAI model fiyatları](https://developers.openai.com/api/docs/models/gpt-6.2-sol)
