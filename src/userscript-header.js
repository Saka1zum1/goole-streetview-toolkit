// ==UserScript==
// @name         Google StreetView Toolkit | Panorama Downloader
// @name:zh-CN   谷歌街景助手 - 全景下载
// @name:zh-TW   Google 街景助手 - 全景下載
// @name:ja      Google ストリートビュー ツールキット | パノラマダウンローダー
// @name:fr      Google Street View Toolkit | Téléchargement de panoramas
// @name:de      Google Street View Toolkit | Panorama-Downloader
// @name:es      Google Street View Toolkit | Descargador de panoramas
// @name:ru      Google Street View Toolkit | Загрузчик панорам
// @name:pl      Google Street View Toolkit | Pobieranie panoram
// @name:it      Google Street View Toolkit | Download panorama
// @name:tr      Google Street View Toolkit | Panorama indirici
// @name:id      Google Street View Toolkit | Pengunduh panorama
// @name:ko      Google 스트리트 뷰 툴킷 | 파노라마 다운로더
// @name:th      Google Street View Toolkit | ดาวน์โหลดพาโนรามา
// @name:ar      مجموعة أدوات Google Street View | تنزيل البانوراما
// @name:pt-BR    Google Street View Toolkit | Baixador de panoramas
// @description        find exact time | download panorama | history & bookmarks | metadata copy | MMA import | minimap zoom | Core toggles
// @description:zh-CN  精确拍摄时间 | 全景下载 | 浏览历史与书签 | 复制元数据字段 | 导入 Map Making App | 小地图缩放 | Core 性能开关
// @description:zh-TW  精確拍攝時間 | 全景下載 | 瀏覽紀錄與書籤 | 複製中繼資料欄位 | 匯入 Map Making App | 小地圖縮放 | Core 效能開關
// @description:ja     撮影日時 | パノラマ DL | 履歴・ブックマーク | メタデータコピー | MMA インポート | ミニマップ | Core 切替
// @description:fr     Date exacte | Télécharger panoramas | Historique | Copier métadonnées | Import MMA | Minimap | Options Core
// @description:de     Aufnahmedatum | Panoramen laden | Verlauf & Lesezeichen | Metadaten kopieren | MMA-Import | Minimap | Core-Dienste
// @description:es     Fecha exacta | Descargar panoramas | Historial | Copiar metadatos | Importar MMA | Minimap | Servicios Core
// @description:ru     Точная дата | Загрузка панорам | История | Копия метаданных | Импорт MMA | Миникарта | Переключатели Core
// @description:pl     Dokładna data | Pobieranie panoram | Historia | Kopiowanie metadanych | Import MMA | Minimapa | Usługi Core
// @description:it     Data esatta | Download panorama | Cronologia | Copia metadati | Import MMA | Minimappa | Servizi Core
// @description:tr     Kesin çekim tarihi | Panorama indir | Geçmiş | Meta veri kopyala | MMA aktar | Minimap | Core anahtarları
// @description:id     Waktu pemotretan | Unduh panorama | Riwayat | Salin metadata | Impor MMA | Minimap | Tombol Core
// @description:ko     정확한 촬영 시각 | 파노라마 다운로드 | 기록·북마크 | 메타데이터 복사 | MMA 가져오기 | 미니맵 | Core 설정
// @description:th     เวลาถ่ายภาพ | ดาวน์โหลดพาโนรามา | ประวัติ | คัดลอกเมตาดาตา | นำเข้า MMA | มินิแมป | สวิตช์ Core
// @description:ar     وقت التصوير | تنزيل البانوراما | السجل | نسخ بيانات وصفية | استيراد MMA | الخريطة المصغرة | خدمات Core
// @description:pt-BR  Hora exata | Baixar panoramas | Histórico | Copiar metadados | Importar MMA | Minimapa | Serviços Core
// @namespace    https://greasyfork.org/users/1179204
// @version      3.0.4
// @author       KaKa
// @license      MIT
// @include      *://maps.google.com/*
// @include      *://*.google.*/maps/*
// @exclude      https://ogs.google.com
// @exclude      https://accounts.google.com
// @exclude      https://clients5.google.com
// @icon         https://www.svgrepo.com/show/485785/magnifier.svg
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @grant        GM_addStyle
// @grant        GM_download
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @run-at       document-start
// @connect      vs-update-map.netlify.app
// @connect      cdn.jsdelivr.net
// @connect      google.com
// @connect      maps.gstatic.com
// @connect      streetviewpixels-pa.googleapis.com
// @connect      cdn.discordapp.com
// ==/UserScript==