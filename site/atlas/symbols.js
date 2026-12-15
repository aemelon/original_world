/* Miniatures for the Nijihama atlas. Every drawing uses the same 64 × 64 page.
 * Geometry, colours and strokes are self-contained, including in an exported SVG.
 */
;(() => {
  'use strict'
  const ink = '#23485d', paper = '#fffdf2', blue = '#378bb6', glass = '#8ad4e2'
  const red = '#ed6048', russet = '#b94038', gold = '#ffbe43', teak = '#b37348'
  const sea = '#32a6b4', mint = '#6ac6a3', deep = '#268774', rose = '#ed7c90'
  const shade = '#aac7cc', slate = '#4a778a', sand = '#ffe199'
  const mark = (...paths) =>
    '<g fill="none" stroke="' + ink + '" stroke-width="2.25" stroke-miterlimit="2" stroke-linecap="round" stroke-linejoin="round">' + paths.join('') + '</g>'
  const path = (d, fill = 'none', stroke = ink, w = 2.25) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '"/>'
  const spot = (d, fill) => path(d, fill, 'none', 0)
  const pen = (d, color = ink, w = 1.5) => path(d, 'none', color, w)
  const circle = (x, y, r, fill, w = 0) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" stroke-width="' + w + '"/>'
  const glint = (x, y, r) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + r / 10 + ')">' +
      path('M0-10Q1-2 8 0Q1 2 0 10Q-1 2-8 0Q-1-2 0-10Z', '#ffdd59', '#965435', 1.6) + '</g>'
  const swell = pen('M4 53q5 5 11 0q5 5 11 0q5 5 11 0q5 5 11 0q5 5 11 0', '#217d96', 2.4) +
    pen('M14 58h15m4 0h4m6 0h7', paper, 2.2)
  const wake = pen('M2 49h11m-6 5h18m5 0h15m5 0h8', paper, 2.4) +
    pen('M12 57h7m30 0h4', '#258fa9', 1.7)
  const coast = path('M4 54l8-11 10 2 9-8 13 5 5 5 6-1 6 9H4Z', '#7c9a9c') +
    spot('M5 53l8-9 6 2-6 3 5 4zM25 48l7-8 10 3-9 1-3 4z', '#c6d8cd') +
    spot('M16 54l8-5 7 1 5 5zm23 0 5-7 5 4 3 3z', slate)
  const fish = path('M13 20Q22 8 40 16L49 10L47 19L49 27L40 23Q20 30 13 20Z', '#92dee7', ink, 2) +
    spot('M18 18Q25 12 39 17L35 19Q28 16 18 18Z', blue) +
    circle(21, 19.5, 1.7, ink) + pen('M27 17q-3 3 0 7', slate)
  const belfry = path('M19 51V21L29 12 39 21V51Z', '#fff0bf') +
    path('M16 21L29 9 42 21 39 24 29 15 19 24Z', red, ink, 1.9) +
    circle(29, 27, 5.6, paper, 1.8) + pen('M29 23v4l3 1.5', ink, 1.6)
  const icons = {
    lighthouse: mark(
      coast,
      path('M19 48L24 20H39L44 48Z', paper),
      spot('M21 39L22 31H40L42 39Z', red),
      spot('M34 22L38 47H43L38 22Z', '#6b96a2aa'),
      pen('M28 28v-2M27 36v-2', ink, 2.3),
      path('M28 47V43Q31 39 35 43V47', slate, ink, 1.7),
      path('M24 20V11H39V20Z', '#82c0d1'),
      spot('M26 13h3v5h-3zm5 0h3v5h-3z', paper),
      pen('M31 10v10M20 16v5h23v-5M31 3v4', ink, 2),
      path('M21 12l10-7 11 7Z', red), pen('M23 22h17', slate, 2.4),
      path('M10 48l5-5 6 2 3 6h-9m20 1 6-7 6 1 5 6', '#9baeb0', ink, 1.8),
      swell
    ),
    school: mark(
      path('M5 24H55V51H5Z', '#ffe7b1'),
      spot('M45 25H54V50H45Z', '#db9f63'),
      path('M3 25L7 19H51L57 25Z', '#56a6ad'),
      pen('M9 30h6m-6 7h6m-6 7h6m27-14h8m-8 7h8', blue, 4),
      belfry,
      path('M24 51V38H34V51Z', '#5d9db7', ink, 1.8),
      pen('M29 39v11', paper, 1.5), pen('M21 37h16m-20 16h23', slate, 2.6),
      path('M40 42Q34 39 39 31Q37 26 42 24Q41 19 46 18Q52 7 56 21Q60 23 58 27Q65 32 59 36Q61 46 51 44Q46 48 40 42Z', '#ffcb42', '#925930', 1.9),
      spot('M40 40Q50 41 54 30L59 32Q57 34 57 36Q59 43 51 42Q44 45 40 40Z', '#ef8b28'),
      pen('M43 33L46 28M49 23L51 21', '#fff28a', 3.1),
      pen('M49 32V54M43 36L49 42 55 35', '#805238', 2.4),
      pen('M4 54h12m24 0h19', deep, 2.6),
      pen('M36 57h7m6 1h6', '#e59923', 2)
    ),
    station: mark(
      path('M4 16l39-5 16 8v19H4Z', paper),
      path('M4 16l39-5 16 8-40 5z', '#5a95a5'),
      spot('M5 18l13 7v11H5Z', shade),
      path('M9 37V11L20 8 26 12V37Z', '#ffe8ac'),
      spot('M20 10l5 3v22h-5z', '#daa06c'),
      circle(15, 17, 4.2, paper, 1.6), pen('M15 14v3l2 1'),
      pen('M3 30L59 24', ink, 2.4),
      pen('M8 54h47M6 58h14m20 0h11', slate, 2),
      path('M8 48V35Q8 31 13 31L47 27Q57 26 58 33V47L55 51 31 53H12Z', paper),
      spot('M10 34L32 32 33 51H13L9 48Z', '#c6e2e6'),
      spot('M9 43L57 39V44L9 48Z', '#177bc3'),
      path('M10 39V35Q10 33 14 33L28 32Q31 32 31 35V40L10 42Z', '#355b74', ink, 1.7),
      spot('M12 35L20 34 15 40 12 40ZM25 34L29 34 25 39 21 40Z', '#70c8dc'),
      pen('M36 34L40 33.5M45 33L48 32.7M53 32L54 32', slate, 4.2),
      pen('M33 31V49M22 34V40', ink, 1.6),
      circle(14, 46.8, 1.9, '#ffec72'), circle(28, 46, 1.9, '#ffec72'),
      pen('M17 51H25', ink, 2.4)
    ),
    bridge: mark(
      path('M4 45Q32 17 60 45L59 51Q33 28 5 51Z', red),
      spot('M10 43Q32 24 54 43Q32 31 10 46Z', '#ff9973'),
      pen('M9 40V30M20 32V22M32 30V18M44 33V22M55 40V30', ink, 4.2),
      pen('M9 40V30M20 32V22M32 30V18M44 33V22M55 40V30', red, 2.4),
      pen('M4 36Q32 9 60 36', ink, 4.8), pen('M4 36Q32 9 60 36', '#ff704a', 2.5),
      circle(9, 29, 2.3, gold, 1.2), circle(55, 29, 2.3, gold, 1.2),
      path('M3 50h11l-2 6H3zm48 0h10v6h-9z', slate),
      pen('M17 47h6m4 0h9m-14 5h22M16 56h14', '#299bbd', 2.6),
      pen('M23 49h7m5 0h7M16 54h4m17 0h8', paper, 1.8)
    ),
    port: mark(
      pen('M7 53h50M12 19L25 6 55 19M26 6L18 20', ink, 2),
      path('M17 53L23 7H28L36 53H31L25 26 22 53Z', '#fa8e45'),
      path('M7 17H58V22H7Z', red), path('M5 20H16V28H5Z', '#487387'),
      path('M14 23H27V34H14Z', '#ffb53c'), spot('M16 24h8v5h-8Z', glass),
      pen('M22 39h8M45 23v10m5-10v10M39 34h17'),
      path('M38 34H57V44H38Z', sea, ink, 1.8),
      pen('M42 37v4m5-4v4m5-4v4', '#d5f4e7', 1.6),
      path('M4 44H16V53H4ZM39 47H56V54H39Z', gold, ink, 1.9),
      path('M3 53H59V57H3Z', slate, ink, 1.7),
      pen('M7 60H30M35 60H43M49 60H55', paper, 1.8)
    ),
    temple: mark(
      path('M10 54L14 17H21L18 55ZM43 17H50L54 54L46 55Z', red),
      spot('M17 19L15 53H17L20 19ZM46 19L50 53H53L49 19Z', russet),
      path('M7 25H57V30H7ZM29 14H35V25H29Z', red),
      path('M7 13Q30 17 57 13L54 20Q30 23 10 20Z', '#ff7c4e'),
      path('M3 7Q31 13 61 7L57 14Q33 18 7 14Z', '#34566a'),
      path('M28 20H36V30H28Z', gold, ink, 1.7),
      path('M8 48h12v7H8zm36 0h12v7H44Z', '#394f5a', ink, 1.8),
      pen('M5 57H22M42 57H59', slate, 2.6),
      pen('M20 31Q32 41 44 31', teak, 2),
      pen('M25 36v4m7-3v4m7-5v4', teak, 1.7),
      pen('M3 54H6M58 54H61', deep, 3)
    ),
    beach: mark(
      path('M4 49Q15 36 29 39Q47 36 58 51Q31 60 4 52Z', sand, '#b7894d', 1.7),
      spot('M13 47Q19 40 39 44L35 49L19 50Z', '#e7ac65'),
      pen('M22 46L33 7', teak, 3.5),
      path('M5 22Q21-3 46 17Q52 23 54 34Q47 30 41 32Q36 27 29 28Q24 24 17 25Q11 21 5 22Z', '#fc7863'),
      spot('M7 21Q19 9 32 10Q20 15 17 24Q11 21 7 21ZM29 27Q36 15 32 10Q46 17 41 31Q36 26 29 27Z', paper),
      spot('M18 24Q22 16 29 13L25 23Z', '#ffb185'),
      path('M5 22Q21-3 46 17Q52 23 54 34Q47 30 41 32Q36 27 29 28Q24 24 17 25Q11 21 5 22Z'),
      circle(45, 42, 6.6, '#fffcef', 1.8),
      spot('M41 37Q45 41 40 45Q42 48 46 47Q48 42 45 36Z', sea),
      swell
    ),
    lookout: mark(
      path('M19 27V48H25V27ZM40 27V48H46V27Z', teak),
      path('M14 26H51V31H14Z', '#da9a60'),
      path('M13 23L26 12H39L53 23V27H13Z', '#49958e'),
      spot('M36 13L43 25H51L39 14Z', '#2b706a'),
      pen('M32 7V11M32 16V23M22 23L28 16M43 24L38 16', ink, 1.6),
      pen('M17 38H48M25 42H40', teak, 2.7),
      path('M3 55Q13 39 35 44Q44 38 55 47L61 56Z', '#83be6a'),
      spot('M33 44L41 44 28 56H15Z', sand), pen('M27 48H34M22 52H30', '#b88948', 1.4),
      path('M54 30Q63 39 56 44Q44 47 49 36Z', mint, deep, 1.8),
      pen('M53 40V49', deep, 2.3),
      path('M14 5Q8 13 20 15Q15 22 7 17Q1 7 14 5Z', '#ffe47d', '#b48432', 1.7)
    ),
    sakura: mark(
      pen('M9 55h46', deep, 3),
      path('M26 55L31 44 16 30 25 33 32 39 32 29 37 29 37 39 50 26 49 33 37 46 40 55Z', teak),
      path('M14 35Q5 35 5 28Q2 21 10 19Q10 12 18 13Q19 5 27 8Q34 2 40 10Q49 7 50 17Q61 17 58 26Q64 36 51 36Q48 42 41 37Q36 43 29 37Q22 42 18 36Z', '#ffb1bb', '#924b65', 2.2),
      spot('M7 27Q14 31 18 26Q24 34 30 30Q37 36 44 29Q52 33 57 24Q60 34 50 34Q48 40 40 35Q36 41 30 35Q21 40 19 33Q12 37 7 27Z', rose),
      pen('M11 22q1-4 7-4m3-3q1-4 7-3m6 10q2-4 7-3m4-3h1', '#fff4df', 3.1),
      circle(23, 22, 2.5, '#fff2d6'), circle(51, 25, 2, '#fff2d6'),
      pen('M7 46l2-2M16 51l2 1m35-6 2-2', rose, 3)
    ),
    museum: mark(
      path('M8 26H56V51H8Z', '#ffebbf'),
      spot('M10 28H54V36H10ZM13 39H51V48H13Z', slate),
      path('M5 22L30 8 59 22V27H5Z', '#f9cd85'),
      path('M3 22L30 6 61 22 58 25 30 12 6 25Z', '#518b90'),
      circle(30.5, 18, 2, paper, 1.4),
      pen('M11 30V48M20 30V48M42 30V48M52 30V48', '#fff9dc', 4.1),
      path('M25 50V26H37V50Z', paper, ink, 1.6),
      path('M28 49V41A3 3 0 0 1 34 41V49Z', '#2d6575', ink, 1.45),
      pen('M28 30H34M28 33H33', blue, 1.5),
      path('M7 50H56V54H7ZM4 54H59V57H4Z', shade, ink, 1.7)
    ),
    stadium: mark(
      path('M4 28L10 46Q29 60 53 46L60 27Z', paper),
      spot('M35 43L34 51Q47 50 52 45L57 33Z', '#94bcc6'),
      pen('M12 35L15 46M21 40L22 50M30 42V51M40 41L39 50M50 37L47 47', slate, 1.7),
      path('M4 28C4 9 60 8 60 27C60 48 4 46 4 28Z', '#7dcdd3'),
      path('M10 28C10 15 54 15 54 28C54 41 10 41 10 28Z', '#df795b', ink, 1.65),
      path('M16 26L37 23 49 30 26 34Z', '#7cb74f', '#fff7dc', 1.4),
      pen('M27 25L38 32', paper, 1.5),
      pen('M10 22V12M50 16V8', ink, 2.5),
      path('M5 8H15V13H5ZM45 4H55V9H45Z', '#ffdd72', ink, 1.8)
    ),
    airport: mark(
      path('M42 46L40 22H53L51 46Z', paper),
      spot('M48 24H52L50 45H48Z', shade),
      path('M37 23L34 14H59L56 23Z', '#66baca'),
      pen('M41 15L42 22M49 15V22M46 5V12M52 10V13', ink, 1.8),
      path('M33 14L37 10H55L60 14Z', slate, ink, 1.8),
      path('M4 39H42V52H4Z', '#8ed9e5'),
      pen('M11 40V52M18 40V52M25 40V52M32 40V52', paper, 2.5),
      path('M3 39Q23 23 43 36V40H3Z', paper),
      path('M35 43H59V52H35Z', '#c9e1df', ink, 1.8),
      pen('M40 47H55', blue, 2.5), pen('M3 55H61', slate, 2.5),
      path('M4 21L4 16 9 19 15 17 9 12 14 11 22 15 27 13Q34 12 30 17L14 24H6Z', paper, ink, 1.9)
    ),
    market: mark(
      path('M8 31H56V54H8Z', '#ffe2ac'),
      spot('M12 33H52V47H12Z', slate),
      pen('M27 35V46M40 35V46', '#ffe0a5', 2.1),
      path('M4 26L16 14H48L60 26Z', '#5595aa'),
      path('M4 25H60V31Q57 37 51 32Q47 36 41 32Q36 37 32 32Q28 37 23 32Q18 36 13 32Q7 37 4 31Z', '#fff7e4'),
      spot('M5 26H13V31Q9 35 5 30ZM23 26H31V31Q27 35 23 31ZM41 26H50V31Q46 35 41 31Z', red),
      path('M4 46H60V55H4Z', '#e8ad60'),
      pen('M8 50H17M23 50H32M38 50H54', teak, 1.6),
      path('M11 46l7-5 8 5ZM34 46l8-5 7 5Z', '#f99779', paper, 1.7),
      '<g transform="translate(0 -5)">' + fish + '</g>',
      pen('M5 58H59', slate, 2.1)
    ),
    ferry: mark(
      wake,
      path('M14 33L16 20H44L51 33Z', paper),
      path('M17 19H24V10H17ZM27 19H34V10H27Z', red, ink, 1.8),
      pen('M17 11H24M27 11H34M38 20V6M35 12H41', ink, 2),
      path('M38 6l9 3-9 3Z', red, ink, 1.25),
      spot('M18 22H42L44 25H18ZM17 28H46L47 31H17Z', slate),
      pen('M24 22V31M31 22V31M38 22V31', paper, 1.8),
      path('M5 34L44 34 60 30Q57 43 48 49H16L8 45Z', paper),
      path('M9 41L55 39 49 46Q47 49 43 49H16L10 45Z', blue, ink, 1.5),
      pen('M17 47H47', red, 2.4),
      circle(17, 37.6, 1.5, blue), circle(23, 37.3, 1.5, blue), circle(29, 37.2, 1.5, blue),
      circle(48, 36.5, 1.8, ink)
    ),
    yacht: mark(
      wake, pen('M30 4V44', ink, 2.5),
      path('M27 11Q12 23 8 39H27Z', paper, ink, 1.9),
      spot('M11 36L13 32H26V36Z', '#f16d52'),
      path('M34 12Q50 24 53 36L34 39Z', paper, ink, 1.9),
      spot('M35 28L48 27 51 34 35 36Z', '#8ad3db'),
      path('M6 43L58 40 48 50H16Z', '#407ca2'),
      pen('M13 45L51 43', paper, 1.8),
      path('M30 4L18 7 30 11Z', red, ink, 1.6)
    ),
    cargo: mark(
      wake,
      path('M10 39V18H21V39Z', paper), path('M8 17H23V24H8Z', glass, ink, 1.7),
      pen('M16 17V9M13 12H19M15 19V23', ink, 1.8),
      path('M23 23H37V31H23Z', red, ink, 1.65),
      path('M37 23H50V31H37Z', gold, ink, 1.65),
      path('M21 31H34V38H21Z', mint, ink, 1.65),
      path('M34 31H47V38H34Z', '#e38745', ink, 1.65),
      path('M47 31H56V38H47Z', red, ink, 1.65),
      pen('M27 25V29M31 25V29M41 25V29M45 25V29M25 33V36M29 33V36M38 33V36M42 33V36M51 33V36', '#fffbe798', 1.45),
      path('M4 38H45L48 35H61L49 50H13Z', '#365876'),
      spot('M11 46H51L48 49H14Z', red),
      pen('M9 41H38', paper, 1.25), circle(52, 39.5, 1.55, paper)
    ),
    plane: mark(
      path('M34 4Q39 7 37 23L58 36V41L37 35 36 48 45 54V58L32 55 19 58V54L28 48 27 35 6 41V36L27 23Q26 1 34 4Z', paper),
      path('M13 30L17 27 17 29 13 32ZM47 27L51 30V32L47 29Z', slate, ink, 1.6),
      spot('M34 6Q36 10 35 23L34 47 32 52 32 6Z', '#c4dce2'),
      spot('M7 36L14 32 14 37 7 39ZM50 32L57 36 57 39 50 37Z', blue),
      spot('M20 54L28 49 31 54 20 56ZM44 54L36 49 33 54 44 56Z', red),
      pen('M30 12Q32 10 34 12M32 49V56', slate, 1.8)
    ),
    gull: mark(
      path('M4 24Q16 17 31 32Q41 17 60 22Q42 25 35 39L30 41Q20 28 4 24Z', paper, '#447a91', 1.8),
      spot('M8 24L18 24 23 29ZM38 32L44 25 54 23Z', shade),
      spot('M29 41L35 39 31 44Z', '#eaa942')
    ),
    statue: mark(
      path('M18 54L21 44H42L45 54ZM12 54H51V59H12Z', '#e1d1a9'),
      spot('M36 45H41L44 53H36ZM42 55H50V58H42Z', '#879d96'),
      path('M21 45L24 32 21 25 25 19 34 18 40 24 48 20 51 24 40 32 36 30 41 45Z', deep),
      path('M21 26L16 37 22 38 27 27M29 42L30 27 26 20 34 19 32 26 35 42Z', mint, ink, 1.5),
      path('M30 6Q39 5 38 16L43 21Q36 23 33 19Q30 24 25 17Q19 11 30 6Z', '#71ab92'),
      spot('M27 13Q33 15 34 9L35 15 31 19 28 17Z', '#a0d2ad'),
      path('M47 21L52 15 55 17 51 24Z', mint, ink, 1.6),
      path('M8 28H26V32H8ZM12 32H22V45H12Z', '#619e8d', ink, 1.9),
      path('M9 45H43V49H9Z', '#d6cca9', ink, 1.8),
      pen('M25 52H34', teak, 1.8),
      pen('M9 57L6 50M9 57L12 52M50 57L56 50M50 57L47 52', deep, 1.9),
      circle(6, 50, 3.2, rose, 1.1), circle(12, 52, 2.7, gold, 1.1), circle(56, 50, 3.4, red, 1.1)
    ),
    fog: mark(
      path('M6 37Q13 12 22 26Q36 7 43 19Q53 9 60 31Z', '#a1c5c1', slate, 1.8),
      path('M7 50V35L19 24 31 35V50ZM27 48V30L41 19 55 30V49Z', '#ffefc5'),
      path('M3 35L19 21 31 33 28 36 19 28 7 38Z', '#608d9c'),
      path('M23 31L41 15 59 30 55 34 41 22 28 34Z', red),
      spot('M16 39H22V47H16ZM32 35H39V41H32ZM45 34H51V40H45Z', slate),
      pen('M3 46H29M18 51H61M7 56H34M40 56H55M36 42H59', '#6199b2', 4),
      pen('M3 45H29M18 50H61M7 55H34M40 55H55M36 41H59', paper, 2.6)
    ),
    sand: mark(
      path('M5 37Q16 25 29 29L38 27Q53 22 60 42L52 53H10Z', sand, '#bd844e', 1.9),
      spot('M6 38Q20 52 34 39Q43 32 59 42L55 50 18 53 7 49Z', '#67c9cd'),
      pen('M7 38Q20 52 34 39Q43 32 58 42', paper, 3.3),
      pen('M11 51H28M32 51H41M44 48H53', sea, 2.6),
      circle(9, 30, 1.5, '#cd823f'), circle(51, 19, 1.9, '#da944d'),
      glint(24, 22, 17), glint(42, 27, 10), glint(20, 44, 8),
      glint(44, 48, 9)
    ),
    tram: mark(
      pen('M7 5H56M8 56H55M5 60H59M20 51L12 60M43 51L51 60', slate, 2.3),
      path('M31 5L41 10 31 16 21 10Z', 'none', ink, 1.8),
      path('M13 51V20Q13 14 22 14H42Q51 14 51 20V51Z', '#ffedbb'),
      path('M13 34H51V49L45 52H19L13 49Z', deep),
      spot('M14 35H50V39H14Z', gold),
      path('M17 23H47V33H17Z', '#6db7c7', ink, 1.7),
      spot('M18 24H25L19 32H18ZM33 24H39L32 32H27Z', '#bde8e8'),
      pen('M26 24V32M38 24V32', ink, 1.8), pen('M25 19H39', slate, 3.3),
      circle(32, 41, 4.8, '#ffe078', 1.7),
      pen('M18 49H46', ink, 2.2)
    ),
    park: mark(
      path('M6 38Q3 31 9 27Q3 17 14 15Q15 5 24 9Q32 5 36 14Q45 16 41 25Q48 34 36 36Q31 40 24 36Q15 41 6 38Z', '#9bd276', deep, 2),
      spot('M8 34Q14 37 22 26Q27 33 39 24Q45 35 34 34Q26 38 24 34Q13 40 8 34Z', '#53af86'),
      pen('M20 24V53M12 28L20 35 30 25', teak, 3.3),
      pen('M12 22Q14 17 19 17M23 14H26', '#e4f59e', 2.9),
      path('M26 33H56V43H26ZM24 44H58V49H24Z', '#e49250'),
      pen('M26 38H56M29 49V55M52 49V55', ink, 1.9),
      pen('M4 55H59', deep, 2.3),
      circle(9, 50, 3.1, '#ff92aa', 1.25), circle(14, 51, 2.5, gold, 1.2)
    ),
    hydrangea: mark(
      path('M32 57Q9 59 4 36Q25 34 32 57Q45 32 61 37Q57 56 32 57Z', mint, deep, 2.1),
      pen('M13 44L32 56 53 43M23 51L23 47M42 51L45 45', deep, 1.9),
      path('M15 28Q10 19 19 17Q16 9 25 10Q31 1 37 9Q45 8 46 16Q54 19 48 27Z', '#9ca8e8', '#405f96', 2),
      path('M7 33Q2 26 12 21Q15 15 24 20Q31 18 33 26Q43 31 35 39Q35 48 23 45Q14 51 11 42Q1 41 7 33Z', '#699fdd', '#3d6399', 2),
      path('M30 34Q25 27 34 24Q37 16 43 21Q51 15 54 25Q63 29 57 36Q60 44 49 43Q42 50 38 43Q26 44 30 34Z', '#bd9cdf', '#685299', 2),
      pen('M15 26L23 34M23 26L15 34M38 27L46 35M46 27L38 35M28 10L34 16M34 10L28 16', '#fff6f3', 3.1),
      circle(19, 30, 2.3, gold), circle(42, 31, 2.3, gold), circle(31, 13, 2, gold),
      circle(24, 40, 2, '#c4e8fd'), circle(50, 37, 2.5, '#efd7fc'), circle(11, 36, 1.7, '#c4e8fd')
    )
  }
  window.NijiSymbols = Object.freeze(icons)
})()
