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

## V2 geliştirme kaydı

| Ölçüm | Değer |
|---|---:|
| Codex modeli | GPT-6.2 Sol |
| Tamamlanan Codex turlarının toplam süresi | 1 saat 40 dk 32 sn |
| Toplam model token’ı | 196.505.079 |
| Girdi token’ı | 196.158.216 |
| Önbellekten okunan girdi token’ı | 193.681.792 |
| Çıktı token’ı | 346.863 |
| Standart API fiyatlarıyla tahmini model maliyeti | **44,19 USD** |

Kayıt, ilk ayrı V1/V2 yayınından sonra bu geliştirme sohbetinde tamamlanan 14 turu kapsar. Ölçüm aralığı 13 Aralık 2026, 16.05–19.03 TSİ. Süre, turlardaki test ve araç beklemelerini de içerir. Maliyet 754 model isteğinin ölçülen token’larına, kısa ve uzun bağlam için ilgili Standart API tarifeleri uygulanarak hesaplandı. Bu tutar Codex faturası, araç maliyeti veya barındırma gideri değildir. Son yayın ve README çalışması bu ölçüm aralığının dışındadır. [OpenAI model fiyatları](https://developers.openai.com/api/docs/models/gpt-6.2-sol)
