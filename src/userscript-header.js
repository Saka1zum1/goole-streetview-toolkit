// ==UserScript==
// @name         Google StreetView Toolkit | Panorama Downloader
// @name:zh-CN   谷歌街景助手 - 全景下载
// @name:zh-TW   Google 街景助手 - 全景下載
// @name:ja      Google ストリートビュー ツールキット | パノラマダウンローダー
// @name:fr      Google Street View Toolkit | Téléchargement de panoramas
// @name:de      Google Street View Toolkit | Panorama-Downloader
// @name:es      Google Street View Toolkit | Descargador de panoramas
// @name:ru      Google Street View Toolkit | Загрузчик панорам
// @description        find exact time | download panorama | seen/bookmark history | copy metadata field | save to MMA | unlock minimap zoom
// @description:zh-CN  获取精确拍摄时间 | 下载全景 | 浏览历史与书签 | 快捷键复制元数据字段 | 导入 Map Making App | 解除小地图缩放限制
// @description:zh-TW  查詢精確拍攝時間 | 下載全景 | 瀏覽紀錄與書籤 | 快捷鍵複製中繼資料欄位 | 匯入 Map Making App | 解除小地圖縮放限制
// @description:ja     撮影日時の確認 | パノラマ DL | 閲覧履歴・ブックマーク | メタデータ項目のコピー | Map Making App へインポート
// @description:fr     Date de capture exacte | Télécharger panoramas | Historique vu/signets | Copier un champ métadonnée | Import Map Making App
// @description:de     Genaues Aufnahmedatum | Panoramen laden | Verlauf & Lesezeichen | Metadatenfeld kopieren | Map Making App Import
// @description:es     Fecha exacta | Descargar panoramas | Historial visto/marcadores | Copiar campo de metadatos | Importar a MMA
// @description:ru     Точная дата съёмки | Загрузка панорам | История и закладки | Копирование поля метаданных | Импорт в MMA
// @namespace    https://greasyfork.org/users/1179204
// @version      3.0.3.1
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
