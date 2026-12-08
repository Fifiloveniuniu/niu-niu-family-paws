# Expanded font library

Eleven families are available in the administrator Brand guide. Existing cards retain Caveat / Nunito Sans / Lora. New fonts are options for upcoming original layouts, not a global replacement.

| Role                       | Families                                            |
| -------------------------- | --------------------------------------------------- |
| Cute display               | Caveat, Fredoka, Baloo 2, Bricolage Grotesque, Mali |
| Reading text               | Nunito Sans, Quicksand                              |
| Editorial                  | Lora, Fraunces                                      |
| Simplified Chinese display | ZCOOL KuaiLe                                        |
| Simplified Chinese reading | Noto Sans SC                                        |

New font files were downloaded from the official [Google Fonts repository](https://github.com/google/fonts/tree/main/ofl). Each font has its unmodified SIL Open Font License beside it in `public/fonts/`. Source specimen URLs, file names, supported weight ranges and license paths are in `packages/brand/fonts.json`. The Brand guide provides live local-font samples and separate font/license downloads. Fonts load from this site's files; the guide does not depend on a third-party stylesheet at runtime.

Keep each font's copyright and license when distributing it. Avoid arbitrary combinations: select one display family and one reading family, check Chinese glyphs and Spanish accents, and validate readability at print size. Chinese specimens demonstrate native Chinese families; Latin-only families use an English specimen when the selected UI language is Chinese. Future card exports using these fonts must embed the selected font and retain its license.
