// ==UserScript==
// @name         Google StreetView Toolkit | Panorama Downloader
// @name:zh-CN   谷歌街景助手 - 全景下载
// @name:zh-TW   Google 街景助手 - 全景下載
// @name:ja      Google ストリートビュー ツールキット | パノラマダウンローダー
// @name:fr      Google Street View Toolkit | Téléchargement de panoramas
// @name:de      Google Street View Toolkit | Panorama-Downloader
// @name:es      Google Street View Toolkit | Descargador de panoramas
// @name:ru      Google Street View Toolkit | Загрузчик панорам
// @description        find exact time | download panorama | compare coverage | save locations to MMA | copy short link | unlock minimap zoom
// @description:zh-CN  获取精确拍摄时间 | 下载全景图片 | 对比历史街景 | 保存地点至 Map Making App | 快捷键复制短链接 | 解除小地图缩放限制
// @description:zh-TW  查詢精確拍攝時間 | 下載全景圖片 | 匯入位置至 Map Making App | 快捷鍵複製短連結 | 解除小地圖縮放限制
// @description:ja     撮影日時の確認 | パノラマ画像のダウンロード | Map Making App への地点インポート | 短縮リンクのコピー
// @description:fr     Obtenir la date de capture exacte | Télécharger des panoramas | Importer des lieux dans Map Making App | Copier des liens courts
// @description:de     Genaues Aufnahmedatum ermitteln | Panoramen herunterladen | Orte in Map Making App importieren | Kurzlinks kopieren
// @description:es     Obtener la fecha de captura exacta | Descargar panoramas | Comparar coberturas | Guardar ubicaciones en MMA | Copiar enlaces cortos
// @description:ru     Получать точную дату съёмки | Скачивать панорамы | Сравнивать покрытия | Сохранять места в MMA | Копировать короткие ссылки
// @namespace    https://greasyfork.org/users/1179204
// @version      3.0.2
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
// ==/UserScript==
