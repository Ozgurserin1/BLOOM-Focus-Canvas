
import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

// BLOOM - Multicolour Neon Portrait
// Vector lines traced from the approved portrait.
// Functional component only.

const PORTRAIT_PALETTE = [
  '#19e8ee',
  '#49a7ff',
  '#b96bff',
  '#fa4fdf',
  '#fb81ae',
  '#ffbd54',
  '#f9dc88',
  '#68f3a3',
  '#d3ccff',
];

// Compact SVG coordinates.
// Each row begins with a colour index.
// Coordinates are stored at 0.1-unit precision.

const DATA = `
BMki4MYjKMYjWMMjuMMkAMGkGMGlOMMlUMMlsMSlyMSmEMYmKMkm6NIoCNUoONaogNsoyN4pKOQpiOQpoPwrIP2rIQgrsREr-RQsKSks0Sws0TgtMTytMUcteU0teU6tkVMtkVStqVwtqV2twWytwW4t2YSt2YYtwZUtwZatqZ4tqZ-tkbAtYdEsidQsWdusKe8rOfCrOg0pWg0pQhGo-hYoahkoOiCnSiCnGiUmciUmKiamEialsiglmigkYiakSiakAiOjo
DSAqSSqqwT-raUKraU0rsVeryVkr4WCr4WIr-W-r-XEsEX0sEX6r-Ywr-Y2r4ZUr4ZaryZsryZyrsaWrmaorabGrUcCq2cOqqcgqkdWp6dcp6eeo-eeo4e8oae8oUfsnYgWmEgWl4gilggilOgolIgukYg0kSg0kGgukAg0j6g0jugujogujQgojKgiisgKiU
BL6jiL0kGLukMLul4L0l-L0mWL6mcMAnAMMnSMMneMYnwMYn8MkoUMwogNIpQNapiNapoN-qSN-qYPer4Pkr4Qgso
Ffme2fge2fUfCfUfIewfyewf4d0g0dug0dWhMdQhMc-hecghwbMi-aojQacjcaQjcZmjuZOjuZIj0YYj0YSj6WCj0
DacuIaouIbAt8bSt8bYt2cItqcmtYcytYeMsofarsfgrshMqAhMp6iIosi4nGi-mijEmcjEmEjKl-jKlm
BIiqAIipuIopoIopWIupQIuo4I6ogI6oOJAoIJGnqJem6JemuKUlCKgk2KmkkKykYK-kALWjoLijQ
DMqsQL0qkL0qYLoqGLop6Lip0LipoLQo-LQosLKomLKoULEoOLEn2K-nwK-nMK4nGK-l4
IjunYjunwjon2jiomjcosjEqAi4qSiyqwimrCimrOiargiarsiOr4iOsEiCsc
GREp0P8osP8omPYoCPYn8O0nMOKl4OKlsN-lUN4kkNykeNyj0N4jo
Fi4TOi4Tmi-Tsi-UWi4Uci4UuimVYimWaigWgigW4iaW-iUXiiOXo
DRcRQR0RKR6RESGRKSMRETCRKT4RoUiSMUiSYUcSeTgSeTaSkTISk
CXuHgWOHIV8G8VwG8VAGkTyFoTsFoTUFQS2E-SkE-SMEsRQEm
EcIQ-bMREaoRWacRiZyR6ZgSMZgSSZsSeZ-SeaKSSaQSYa6Se
DYwgKYYf-YMf-YGf4Xuf4XofyWsfyWmf4WUf4WOf-V8f-VwgE
EiITCiOTIiOT-iUUEiUUiiaUoiaWCiUWIiOWgh8Wyh8XciIXo
EZCUWZOU0ZyVYaKVkacVkaiVqbMVqbSVwduVwd0VqeMVq
CGqlgHIlOHUlOIEk2IQk2IWkwIikwIokqI0kqI6kkJkkY
ADYmuEImWEUmKHgkkHskkIEkYIQkMIikMJAj6Jej0KOjc
FUiHCUKG8UEG2TyG2TsGwTaGwTUGqSwGqSqGkSSGkRiG8
ETyVqTaVqTUVwSqVwSkV2P8V2P2VwOoVqOiVkOQVkOKVe
ET4FKUWFoUcFoUuF6VAGAVMGMV8GkWIGkWmG2WyG2XQHI
BjckAkSkqlalOmElamilsmulsnemEnqmQoUmopWnk
FZCY8ZUY8ZgY2Z4YYZ4XoZsXQZUWyZUWmZIWaZIWO
IVYY2VSY8U0Y8UoY2UKYSUKXuUQXoUQXcUiW-U6Wm
AWOEUWOEaW-FEXEFEXWFWXoFcYYGAYSGGYwGwYwHC
GZOQmY8QmYwQsYeQ-YSRWX0RWXuRQWaRQWURWVeRW
FQURQQgREQ4REQ-Q-RKQ-RQQ4RoQ4RuQyTIQy
CbAkMZImKYYmoYMmoX0m0Wam0WUmuWCmuV2mo
CmclImQk8l4kwlskwlUkklIkYkqkMkGjui4jK
CZUHCZUGkZOGeZOGMY8FuYYFKYYFEXEDwW4Dq
AMSQgMMQaMMQIMGQCMGPeMAPYMAO6L6O0L6Oi
ChGZ4hAZ-hAaig6aog0bkgubqgocUgWc-
EV2YMWUYqWUYwWyZIXWZIXuYwXuYqYSYM
CQIFiQUFiQaFcQyFcQ-FQR0FQR6FWSGFW
AMePwMYPqMYPMMePGMeOoMkOiMkOQMqOK
GNUOKNUOWNIOoNIPYNCPeNCQaM8QgM8Qs
DVkSMV2R0WIR0WORuX0RuX6R0YGR0YYSM
FfUlOfalIfakkfgkefgjofmjifgjWfmiI
APShGPSg0PMguPMgcPSgQPMgKPMf4PGfy
CWmCEWyB4XiB4XoB-YSCEYYCKYwCQZaC0
CewSYd6RodoRodWRWcsRKcmREcaREcUQ-
CauC6acCoaKCiZsCKZIB4YkByYeBsYMBs
FTCHsUEHmUKHgUiHgUoHaVAHaVGHUVwHU
DVkcgWOcgWUcmWscmWycsXicsXocm
EaodQaQdWZ-diZydiZgduZCd0Y8d6
Ec-GkdEGqdQGqdiG8duG8eeHmekHm
FiIXuiIYqiCYwiCY8hwZgheZyhMZy
CRQEORcEORiEUSMEUSSEaTCEmTgE4
EfaIufmJGf4JYgKJ8gWKIgWKagoK-
CVkjuVGjuVAjoUujoUojiUcjiUQjW
CjWlgjclmjcmujWm0jWnMjQnSjQne
BE-oCFQnwGMnMHCmiHgmWH4mEIEmE
CUiCcUKCiUECcTyCcTsCWTICWTCCQ
FXQHsXEHsWsHgWOHgWIHmVeHsVAH-
DL0S8L0TsL6TyL0UWMAUuMAVAMMVM
FcgSAcgSGcOSYcCSebwSebSSAbSR0
DMeXoMeYYMYYeMeZCMqZaM8ZsNOZy
DhGZshMYShSYMhSXKhYXEhYWUheWO
DeeFKeeFcekFiekGMeeGSeYGqeMG2
APMfIPqfsPqfyQmguQsguRuhkR6hk
FVSW4VYWyVYWgV8VeV8U0WCUuWCUi
FR0SSSSSkSYSeSkSeS2SMS2SG
GYqSkYwSkZOTIZUTUZUTgZOTm
EYqnSYSneX0nkXunqWgnqWUnk
CYSCoX0CWXQCQXKCKWsCKWmCE
AL0SGLoSGLiSALiRuLuRiL0Ri
ANUZyNaZ4NaacNgaiNga6NmbA
Ffggcfagifag6fUhAfahGfUhe
CSkOuS2OuS8OoTIOuTOOoTaOo
Bh2Q-h2QahwQUh2QOh2QChwP2
AWCa6V8a6VqbMVkbeVYbqVSbk
Fg6FuhGFWhGE-hAE4hAEmguEC
EhGOEhGOQhSOohSPMhYPShYRK
ANOIcNIIWNIH-NOH4NUHaNmG8
DTadKTydQUQdiUcdiVGd0VYd0
CeMSed0SYduSSdiSSdWSedKSe
GjER0i-Rui-RiisRQigRQiaRW
FPGi-PGjKPAjQPAj0PGj6PMk8
CPqG2PYG2PGHCO6HCOiHOOWHa
DcsDSdKDkdcD2diD2d0EId0EO
IQycsQsdEQmdKQmdWQydiQyd0
AZaFuZaFWZCEgYMDqXoDYXWDY
EbeQscmQscsQydEQyduREekRu
CQIGkQUGYQ-GGRoGGRuGMSGGM
IjQlajKkYjEkSjEkAi4juiyjQ
ArOnMpQmKpEmKoml4oal4nela
BWsBmWgBgWOBgWIBaVqBaVkBU
ANCWmNCXWNIXcNIYSNOYYNUZs
EVqYMVeYGVGYGU0YYU6Yq
ASkCQSeCKR6CKR0CQRoCQ
GjESAjESMi-SSi-TIi4TO
ARKDGREDAQmDAQOCoQOCc
Bh8TIh2TOh2UWhwUchwUo
IU0ZmU0ZsUiZ-UcZ4UQZ-
DRoQUSAQUSGQaTsQaTyQg
CW4bMWybSWybeWmbqWmb2
IbqF6beGGbeGMbGGkbAGk
APGEgPAEmO0EmOKE4NmFi
EaWFQaWFcacFiacF6aQGS
Ib8GMcUF0cUFucsFWcsFQ
Ch2R6hqR6heSGhYSShYSq
EU0acUca0UcbAUQbSUQbk
AfsewfyekfyeSgKdogKdc
DWgZsWmZmWyZmW-ZyW-Z4
DdEP2c-PwcgPwcaP2cOP2
Db2C6b8DMcUDkcUDqcsEI
GR0HyTIHOTmHOTsHIT4HI
AT4BmTyBgTUBgTOBaS2BU
AWIEOWCEOVkDwU6DYTyDG
BJqkeJek2IilyIclyIQl-
AOWdoOcd6OoeGO0eeO6e2
CZsb2ZmcCZabwZUbYY2bA
CiaPwiUQIiOQOiOQmiIQs
BhAGAhGGAhYFuheFiheFQ
DZUcgZOcmZCcmY8cgYkcg
IVSBsUiBsUcByUQByUKBs
BfaREfmREfsQ-fsQ4fgQs
BX6BOXoBOXiBIXEBIW-BC
FiCS2igSSigSMisSAi-R6
COiIiOuIEPMHgPMHaPwG8
FheVShYVMheVAheSwhYSq
DhqMkhwMqhwM8h8NOiCOK
ClUqSmcpKmcpEm0omnGn2
DXiC0W-CuWmCiVkCiVeCc
AWUEOWmEOWyEaXcEsYGFK
CTmcmTgcaTgcOTmcI
CheJqhAJMgoJAgcJA
AMwGANUGAN4FuOEFu
FMGigMeiUMwiCNCh8
CYea6YGaiYAaoXuaK
DYea6YebGYkbMYkbk
IhAIcg0IcguIigWIi
FgEFif-Fcf-FKfyEy
AWCBCV8BIVqBIVkBO
IbGbSbMbYbGbebAbY
BhMIchqIchwIWiIIc
FbMTObYTObwTacITa
AXubMXua6XiauXcaQ
DbAFobAGAa0GYa6Gk
BaEFiaKFuaKGGaEGM
CYGA2YSA8YkA8YqBC
DW4ECWgD2WUDqVqDe
Iaucga0caa6cga0cm
BVkSYVkSeVwSqVwS2
DQaOiQmOiQsOcREOc
FNyL0N-LcN-LQOKK-
Dc-GkcyGkcsGecIGe
DfOQIfUQOfgQOfsQC
BMqi4Mwi-NCisNCim
IacEIacEaaoEsaoFQ
DhkVYhwVkhwV8heWO
INaMqMwNOMkNmMeNg
BWgF6WaGAWUF6WaF0
CVkb8VkcCVwcOWCb8
AMwKCM2J8M2JqM8Jk
DVkjuVqjoV2joV8ju
CNOKsNOKmNaKaN-KI
ISGOoSAOuR6OoSAOi
DduEUdEEIc-EUdKEg
CQaGAQOGGP2GGPMGe
AMqS8MwTCMwTaM2Tm
CRcO0RiO6R6O6SGPA
FNgMwNgNINmNONgNa
APAhYPGhePGhqPAhw
BWyZ-WsaEWsaQWUao
DiaRciaRuiUR0iIR0
AdcQCdWQIcgQIcaQO
BaQcgaWcsaQcyaKcs
DfyhSf-hSgchkhYig
CRKOiQyO6QmO6QOPM
Dh8SAh8Seh2SkiCS2
Fg6TCg6S2g0Swg0SM
GbeQUbYQaa6Qaa0QU
ANIGqNOGeNaGSNgGS
CZacgZmcgZ4csaEcm
AaEQaaKQUaWQUacQa
FaEQaaKQgaWQgacQa
EVka0VYbAVSbYVMbe
EiyK4i4LEi4LciyLi
IfUFifIFWfIFKe8E-
BQgDwQmD2Q4D2REDw
DbADkbADea0DSaQDA
FR0cmSAcOR6cISAb8
EUKPqUEPkT-PqUEPw
CZ-keZmkwY2lIYqlI
FNUUcNaUWNaUKNOUE
BfCQOfIQafUQmfaQm
ARucsRocyRicsRicg
FZUZgZIZUY8ZUYwZI
DMYXiMSXcMSXKMMW-
DUQZ-TyacTOauS8bG
BbAb8a6b2bAbwbGb2
FK-jKK-jELKi4L0ig
BPGiyPGimPAigPAh8
FV8S2WCSwWCSYWISM
DL0S2LuSqL6SYL6SM
DZgZ4ZaZ-ZgaEZmZ-
GeYQOeSQUcgQUcaQO
Dh8Luh2Loh2LWhqK-
BT4BsTmB-TaB-TCCQ
IQsE-Q4EyREEyRKEs
DiyLiimLWigK-iIKg
FRiQaRcQgRQQgRKQa
BM8igM2igMqisMqiy
BMGMYMAMeL6M2LuNC
FQyb2Qyb8QgcIQaca
CXiAeXoAkX0AkYAAw
BTUb8TObwTgbeTmbe
DT-QmUEQsUQQsUWQm
Ig6RKg6RchARihASe
IeAPkd0PkdcPYc4PY
DT-FEUiFKVeFoWIF0
AMAJGMAJYL0JwL6J8
IMeMwMqMSNgLcNmLc
DXub2XWcCW4cCWmb2
AigIKiUH-h8H4h2Hy
CbwF0bwFub8FicCFK
FV8UKV8T-V2T4V2TU
BRKcgQ-cyQ-c-REdE
DTgOoTmOiT4OiUQO0
AVqZ4VeaKVkaQVGao
FdEd6dEeGdQeSdWeM
DhMGYhSGShYGYhSGe
DZ-PwZ4PqZyPwZ4P2
BbYdEbkdQbqdKbqc-
CigOcimOoigO0igPS
FSecCSeb8SqbwSwbw
GO6fOO0fUO0fgO6fm
CVYCiVSCoU0Cu
IMGSGMYSGMeSS
ARoC6RuCuR6Cu
EisMeigMMigMA
FYeYGZCYGZIYM
CYea6Yka0Yeac
CYqTIYqS8YkS2
BZ-bkZ-bwaEb2
FgiUKgiT-goT4
BLoMSLuMYLoMk
DaEb2aQbeaucC
EUuZgUcZgUQZm
CiCQOiCQmiIQs
EVed0Vkd6YSd6
GM8VwNCV2NCWI
EYwHOYwHUYkHg
DZCaEZIZ-ZCZy
BQCFKPeFQOiFu
AWCBCVwA2VAA2
AWCBCWOA8W4A8
GU0TOU0TIVMSw
Ah2GeiCGMiCF6
DbSCWbMCWa6CE
IMeNIMeNUMYNa
CR0SSRiSARiR6
BTUaWTCaoSwao
Cc-c4c4cgcgcI
AX6A2XEA2W-A8
FhANahGNghGN4
FgiUigcUcgiUQ
EVYSYVYSqVSSw
IYeS8YeTIYkTO
BRibMRubMR0bG
FdcekdieedieS
GOQQ4OEQsN4Qs
Ffse8fsf4fmf-
Dc4OQdEOKdKOW
BNCUEM2T4M2Ty
BRKcCRubeR0bk
EdcdKdcdQdodc
BQ4eMQ4d6Qyd0
Dc-GkdEGedQGe
CTaDSTmDYTsDM
FZOO6ZIPAZOPM
DPqQOPwQIP8QI
BPqQOPeQUOuQU
BPqQOPwQUP8QU
BfgF0fmF6fmGM
GfmgcfsgifshM
DiUNIiUM8iOM2
CR6a0SAauSMau
ATCSeTOSGTOR6
FgiFQgoFKgiE-
IS2csSwcmSwcO
IY2aWZIacZUao
IVAbYUubwUocC
DbMOcbAOQa6OQ
AbARobASMbGSY
ARWR6RWSSRcSe
GNIQ-NIRKNCRQ
FYwP2YkP8YYPw
EPYPAPeO0PqO0
BVeEgVwEmWOE-
GU0TaU0TsU6Ty
GRKHIQyHOQgHg
CUEZ4TyZ4TaaE
DVkjuVqj0V2j0
DiILKiOLQiULu
CMeT-MeTaMYTO
CZUAqaEA2aQBC
FYYO6YYPGYkPS
CY2bwY8cCZUca
FVGZUU6ZUU0Za
AbYQOa6QOa0QU
CbYOcbkOcbqOW
IfaGYfaGwfOHI
BMqUWMqUKMkUE
EewO6ekOueeOu
ALoMMLuMGLuL6
BTOcsTIcUTUb8
Fe2F0ewFQekFE
CgWGegWF0gKFi
Bf4Qaf-QggQQg
CcsGGcmGGcaGS
CS2DMSkDYSMDe
CaKB4Z4BmZIBI
CUoCuUQCuT4C6
BhkHOh2HOh8HU
CVYRQVYRKVMQ-
EdEP2dcP2diP8
FYMS8YSTgYkT4
DM2VwMqWIM2Wa
DigJYimJkimJ2
DL6S2MAS2MYTO
Fd0DAeADMeADY
CTsbkTybkT-bY
DN4HyNyHyNgIE
FOcKIOcKaOKKs
GdEbedEbYcybM
DiIMAiOMGiUMe
EXoeYXueeYYee
FfshYfshwfmh8
IVGb8VGbqVMbk
FguTagoTggoTy
ChqKyhkKshkKg
Ac4Ruc4SAcySM
IbScUbScObGcC
IMAisL6i-LujE
ISAdiR6dcR6dQ
ASAdiSGdiSSdW
EbkcObkcmbqcs
AiyHsigHgiUHg
ANsbkNsb2Nyb8
IY2PYY8PeY8Pw
BfaGMfaGAfUF6
HaEQaZsQaZmQg
IhYjEhSi-hSis
ARQDGRWDARiDA
Fd6QIeSQIeYQO
Dd6OWd0OQdoOQ
Dd6OWeAOWeGOi
DfaHmfUHsfCHs
EfaIoe2IEewHy
EZ-Z4ZyZsZmZs
FVYPSVSPMVYO0
ChkK4heK4hMKm
CN4KaNsKmNUKy
EYGb2YScCYYb8
CeSO6eMO6eAOu
IN-H4N-H-NyIK
AN-b2N-bkN4be
AN-b2OEb8OEcO
AQgDwQyDeQ4De
GbYaQbqaQcCao
BLuLuLuLWL0LQ
Ff4Esf-EsgWFE
AgQdKgQdWgKdc
FPkRoP8RWQORQ
CQaQCQUP8QCP8
CMkLiMwLWM8K-
ER6TgSkTaS8TO
DX6a6YAbeX0b2
ANIJSNUJGNgJG
DauOQaiOQacOW
IbeEObqEmbqE4
DcCOib2OWbwOW
HcmSqcISqcCSw
EWUekWOeqWCek
INaMYM8MkMkM8
CUQjWUWjQUKjK
CcIbMcCbGcCa6
AMASAMARuL6Ro
ANmbGNmbYNsbe
CVMUEVYT-VqTU
Db8CEcmCucsCu
BL0L0MALoMGLu
GM8VqM8UuNCUo
EimN4imOWigOc
IMYMYMYMMMkL6
DiCRKiIQ-iIQs
CWgDMW4DMXEDS
BMGLuMGL6MAMA
ISYCoSSCuSGCu
AP8ECQCECQOD2
BfyQafsQafgQm
Cg0HCg6G8g6Ge
AiaG8iIHIiIHU
DSAQCRWQCRQP8
FOEVYN-VSNyVY
EaWHIaiG2aiGk
AOQQaOiQaOoQU
BgcG2giGwgcGk
EhMN-hSN-hwOc
DhSNOhqNmhwN4
DMYUKMYU0MMVM
GNUN4NaNyNaNm
FYwZIYYZIYSZC
Ie8HmfIHafUHg
FSYcmSecgSecO
EducmducgdicU
ALoMqLoM8LuNC
DMMVMMMWmMSWy
CZUbGZUa0Zaau
BaQbMaKbGaQa6
BJ2kSKajuKajo
BVMTIVSTCVSS2
IhkG8hwGwhwGq
DXucmX6cgYYcg
Fi4TOisTCisSw
GPqI0QyHmRQHU
EXWZmXQZsXQZ4
BOoRKOWRKOQQ-
GQUeAQaduQOdi
BNIWgNOWaNIWO
IeePkeSPYduPM
AOKcgOKcUOEcO
IN4jQN-isOciI
BcmeGcmd6cgd0
DfUPYfsPwfsP2
GcaaucaaicUac
DRWcaRccIR0bq
EdKCWcaB4cCB4
GbSSqbeSwb8Sw
BL0NgLuNaLuNC
IhGIWhMH-hSH4
BiUIWiIIKiCIK
AMSIKMSIWMGIo
HeYVqeqVqe2Vk
DSkOcSwOWTIOW
ENyVYNmVSNaU6
APSE4PYE4PkEs
FYqUKYkUQYqUi
FjQLQjKKsi4KO
AZ-G2Z4GwZ-Gk
ISAdESAc4SGcy
CMeXiMkXcMkXE
IOuP8O6P8PAP2
DUEQgUQQgUWQm
BhYHOguHsgiHs
Ib8OucIPAcUPA
IUoCEUuCKVYCK
CjQJ2isJSimJS
EVeP2VkPwVePk
ER0qeRuqeRcqM
DR0qeSGqwSkrC
FZOYSZOYqY8Y2
AMGJAMMJAMSI0
AZgQmZaQsZOQm
CaiECa6Ega6Es
GQUSeQOSeQCSq
AMARiMSRiMYRc
EiyNCiyM2isMw
FekRuewR6ewSA
DTgQmTsQmTyQg
ITCigS8igSMhw
DbSBybABgacBO
BgEHagWHIgWG8
DhYVehYWIheWO
Ec4Cuc-CudWDG
BO0PeOiPwOiP2
CbeOubYO0bMOu
DiON4iOOEigOc
AN4cUNycONycC
IUicmUccsUQcm
GR6HURQHmQ4H-
EY2PMY8PGY8Oi
DZmG8ZsGwZsGS
ANgG2NaGwNOG2
AVGTyVMTsVMTU
EZgPeZUPwZCP2
IbGc-a0cya0cm
DcyOQcsOQcgOc
BnSlmnMlmnGla
FeqD8fUEmfaE4
ChkKghqKahkJ8
CVGcaVScOVeca
BRcd6RcdWRidK
IVkCKWmCE
BWIb2WIbY
ANyQmOEQa
BSMS2SkSw
IS8DMTODM
IU6EIVYEg
BaEb2aEcO
BaicIaucg
EZOHgZaHO
ISwCoSYCo
CU0PYUiPG
BgEG8gQGq
CbGbSaoa6
BRQDYRoDY
AMkQ-MkRQ
DhwOiiIPS
FQIdoQId6
DWgZaWIZm
DcgDGb8C0
ITscsT-cg
CS8CoTUCo
GO6SePkRu
DTgOuT-PG
BQOFKQmFE
BUEb2UEcI
DgWQaf-QO
IP8FiPqFu
FX0SGYGSq
FNCSqNCTm
Fdcbwdubw
DVACcVSCc
DZCGkZCG2
GeqDMfIDw
EbqOQbYOE
DbMHCbwGe
CiCimisjK
DfgIofyIo
ASAheR0hG
ANsG8OWGk
BVeBUUWBa
CUQO6T-PG
AMePwMkQU
Dbqbqb8b8
DbYbAbqbk
Ec4DGdQDM
BdKOid0PA
DVYSMVYRc
GOoJ2PSJG
CaKaoaQa6
Ib8GMbwF6
CiCRciCRu
EiyMAiyMY
BMGKOMeJ2
DZgDAaQDw
DUcVSUKVe
Fcgc4cacO
DT4auTgbA
BSSbkSMb8
DSAOWRoOW
BbkQOcaQO
DbYCQbSB4
AMSQ-MYRW
ChMKIhkKg
ISeDARuDA
BZgaoZ-bM
EKgjcK4jQ
AXEGSWmF6
Ih8jKhwi4
ITIiaS8iC
ChMMSheMk
AWabMWUbk
DYeZmYMZa
BbeFKbYEU
EOchSO0hG
CVAUQUoVG
DfUPSe8PA
IRoECSADq
ILcjKLEjQ
EdWDMd6De
FgEFogEF6
BhGTChYSq
Bcmbqcsb8
EVAaQVSZ-
IhwHsheHy
FeADeeeDw
FfCD2ewD2
ENCRWM2SA
DXKe8XKeY
BPGQyOuQy
GQCR6PMSk
IQyFERcFE
DQaQCQsQC
ChMLWheLo
DSYOKSGOW
CZOBCaKBI
CT-PGUWPe
AUQaiUoaW
Ba0QUacQa
CQOPePqPk
GYkRWYkRo
APwECPYD2
CPwG2QCGq
DaoaibAa6
FRiS8RWTO
AWaFuVYEm
ANmGwOQF6
BMGLuMeLi
BNUiONCig
AN4bYN4bG
AO6FEOiFc
Ffmf-fmgW
FeYQOeqQO
Fg6FugoFc
BMeKsMALE
Ei4L0iyLi
DhwMGiCMq
CNah8Nyhw
GO6fyO6hA
EOoh8O6h2
DUQECUoEC
GPeJMPSJk
AXQGYXoGe
DMeSeMeSw
ENOIcNgIE
ANOIcNCJG
IREEmQaEm
CcID8aiCK
IMYNmMSOK
ISqdESedW
EWCekVwek
DREdiREdE
BOKQUOWQC
DTIaKSwaW
BdQPAc4O0
CiOJAh2I6
AL0N4L0Nm
IewPSfCPe
BRQRWQmRi
CcgdocgdK
AUua6VAao
CQsGqQOGq
BMqUuMqVA
AM8HCMqHa
IRQPAQsPS
EeMP8duP8
DhMMqheM8
Cb8aubqau
AisIui-JA
AQIDwPeDw
Ec4docmdE
CfmP8fOP2
EcOOccOOK
Cf-HgfgHg
DXcGqYeHg
IRuPSRcPS
AMAJ8MeJe
AMSI0MkIi
DZCC0ZUC6
FgcEmgiE-
CbeOub2Ou
Fg0LigoLQ
FfID8fyEm
GRoHCSMHC
IhkJSheJA
Ih8RQheRQ
AMkQgMkQy
FfsiCf-iI
DbYCWbwCu
IbAOuaoPA
IdicydQcg
Dh8JqiaJ8
DRoqAR6qS
EeGEmd0EU
`;

const ABC =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function decodePair(a, b) {
  return ABC.indexOf(a) * 64 + ABC.indexOf(b);
}

const TRACED_PATHS = DATA.trim()
  .split(/\s+/)
  .map((line) => {
    const points = [];

    for (let i = 1; i + 3 < line.length; i += 4) {
      const x = decodePair(line[i], line[i + 1]) / 10;
      const y = decodePair(line[i + 2], line[i + 3]) / 10;

      points.push([x, y]);
    }

    return {
      color: ABC.indexOf(line[0]),
      points,
    };
  })
  .filter((line) => line.points.length >= 2);

const BASE_FRACTION = 0.07;
const BASE_AMOUNT = 0.72;

function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

const STROKES = TRACED_PATHS.map(({ color, points }) => {
  const distances = [0];
  let length = 0;

  for (let i = 1; i < points.length; i++) {
    length += Math.hypot(
      points[i][0] - points[i - 1][0],
      points[i][1] - points[i - 1][1]
    );

    distances.push(length);
  }

  const fullPath = points
    .map(
      ([x, y], index) =>
        `${index === 0 ? 'M' : 'L'}${x} ${y}`
    )
    .join(' ');

  return {
    color,
    points,
    distances,
    length,
    fullPath,
  };
}).filter((stroke) => stroke.length > 0);

function visibleFraction(progress) {
  const p = clamp(progress);

  if (p <= BASE_FRACTION) {
    return BASE_AMOUNT * p / BASE_FRACTION;
  }

  return (
    BASE_AMOUNT +
    ((1 - BASE_AMOUNT) * (p - BASE_FRACTION)) /
      (1 - BASE_FRACTION)
  );
}

// Return the exact position of the drawing tip.
function partialPath(stroke, fraction) {
  const distance = clamp(fraction) * stroke.length;
  const { points, distances } = stroke;

  let index = 0;

  while (
    index < points.length - 2 &&
    distances[index + 1] < distance
  ) {
    index++;
  }

  const span =
    distances[index + 1] - distances[index];

  const amount =
    span > 0
      ? (distance - distances[index]) / span
      : 0;

  const x =
    points[index][0] +
    (points[index + 1][0] - points[index][0]) * amount;

  const y =
    points[index][1] +
    (points[index + 1][1] - points[index][1]) * amount;

  const prefix = points
    .slice(0, index + 1)
    .map(
      ([px, py], i) =>
        `${i === 0 ? 'M' : 'L'}${px} ${py}`
    )
    .join(' ');

  return {
    path: `${prefix} L${x} ${y}`,
    tip: [x, y],
  };
}

export default function PortraitArt({ progress = 0 }) {
  const p = clamp(progress);

  const exact =
    visibleFraction(p) * STROKES.length;

  const completedCount = Math.min(
    STROKES.length,
    Math.floor(exact)
  );

  const groups = PORTRAIT_PALETTE.map(() => []);

  for (let i = 0; i < completedCount; i++) {
    const stroke = STROKES[i];

    groups[stroke.color].push(stroke.fullPath);
  }

  const active =
    p > 0 && completedCount < STROKES.length
      ? STROKES[completedCount]
      : null;

  const current = active
    ? partialPath(active, exact - completedCount)
    : null;

  return (
    <Svg
      width={300}
      height={300}
      viewBox="0 0 300 300"
    >
      {groups.map((paths, index) => (
        <Path
          key={index}
          d={paths.join(' ')}
          stroke={PORTRAIT_PALETTE[index]}
          strokeWidth={0.48}
          strokeOpacity={0.97}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {active && current && (
        <Path
          d={current.path}
          stroke={PORTRAIT_PALETTE[active.color]}
          strokeWidth={0.75}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {current && (
        <Circle
          cx={current.tip[0]}
          cy={current.tip[1]}
          r={1.8}
          fill="#FFFFFF"
        />
      )}
    </Svg>
  );
}
