GM_addStyle(`
.svt-modal {
	position: fixed;
	inset: 0;
	z-index: 99999;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-direction: column;
}

.svt-modal .dim {
	position: fixed;
	inset: 0;
	z-index: 0;
	background: rgba(0,0,0,0.75);
}

.svt-modal .text {
	position: relative;
	z-index: 1;
}

.svt-modal .inner {
	box-sizing: border-box;
	position: relative;
	z-index: 1;
	background: #fff;
	padding: 20px;
	margin: 20px;
	width: calc(100% - 40px);
	max-width: 500px;
	overflow: auto;
	color: #000;
	flex: 0 1 auto;
}

#mwstmm-loader {
	color: #fff;
	font-weight: bold;
}
.mwstmm-settings {
	position: absolute;
	top: 1rem;
	left: 1rem;
	z-index: 9;
	display: flex;
	flex-direction: column;
	gap: 5px;
	align-items: flex-start;
}
.svt-icon-glyph {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 22px;
	height: 22px;
	color: currentColor;
	pointer-events: none;
	flex-shrink: 0;
}
.svt-icon-glyph svg {
	display: block;
	width: 100%;
	height: 100%;
}
#note-btn.svt-map-float-btn,
#settings-btn.svt-map-float-btn,
#mwstmm-main.svt-map-float-btn {
	color: #fff;
	justify-content: center;
	align-items: center;
}
#mwstmm-main > .mwstmm-settings-option {
	position: absolute;
	width: 1px;
	height: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip: rect(0, 0, 0, 0);
	border: 0;
	opacity: 0;
	pointer-events: none;
}
.svt-map-float-btn .svt-icon-glyph {
	width: 20px;
	height: 20px;
}
.svt-titlecard-icon-btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	color: #9aa0a6;
	transition: color 0.15s ease;
}
.svt-titlecard-icon-btn:hover {
	color: #fff;
}
#note-btn {
 	position: absolute;
width:40px;
height:40px;
	top: 0.85rem;
right: 7.2rem;
 	z-index: 9;
 	display: flex;
border: none;
border-radius: 50%;
background: #00000099;
 	flex-direction: column;
 	gap: 5px;
 	align-items: flex-start;
 }
#note-btn:hover{
cursor: pointer;
opacity:0.8;
}
#note-btn::after{
display:none;
content: attr(data-text);
position:absolute;
top:120%;
left:50%;
transform: translateX(-50%);
background-color: rgba(0, 0, 0, 1);
color: #fff;
padding: 5px;
border-radius: 5px;
font-weight:normal;
font-size: 11px;
line-height: 1;
height: auto;
white-space: nowrap;
transition: opacity 0.5s ease;
}
#note-btn:hover::after {
opacity: 1;
display: block;
}
#settings-btn {
 	position: absolute;
width:40px;
height:40px;
	top: 0.85rem;
right: 7.2rem;
 	z-index: 9;
 	display: flex;
border: none;
border-radius: 50%;
background: #00000099;
 	flex-direction: column;
 	gap: 5px;
 	align-items: flex-start;
 }
#settings-btn:hover{
cursor: pointer;
opacity:0.8;
}
#settings-btn::after{
display:none;
content: attr(data-text);
position:absolute;
top:120%;
left:50%;
transform: translateX(-50%);
background-color: rgba(0, 0, 0, 1);
color: #fff;
padding: 5px;
border-radius: 5px;
font-weight:normal;
font-size: 11px;
line-height: 1;
height: auto;
white-space: nowrap;
transition: opacity 0.5s ease;
}
#settings-btn:hover::after {
opacity: 1;
display: block;
}
#coordinate-altitude-control {
display: flex;
left: 300px;
align-items: flex-end;
text-align: left;
padding: 0 0.3rem;
gap:0.15rem;
color: #fff !important;
font-size: 10px;
margin-bottom: 0;
background: #1f1f1f;
opacity:0.8;
box-shadow: 0 1px 4px -1px #0000004d;
}
#mwstmm-main {
 	position: absolute;
width:40px;
height:40px;
	top: 0.85rem;
right: 4rem;
 	z-index: 9;
 	display: flex;
border: none;
border-radius: 50%;
background: #00000099;
 	flex-direction: column;
 	gap: 5px;
 	align-items: flex-start;
}
#mwstmm-main:hover{
cursor: pointer;
opacity:0.8;
}
#mwstmm-main::after{
display:none;
content: attr(data-text);
position:absolute;
top:120%;
transform: translateX(-50%);
background-color: rgba(0, 0, 0, 1);
color: #fff;
padding: 5px;
border-radius: 5px;
font-weight:normal;
font-size: 11px;
line-height: 1;
height: auto;
white-space: nowrap;
transition: opacity 0.5s ease;
}
#mwstmm-main:hover::after {
opacity: 1;
display: block;
}
.mwstmm-settings.extra-pad {
	top: 2.5rem;
}
.mwstmm-title {
	font-size: 15px;
	font-weight: bold;
	text-shadow: rgb(204, 48, 46) 2px 0px 0px, rgb(204, 48, 46) 1.75517px 0.958851px 0px, rgb(204, 48, 46) 1.0806px 1.68294px 0px, rgb(204, 48, 46) 0.141474px 1.99499px 0px, rgb(204, 48, 46) -0.832294px 1.81859px 0px, rgb(204, 48, 46) -1.60229px 1.19694px 0px, rgb(204, 48, 46) -1.97998px 0.28224px 0px, rgb(204, 48, 46) -1.87291px -0.701566px 0px, rgb(204, 48, 46) -1.30729px -1.5136px 0px, rgb(204, 48, 46) -0.421592px -1.95506px 0px, rgb(204, 48, 46) 0.567324px -1.91785px 0px, rgb(204, 48, 46) 1.41734px -1.41108px 0px, rgb(204, 48, 46) 1.92034px -0.558831px 0px;
	position: relative;
	z-index: 1;
}
.mwstmm-subtitle {
	font-size: 12px;
	background: rgba(204, 48, 46, 0.4);
	padding: 3px 5px;
	border-radius: 5px;
	position: relative;
	z-index: 0;
	top: -8px;
	text-shadow: 0 1px 2px rgba(0,0,0,0.5);
}
.mwstmm-subtitle a:hover {
	text-decoration: underline;
}
.mwstmm-settings-option {
	background: var(--ds-color-purple-100);
	padding: 6px 10px;
	border-radius: 5px;
	font-size: 12px;
	cursor: pointer;
	opacity: 0.75;
	transition: opacity 0.2s;
	pointer-events: auto;
}
.mwstmm-settings-option:hover {
	opacity: 1;
}
#svt-map-list h3 {
	margin-bottom: 10px;
}
#svt-map-list .tag-input {
	display: block;
	width: 100%;
	font: inherit;
border:1px solid #ccc;
}
#svt-map-list .maps {
	max-height: 200px;
	overflow-x: hidden;
	overflow-y: auto;
	font-size: 15px;
}
#svt-map-list .map {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 20px;
	padding: 8px;
	transition: background 0.2s;
}
#svt-map-list .map:nth-child(2n) {
	background: #f0f0f0;
}
#svt-map-list .map-buttons:not(.is-added) .map-added {
	display: none !important;
}
#svt-map-list .map-buttons.is-added .map-add {
	display: none !important;
}
#svt-map-list .map-add {
	background: green;
	color: #fff;
	padding: 3px 6px;
	border-radius: 5px;
	font-size: 13px;
	font-weight: bold;
	cursor: pointer;
}
#svt-map-list .map-added {
	background: green;
	color: #fff;
	padding: 3px 6px;
	border-radius: 5px;
	font-size: 13px;
	font-weight: bold;
}
div[class^="result-list_listItemWrapper__"] {
	position: relative;
}
div[class^="result-list_listItemWrapper__"] .mwstmm-settings-option {
	margin-left: auto;
	line-height: 1;
	align-self: center;
}
.tag-buttons {
margin-top: 10px;
}
.tag-button {
margin: 5px 5px 0 0;
padding: 4px 10px;
border: 1px solid #ccc;
background: #f0f0f0;
border-radius: 4px;
cursor: pointer;
transition: 0.2s;
	font-size: 16px;
	font-weight: bold;
}
.tag-button:hover {
background: #e0e0e0;
}
.tag-button.active {
background-color: green;
color: white;
border-color: green;
}
#svt-compare-btn.zmX2Df {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 27px;
  margin: 0 4px 0 0;
  padding: 0;
  color: #fff;
  cursor: pointer;
}
#svt-compare-btn.zmX2Df[aria-pressed="true"] {
  background: #fff;
  color: #202124;
}
#svt-compare-view {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  pointer-events: none;
  background: transparent;
  user-select: none;
  -webkit-user-select: none;
}
#svt-compare-hud {
  position: fixed;
  z-index: 1000000;
  pointer-events: none;
  font-family: Roboto, Arial, sans-serif;
  color: #fff;
}
#svt-compare-hud .svt-top {
  position: absolute;
  left: 0;
  right: 0;
  top: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  box-sizing: border-box;
}
#svt-compare-hud .svt-address {
  max-width: calc(50% - 90px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  font-weight: 500;
  text-shadow: 0 1px 2px rgba(0,0,0,.85), 0 0 8px rgba(0,0,0,.45);
}
#svt-compare-hud .svt-modes {
  pointer-events: auto;
  position: absolute;
  left: 50%;
  top: 0;
  transform: translateX(-50%);
  display: flex;
  height: 38px;
  padding: 2px;
  border-radius: 19px;
  background: rgba(0,0,0,.6);
  box-sizing: border-box;
}
#svt-compare-hud .svt-modes button {
  border: 0;
  background: transparent;
  color: #fff;
  height: 34px;
  min-width: 58px;
  padding: 0 14px;
  border-radius: 17px;
  font-size: 14px;
  cursor: pointer;
}
#svt-compare-hud .svt-modes button.on {
  background: #fff;
  color: #1a73e8;
  font-weight: 600;
}
#svt-compare-hud .svt-dates {
  position: absolute;
  left: 0;
  right: 0;
  top: 58px;
  display: flex;
  height: 40px;
}
#svt-compare-hud.is-leaving .svt-top,
#svt-compare-hud.is-leaving .svt-dates,
#svt-compare-hud.is-leaving .svt-status {
  opacity: 0;
  transition: opacity .22s ease;
}
#svt-compare-hud .svt-side {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-width: 0;
}
#svt-compare-hud .svt-date {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  max-width: calc(100% - 28px);
  height: 36px;
  margin: 0;
  padding: 0 10px 0 14px;
  border: 0;
  border-radius: 8px;
  background: rgba(0,0,0,.55);
  color: #fff;
  font-size: 14px;
  line-height: 36px;
  cursor: pointer;
}
#svt-compare-hud .svt-date span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
#svt-compare-hud .svt-date svg {
  width: 16px;
  height: 16px;
  flex: none;
}
#svt-compare-hud .svt-side.is-open .svt-date svg {
  transform: rotate(180deg);
}
#svt-compare-hud .svt-date:disabled {
  cursor: default;
  padding-right: 14px;
}
#svt-compare-hud .svt-side.is-empty .svt-date {
  opacity: .85;
}
#svt-compare-hud .svt-date-menu {
  pointer-events: auto;
  position: absolute;
  top: 42px;
  left: 50%;
  transform: translateX(-50%);
  min-width: 168px;
  max-height: 280px;
  margin: 0;
  padding: 6px;
  overflow: auto;
  list-style: none;
  border-radius: 10px;
  background: rgba(32,33,36,.94);
  box-shadow: 0 8px 24px rgba(0,0,0,.35);
  z-index: 3;
}
#svt-compare-hud .svt-date-menu button {
  pointer-events: auto;
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 32px;
  margin: 0;
  padding: 0 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #fff;
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}
#svt-compare-hud .svt-date-menu button.on,
#svt-compare-hud .svt-date-menu button:hover {
  background: rgba(255,255,255,.14);
}
#svt-compare-hud .svt-date-menu i {
  font-style: normal;
  color: #9aa0a6;
  font-size: 12px;
}
button.aLPB6c.svt-pick-left,
button.aLPB6c.svt-pick-right {
  position: relative;
  box-shadow: inset 0 0 0 3px #1a73e8;
}
button.aLPB6c.svt-pick-right {
  box-shadow: inset 0 0 0 3px #f9ab00;
}
button.aLPB6c.svt-pick-left .e7mild,
button.aLPB6c.svt-pick-right .e7mild {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
button.aLPB6c.svt-pick-left .e7mild::after,
button.aLPB6c.svt-pick-right .e7mild::after {
  position: absolute;
  left: 6px;
  top: 6px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 9px;
  background: #1a73e8;
  color: #fff;
  font-size: 12px;
  line-height: 18px;
  text-align: center;
}
button.aLPB6c.svt-pick-left .e7mild::after { content: "L"; }
button.aLPB6c.svt-pick-right .e7mild::after { content: "R"; background: #e37400; }
#svt-compare-hud .svt-x {
  pointer-events: auto;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: rgba(32,33,36,.55);
  color: #fff;
  font-size: 22px;
  line-height: 36px;
  cursor: pointer;
}
#svt-slider {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 28px;
  transform: translateX(-50%);
  pointer-events: none;
  cursor: ew-resize;
  touch-action: none;
}
#svt-slider .svt-handle {
  pointer-events: auto;
}
#svt-slider::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 2px;
  transform: translateX(-50%);
  background: #fff;
  box-shadow: 0 0 4px rgba(0,0,0,.45);
}
#svt-slider .svt-handle {
  position: absolute;
  top: 42%;
  left: 50%;
  width: 36px;
  height: 36px;
  transform: translate(-50%, -50%);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 1px 6px rgba(0,0,0,.35);
}
#svt-slider .svt-handle::before,
#svt-slider .svt-handle::after {
  content: "";
  position: absolute;
  top: 13px;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
}
#svt-slider .svt-handle::before {
  left: 8px;
  border-right: 6px solid #5f6368;
}
#svt-slider .svt-handle::after {
  right: 8px;
  border-left: 6px solid #5f6368;
}
#svt-divider {
  display: none;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 2px;
  transform: translateX(-50%);
  background: rgba(255,255,255,.9);
  box-shadow: 0 0 4px rgba(0,0,0,.4);
  pointer-events: none;
}
#svt-compare-hud .svt-status {
  position: absolute;
  left: 50%;
  top: 92px;
  transform: translateX(-50%);
  font-size: 13px;
  text-shadow: 0 1px 2px rgba(0,0,0,.8);
  pointer-events: none;
}
#svt-cov-bar {
  position: fixed;
  transform: translateX(-50%);
  z-index: 10050;
  display: none;
  align-items: center;
  gap: 4px;
  padding: 4px 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.24);
  font-family: "Google Sans", Roboto, Arial, sans-serif;
  font-size: 12px;
  user-select: none;
}
#svt-map-ctx {
  position: fixed;
  z-index: 10060;
  min-width: 220px;
  max-width: min(280px, calc(100vw - 16px));
  padding: 8px 0;
  border-radius: 4px;
  background: #fff;
  color: #202124;
  box-shadow: 0 2px 6px rgba(0,0,0,.3), 0 4px 24px rgba(0,0,0,.2);
  font-family: "Google Sans", Roboto, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.3;
  user-select: none;
}
#svt-map-ctx button {
  display: block;
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  padding: 10px 16px;
  color: #202124;
  font: inherit;
  cursor: pointer;
}
#svt-map-ctx button:hover {
  background: #f1f3f4;
}
#svt-map-ctx button[data-svt-ctx="copy"] {
  font-weight: 500;
  color: #1a73e8;
}
#svt-minimap-ruler {
  position: absolute;
  inset: 0;
  z-index: 10040;
  pointer-events: none;
  font-family: Roboto, Arial, sans-serif;
  overflow: visible;
  box-sizing: border-box;
}
#svt-minimap-ruler .svt-ruler-card {
  position: absolute;
  left: 50%;
  bottom: 5px;
  transform: translateX(-50%);
  z-index: 9;
  width: min(280px, calc(100% - 24px));
  pointer-events: auto;
  padding: 8px 10px 8px 10px;
  border-radius: 8px;
  background: #fff;
  color: #000;
  box-shadow: 0 1px 2px rgba(60, 64, 67, 0.3), 0 1px 3px 1px rgba(60, 64, 67, 0.15);
  line-height: 1.2;
  user-select: none;
}
#svt-minimap-ruler .svt-ruler-close {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #5f6368;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
#svt-minimap-ruler .svt-ruler-close:hover {
  background: #f1f3f4;
  color: #202124;
}
#svt-minimap-ruler .svt-ruler-title {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 500;
  color: #202124;
}
#svt-minimap-ruler .svt-ruler-hint {
  font-size: 13px;
  color: #5f6368;
}
#svt-minimap-ruler .svt-ruler-total {
  margin-top: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #202124;
}
#svt-minimap-ruler .svt-ruler-svg {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
#svt-minimap-ruler .svt-ruler-fill {
  fill: rgba(32, 33, 36, 0.12);
  stroke: none;
}
#svt-minimap-ruler .svt-ruler-line {
  fill: none;
  stroke: #202124;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
#svt-minimap-ruler .svt-ruler-vertex {
  fill: #fff;
  stroke: #202124;
  stroke-width: 2.5;
}
#svt-minimap-ruler .svt-ruler-vertex-start {
  stroke-width: 3;
}
#svt-minimap-ruler text {
  fill: #202124;
  font-size: 11px;
  font-weight: 600;
  paint-order: stroke;
  stroke: #fff;
  stroke-width: 3px;
  stroke-linejoin: round;
  pointer-events: none;
}
#svt-cov-bar button {
  border: 0;
  border-radius: 999px;
  padding: 4px 10px;
  background: transparent;
  color: #3c4043;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
#svt-cov-bar button:hover {
  background: #e8f0fe;
  color: #1a73e8;
}
#svt-cov-bar button.is-active {
  background: #1a73e8;
  color: #ffffff;
}
#svt-cov-bar button[data-svt-style-btn].is-on,
#svt-cov-bar button[data-svt-pegman-btn].is-on {
  background: #fce8f3;
  color: #c2185b;
}
#svt-cov-bar button[data-svt-pegman-btn] {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px 2px 4px;
}
#svt-cov-bar .svt-pegman-thumb,
.svt-pegman-preview {
  display: inline-block;
  width: 22px;
  height: 24px;
  background-repeat: no-repeat;
  background-size: 22px 96px;
  background-position: 0 -25px;
  flex: 0 0 auto;
}
#svt-pegman-panel {
  --svt-cyan: #1a73e8;
  --svt-ink: #202124;
  --svt-muted: #5f6368;
  position: fixed;
  z-index: 10080;
  left: 50%;
  top: 40%;
  transform: translateX(-50%);
  width: min(420px, calc(100vw - 24px));
  font-family: "Google Sans", "Product Sans", Roboto, Arial, sans-serif;
  color: var(--svt-ink);
  color-scheme: light;
}
#svt-pegman-panel .svt-pegman-sheet {
  background: #fff;
  border: 1px solid #dadce0;
  border-radius: 16px;
  box-shadow: 0 16px 40px rgba(60, 64, 67, 0.28);
  overflow: hidden;
}
#svt-pegman-panel .svt-pegman-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  border-bottom: 1px solid #dadce0;
  font-size: 14px;
  cursor: grab;
  touch-action: none;
}
#svt-pegman-panel.is-dragging .svt-pegman-head { cursor: grabbing; }
#svt-pegman-panel .svt-pegman-head button {
  border: 0;
  background: transparent;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  color: var(--svt-muted);
}
#svt-pegman-panel .svt-pegman-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  padding: 12px;
  max-height: min(420px, calc(100vh - 160px));
  overflow: auto;
}
#svt-pegman-panel .svt-pegman-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  border: 1px solid #dadce0;
  border-radius: 10px;
  background: #f8f9fa;
  padding: 8px 4px;
  cursor: pointer;
  color: var(--svt-ink);
}
#svt-pegman-panel .svt-pegman-card:hover,
#svt-pegman-panel .svt-pegman-card.is-active {
  border-color: var(--svt-cyan);
  background: #e8f0fe;
}
#svt-pegman-panel .svt-pegman-preview {
  width: 29px;
  height: 30px;
  background-size: 28px 120px;
  background-position: 0 -31px;
}
#svt-pegman-panel .svt-pegman-name {
  font-size: 11px;
  color: var(--svt-muted);
}
#svt-cov-bar .svt-cov-sep {
  width: 1px;
  height: 16px;
  background: #dadce0;
  margin: 0 2px;
}
#svt-cov-panel,
#svt-settings .svt-set-covstyle {
  --svt-cyan: #1a73e8;
  --svt-ink: #202124;
  --svt-muted: #5f6368;
}
#svt-cov-panel {
  position: fixed;
  z-index: 10080;
  left: 50%;
  top: 28%;
  transform: translateX(-50%);
  width: min(460px, calc(100vw - 24px));
  font-family: "Google Sans", "Product Sans", Roboto, Arial, sans-serif;
  color: var(--svt-ink);
  color-scheme: light;
}
#svt-cov-panel .svt-cov-sheet {
  width: 100%;
  max-height: min(560px, calc(100vh - 96px));
  display: flex;
  flex-direction: column;
  background: #fff;
  color: var(--svt-ink);
  border: 1px solid #dadce0;
  border-radius: 16px;
  box-shadow: 0 16px 40px rgba(60, 64, 67, 0.28);
  overflow: hidden;
}
#svt-cov-panel .svt-cov-head,
#svt-cov-panel .svt-cov-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  flex: 0 0 auto;
}
#svt-cov-panel .svt-cov-head {
  justify-content: space-between;
  border-bottom: 1px solid #dadce0;
  cursor: grab;
  touch-action: none;
}
#svt-cov-panel.is-dragging .svt-cov-head { cursor: grabbing; }
#svt-cov-panel .svt-cov-head strong { font-size: 13px; }
#svt-cov-panel .svt-cov-head button {
  border: 0;
  background: transparent;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  color: var(--svt-muted);
  padding: 0 4px;
}
#svt-cov-panel .svt-cov-body,
#svt-settings .svt-set-covstyle {
  overflow: auto;
  padding: 8px 0 4px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
#svt-cov-panel .svt-cov-body { padding: 10px 12px 6px; }
#svt-cov-panel .svt-cov-preset-row,
#svt-cov-panel .svt-cov-checks,
#svt-settings .svt-set-covstyle .svt-cov-preset-row,
#svt-settings .svt-set-covstyle .svt-cov-checks {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: var(--svt-muted);
}
#svt-cov-panel select,
#svt-cov-panel input[type="number"],
#svt-settings .svt-set-covstyle select,
#svt-settings .svt-set-covstyle input[type="number"] {
  box-sizing: border-box;
  border: 1px solid #dadce0;
  border-radius: 6px;
  background: #fff;
  color: var(--svt-ink);
  font-size: 12px;
  padding: 3px 6px;
}
#svt-cov-panel select,
#svt-settings .svt-set-covstyle select { width: 68%; height: 26px; }
#svt-cov-panel .svt-cov-preview,
#svt-settings .svt-set-covstyle .svt-cov-preview {
  background: #f8f9fa;
  border: 1px solid #dadce0;
  border-radius: 8px;
  padding: 2px 6px 0;
}
#svt-cov-panel .svt-cov-cols,
#svt-settings .svt-set-covstyle .svt-cov-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
#svt-cov-panel section,
#svt-settings .svt-set-covstyle section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  align-items: end;
}
#svt-cov-panel .svt-cov-title,
#svt-settings .svt-set-covstyle .svt-cov-title {
  grid-column: 1 / -1;
  font-size: 11px;
  font-weight: 600;
  color: var(--svt-ink);
}
#svt-cov-panel section label,
#svt-settings .svt-set-covstyle section label {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 10.5px;
  color: var(--svt-muted);
}
#svt-cov-panel input[type="color"],
#svt-settings .svt-set-covstyle input[type="color"] {
  width: 100%;
  height: 24px;
  padding: 0;
  border: 1px solid #dadce0;
  border-radius: 5px;
  background: #fff;
  cursor: pointer;
}
#svt-cov-panel input[type="number"],
#svt-settings .svt-set-covstyle input[type="number"] { width: 100%; height: 24px; }
#svt-cov-panel .svt-cov-check,
#svt-settings .svt-set-covstyle .svt-cov-check {
  flex-direction: row !important;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: var(--svt-muted);
  cursor: pointer;
}
#svt-cov-panel .svt-cov-checks,
#svt-settings .svt-set-covstyle .svt-cov-checks { justify-content: flex-start; gap: 14px; }
#svt-cov-panel .svt-cov-foot {
  justify-content: flex-end;
  border-top: 1px solid #dadce0;
}
#svt-cov-panel .svt-cov-foot button,
#svt-cov-toast button {
  border: 0;
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
#svt-cov-panel .svt-cov-foot button[data-act="save"],
#svt-cov-toast button[data-act="reload"] {
  background: #1a73e8;
  color: #fff;
}
#svt-cov-panel .svt-cov-foot button[data-act="reset"],
#svt-cov-toast button[data-act="dismiss"] {
  background: #f1f3f4;
  color: #3c4043;
}
#svt-settings {
  --svt-cyan: #7af4ff;
  --svt-teal: #12b5cb;
  --svt-coverage: #129eaf;
  --svt-halo: #a1e4f2;
  --svt-blue: #1a73e8;
  --svt-gold: #fbbc04;
  --svt-ink: #e7f7fb;
  --svt-muted: #8eacb8;
  --svt-snail-size: 28px;
  --svt-track-space: calc(var(--svt-snail-size) + 4px);
  color-scheme: dark;
  position: fixed;
  inset: 0;
  z-index: 100050;
  display: grid;
  place-items: center;
  padding: var(--svt-track-space);
  font-family: "Google Sans", "Product Sans", Roboto, Arial, sans-serif;
  color: var(--svt-ink);
  opacity: 0;
  pointer-events: none;
}
#svt-settings.is-open {
  opacity: 1;
  pointer-events: auto;
  animation: svt-set-fade 0.38s ease both;
}
#svt-settings.is-leaving {
  pointer-events: none;
  animation: svt-set-fade-out 0.42s ease both;
}
#svt-settings *,
#svt-settings *::before,
#svt-settings *::after { box-sizing: border-box; }
#svt-settings .svt-set-backdrop {
  position: absolute;
  inset: 0;
  background:
radial-gradient(ellipse at 50% 42%, rgba(18, 181, 203, 0.16), transparent 42%),
radial-gradient(circle at 18% 80%, rgba(251, 188, 4, 0.08), transparent 28%),
rgba(3, 8, 14, 0.72);
}
#svt-settings .svt-set-shell {
  position: relative;
  container-type: inline-size;
  width: min(920px, calc(100vw - 2 * var(--svt-track-space)));
  max-height: min(760px, calc(100vh - 2 * var(--svt-track-space)));
  border-radius: 22px;
  box-shadow:
0 0 0 1px rgba(18, 158, 175, 0.18),
0 24px 80px rgba(0, 0, 0, 0.55),
0 0 48px rgba(18, 181, 203, 0.18),
inset 0 1px 0 rgba(255, 255, 255, 0.08);
  transform-origin: 50% 60%;
  outline: none;
}
#svt-settings.is-pegman-live .svt-set-head { overflow: visible; }
#svt-settings .svt-set-deco {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
  z-index: 1;
}
#svt-settings .svt-set-surface {
  position: relative;
  display: flex;
  flex-direction: column;
  max-height: inherit;
  overflow: hidden;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(14, 36, 48, 0.92), rgba(6, 16, 24, 0.94)), #07141c;
  border: 1px solid rgba(122, 244, 255, 0.28);
}
#svt-settings .svt-set-snail {
  position: absolute;
  top: 0;
  left: 0;
  width: var(--svt-snail-size);
  height: var(--svt-snail-size);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  touch-action: manipulation;
  user-select: none;
  offset-anchor: center;
  offset-rotate: reverse;
}
#svt-settings .svt-set-snail::before { content: ""; position: absolute; inset: -4px; }
#svt-settings .svt-set-snail img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  transition: filter 140ms ease, transform 100ms ease;
}
#svt-settings .svt-set-snail:hover img { filter: drop-shadow(0 0 4px var(--svt-cyan)); }
#svt-settings .svt-set-snail:focus-visible { outline: 2px solid var(--svt-cyan); outline-offset: 1px; }
#svt-settings .svt-set-snail:active img { transform: scale(0.9); }
#svt-settings .svt-set-snail.is-paused img { filter: saturate(0.45); }
#svt-settings.is-open:where(:not(.has-dragged)) .svt-set-shell {
  animation: svt-set-rise 0.62s cubic-bezier(0.16, 1, 0.3, 1) both;
}
#svt-settings.is-leaving .svt-set-shell {
  animation: svt-set-fall 0.42s cubic-bezier(0.4, 0, 1, 1) both;
}
#svt-settings.is-saved .svt-set-shell {
  animation: svt-set-commit 0.7s ease both;
}
#svt-settings .svt-set-frame i {
  position: absolute;
  width: 22px;
  height: 22px;
  z-index: 4;
  pointer-events: none;
  border: 1.5px solid rgba(122, 244, 255, 0.72);
  filter: drop-shadow(0 0 6px rgba(18, 181, 203, 0.7));
}
#svt-settings .svt-set-frame i:nth-child(1) { top: 10px; left: 10px; border-right: 0; border-bottom: 0; }
#svt-settings .svt-set-frame i:nth-child(2) { top: 10px; right: 10px; border-left: 0; border-bottom: 0; }
#svt-settings .svt-set-frame i:nth-child(3) { bottom: 10px; left: 10px; border-right: 0; border-top: 0; }
#svt-settings .svt-set-frame i:nth-child(4) { bottom: 10px; right: 10px; border-left: 0; border-top: 0; }
#svt-settings .svt-set-grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.28;
  background-image:
linear-gradient(rgba(122, 244, 255, 0.09) 1px, transparent 1px),
linear-gradient(90deg, rgba(122, 244, 255, 0.09) 1px, transparent 1px);
  background-size: 28px 28px;
  mask-image: radial-gradient(ellipse at 50% 30%, #000 20%, transparent 78%);
  animation: svt-set-grid 18s linear infinite;
}
#svt-settings .svt-set-scan {
  position: absolute;
  left: 0;
  right: 0;
  height: 28%;
  pointer-events: none;
  background: linear-gradient(180deg, transparent, rgba(122, 244, 255, 0.08), transparent);
  animation: svt-set-scan 4.8s ease-in-out infinite;
}
#svt-settings .svt-set-beam {
  position: absolute;
  top: 0;
  left: -30%;
  width: 36%;
  height: 100%;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent);
  transform: skewX(-18deg);
  animation: svt-set-beam 7.5s ease-in-out infinite;
}
#svt-settings .svt-set-orbit {
  position: absolute;
  top: -46px;
  right: -36px;
  width: 168px;
  height: 168px;
  pointer-events: none;
  clip-path: inset(46px 36px 0 0);
}
#svt-settings .svt-set-orbit i {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1px solid rgba(161, 228, 242, 0.28);
}
#svt-settings .svt-set-orbit i:nth-child(1) { animation: svt-set-spin 14s linear infinite; border-top-color: var(--svt-cyan); }
#svt-settings .svt-set-orbit i:nth-child(2) { inset: 18px; animation: svt-set-spin 9s linear infinite reverse; border-right-color: var(--svt-gold); }
#svt-settings .svt-set-orbit i:nth-child(3) { inset: 36px; animation: svt-set-spin 6s linear infinite; border-bottom-color: var(--svt-teal); }
#svt-settings .svt-set-pegman-slot {
  position: relative;
  width: 52px;
  height: 52px;
  flex: 0 0 52px;
  z-index: 4;
  overflow: visible;
  pointer-events: none;
}
#svt-settings .svt-set-pegman {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 52px;
  height: 52px;
  margin: 0;
  z-index: 1;
  pointer-events: none;
  opacity: 0.96;
  background-repeat: no-repeat;
  background-position: 0 0;
  transform: translate(-50%, -50%);
  transform-origin: center center;
  filter: drop-shadow(0 0 8px rgba(251, 188, 4, 0.35));
  will-change: transform;
  overflow: visible;
}
#svt-settings .svt-set-pegman.is-dropping { visibility: hidden; }
.svt-set-pegman-fly {
  position: fixed;
  z-index: 100070;
  pointer-events: none;
  opacity: 0.96;
  background-repeat: no-repeat;
  filter: drop-shadow(0 0 8px rgba(251, 188, 4, 0.35));
}
#svt-settings .svt-set-pegman::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -6px;
  width: 28px;
  height: 8px;
  margin-left: -14px;
  border-radius: 50%;
  border: 1px solid rgba(251, 188, 4, 0.55);
  box-shadow: 0 0 10px rgba(251, 188, 4, 0.35);
}
#svt-settings .svt-set-pegman[data-action="dropping"]::after {
  opacity: 0.35;
}
#svt-settings .svt-set-pegman[data-action="rotating"]::after,
#svt-settings .svt-set-pegman[data-action="dangling"]::after {
  opacity: 0;
}
#svt-settings .svt-set-head,
#svt-settings .svt-set-body,
#svt-settings .svt-set-foot { position: relative; z-index: 3; }
#svt-settings .svt-set-head {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  gap: 14px;
  align-items: center;
  padding: 20px 22px 14px;
  border-bottom: 1px solid rgba(122, 244, 255, 0.12);
  cursor: grab;
  touch-action: none;
  user-select: none;
}
#svt-settings.is-dragging .svt-set-head { cursor: grabbing; }
#svt-settings .svt-set-resize {
  position: absolute;
  z-index: 6;
  background: transparent;
}
#svt-settings .svt-set-resize[data-resize="e"] { top: 18px; right: -3px; width: 10px; bottom: 18px; cursor: ew-resize; }
#svt-settings .svt-set-resize[data-resize="s"] { left: 18px; right: 18px; bottom: -3px; height: 10px; cursor: ns-resize; }
#svt-settings .svt-set-resize[data-resize="se"] { right: -2px; bottom: -2px; width: 16px; height: 16px; cursor: nwse-resize; }
#svt-settings.has-resized .svt-set-surface { height: 100%; }
#svt-settings.has-resized .svt-set-main { height: auto; flex: 1; }
#svt-settings .svt-set-find {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 8px;
  padding: 0 8px;
  border: 1px solid rgba(122, 244, 255, 0.18);
  border-radius: 10px;
  background: #091923;
}
#svt-settings .svt-set-find svg { width: 14px; height: 14px; color: #8eacb8; }
#svt-settings .svt-set-find input { width: 100%; height: 30px; border: 0; background: transparent; color: #eafcff; font: inherit; font-size: 14px; text-align: center; outline: none; }
#svt-settings .svt-set-pane .is-miss { display: none; }
#svt-settings .svt-set-field-reset {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(122, 244, 255, 0.18);
  border-radius: 8px;
  background: #091923;
  color: #dffaff;
  cursor: pointer;
}
#svt-settings .svt-set-field-reset[hidden] { display: none; }
#svt-settings .svt-set-field-reset svg { width: 14px; height: 14px; }
#svt-settings .svt-set-pane label { grid-template-columns: minmax(0, 1fr) minmax(0, 42%) 28px; }
#svt-settings .svt-set-titles p {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--svt-halo);
}
#svt-settings .svt-set-titles h2 {
  margin: 2px 0 0;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 0.02em;
  background: linear-gradient(90deg, #fff, var(--svt-cyan) 55%, var(--svt-gold));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
#svt-settings .svt-set-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(18, 181, 203, 0.1);
  border: 1px solid rgba(122, 244, 255, 0.18);
  color: var(--svt-halo);
  font-size: 11px;
  letter-spacing: 0.04em;
}
#svt-settings .svt-set-status i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 8px #34d399;
  animation: svt-set-pulse 1.6s ease-in-out infinite;
}
#svt-settings.is-saved .svt-set-status i { background: var(--svt-gold); box-shadow: 0 0 10px var(--svt-gold); }
#svt-settings .svt-set-close {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(122, 244, 255, 0.22);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  color: var(--svt-ink);
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease;
}
#svt-settings .svt-set-close:hover {
  transform: rotate(90deg);
  border-color: var(--svt-cyan);
  background: rgba(18, 181, 203, 0.16);
}
#svt-settings svg { display: block; flex-shrink: 0; overflow: visible; }
#svt-settings button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}
#svt-settings button svg { margin: 0; }
#svt-settings .svt-set-close,
#svt-settings .svt-set-field-reset,
#svt-settings .svt-set-api-toggle,
#svt-settings .svt-hist-actions button {
  padding: 0;
  display: grid;
  place-items: center;
}
#svt-settings .svt-set-close svg,
#svt-settings .svt-set-nav svg { width: 18px; height: 18px; }
#svt-settings .svt-set-nav button { justify-content: flex-start; }
#svt-settings .svt-set-nav svg { flex: 0 0 18px; }
#svt-settings .svt-set-body {
  display: grid;
  grid-template-columns: 168px 1fr;
  min-height: 0;
  flex: 1;
}
#svt-settings .svt-set-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 12px 10px;
  border-right: 1px solid rgba(122, 244, 255, 0.1);
  background: linear-gradient(180deg, rgba(18, 181, 203, 0.06), transparent);
}
#svt-settings .svt-set-nav button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: var(--svt-muted);
  font: inherit;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  transition: color 0.2s ease, background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}
#svt-settings .svt-set-nav button:hover {
  color: var(--svt-ink);
  background: rgba(122, 244, 255, 0.06);
  transform: translateX(2px);
}
#svt-settings .svt-set-nav button.is-active {
  color: #041016;
  background: linear-gradient(90deg, var(--svt-cyan), var(--svt-halo));
  border-color: rgba(255, 255, 255, 0.35);
  box-shadow: 0 0 18px rgba(18, 181, 203, 0.35);
  animation: svt-set-nav 0.35s ease both;
}
#svt-settings .svt-set-main {
  position: relative;
  min-height: 0;
  padding: 18px 22px 8px;
  overflow: auto;
  overflow-anchor: none;
}
#svt-settings .svt-set-pane {
  display: none;
  flex-direction: column;
  gap: 12px;
}
#svt-settings .svt-set-pane.is-active {
  display: flex;
  animation: svt-set-pane 0.42s cubic-bezier(0.16, 1, 0.3, 1) both;
}
#svt-settings .svt-set-pane h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--svt-cyan);
}
#svt-settings .svt-set-pane h3 svg {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
}
#svt-settings .svt-set-pane h4 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0 0;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--svt-halo);
}
#svt-settings .svt-set-pane h4 svg {
  width: 15px;
  height: 15px;
  flex: 0 0 15px;
}
#svt-settings .svt-set-promo-card {
  padding: 12px;
  border: 1px solid rgba(122,244,255,.12);
  border-radius: 14px;
  background: rgba(255,255,255,.03);
}
#svt-settings .svt-set-promo-head {
  display: flex;
  align-items: center;
  gap: 9px;
}
#svt-settings .svt-set-promo-head img {
  width:24px;
  height:24px;
  border-radius:6px;
  object-fit:contain;
}
#svt-settings .svt-set-promo-head a {
  color:#7af4ff;
  font-size:13px;
  font-weight:600;
  text-decoration:none;
}
#svt-settings .svt-set-promo-head a:hover { text-decoration:underline; }
#svt-settings .svt-set-promo-card p {
  margin:7px 0 0;
  color:var(--svt-muted);
  font-size:12px;
  line-height:1.45;
}
#svt-settings .svt-set-about-card + h3 { margin-top: 18px; }
#svt-settings .svt-set-about-card {
  display:flex;
  flex-direction:column;
  align-items:center;
  padding:18px;
  border:1px solid rgba(122,244,255,.12);
  border-radius:14px;
  background:rgba(255,255,255,.03);
  text-align:center;
}
#svt-settings .svt-set-about-logo {
  width:48px;
  height:48px;
  display:grid;
  place-items:center;
  border-radius:10px;
  background:#fff;
  color:#041016;
}
#svt-settings .svt-set-about-logo svg { width:24px; height:24px; margin:auto; }
#svt-settings .svt-set-about-links a svg { width:16px; height:16px; flex:0 0 16px; fill:currentColor; }
#svt-settings .svt-set-about-links a { display:inline-flex; align-items:center; gap:6px; }
#svt-settings .svt-set-about-title { margin-top:10px; font-size:16px; font-weight:600; color:var(--svt-ink); }
#svt-settings .svt-set-about-version { margin-top:3px; color:var(--svt-cyan); font-size:11px; }
#svt-settings .svt-set-about-desc { margin-top:8px; color:var(--svt-muted); font-size:12px; }
#svt-settings .svt-set-about-divider { width:100%; height:1px; margin:14px 0; background:rgba(122,244,255,.12); }
#svt-settings .svt-set-about-info { width:100%; margin:0; }
#svt-settings .svt-set-about-info div { display:flex; justify-content:space-between; gap:12px; padding:3px 0; font-size:12px; }
#svt-settings .svt-set-about-info dt { color:var(--svt-muted); }
#svt-settings .svt-set-about-info dd { margin:0; color:var(--svt-ink); }
#svt-settings .svt-set-about-links { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; }
#svt-settings .svt-set-about-links a { padding:7px 10px; border:1px solid rgba(122,244,255,.18); border-radius:999px; color:#7af4ff; background:rgba(18,181,203,.08); font-size:12px; text-decoration:none; }
#svt-settings .svt-set-about-footer { margin-top:14px; color:var(--svt-muted); font-size:11px; }
#svt-settings .svt-set-pane label {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 46%) 28px;
  gap: 12px;
  align-items: center;
  min-height: 42px;
  padding: 8px 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(122, 244, 255, 0.08);
  color: var(--svt-ink);
  font-size: 13px;
  transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}
#svt-settings .svt-set-pane label:hover,
#svt-settings .svt-set-pane label:focus-within {
  border-color: rgba(122, 244, 255, 0.32);
  background: rgba(18, 181, 203, 0.08);
  box-shadow: inset 0 0 0 1px rgba(122, 244, 255, 0.08);
}
#svt-settings .svt-set-pane input,
#svt-settings .svt-set-pane select {
  width: 100%;
  height: 34px;
  margin: 0;
  padding: 0 10px;
  border: 1px solid rgba(122, 244, 255, 0.18);
  border-radius: 10px;
  background: rgba(4, 12, 18, 0.72);
  color: var(--svt-ink);
  font: inherit;
  font-size: 13px;
  text-align: center;
  outline: none;
}
#svt-settings .svt-set-pane select {
  appearance: none;
  background-image: linear-gradient(45deg, transparent 50%, var(--svt-cyan) 50%), linear-gradient(135deg, var(--svt-cyan) 50%, transparent 50%);
  background-position: calc(100% - 16px) 14px, calc(100% - 11px) 14px;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
  padding-right: 28px;
}
#svt-settings .svt-set-pane input:focus,
#svt-settings .svt-set-pane select:focus {
  border-color: var(--svt-cyan);
  box-shadow: 0 0 0 3px rgba(18, 181, 203, 0.18);
}
#svt-settings .svt-set-pane option {
  background: #0b1a22;
  color: #e7f7fb;
}
#svt-settings .svt-set-pane .svt-set-covstyle {
  margin-top: 4px;
  padding: 10px 12px 8px;
  border-radius: 14px;
  border: 1px solid rgba(122, 244, 255, 0.12);
  background: rgba(4, 12, 18, 0.35);
}
#svt-settings .svt-set-pane .svt-set-covstyle label,
#svt-settings .svt-set-pane .svt-set-covstyle .svt-cov-preset-row {
  display: flex;
  flex-direction: column;
  grid-template-columns: none;
  gap: 2px;
  min-height: 0;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
  font-size: 10.5px;
  color: var(--svt-muted);
}
#svt-settings .svt-set-pane .svt-set-covstyle .svt-cov-preset-row,
#svt-settings .svt-set-pane .svt-set-covstyle .svt-cov-check {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
}
#svt-settings .svt-set-pane .svt-set-covstyle input,
#svt-settings .svt-set-pane .svt-set-covstyle select {
  width: 100%;
  height: 24px;
  padding: 3px 6px;
  border-radius: 6px;
  font-size: 12px;
  background-image: none;
}
#svt-settings .svt-set-pane .svt-set-covstyle select {
  width: 68%;
  height: 26px;
}
#svt-settings .svt-set-pane .svt-set-covstyle input[type="color"] {
  padding: 0;
  height: 24px;
}
#svt-settings .svt-set-pane .svt-set-covstyle input[type="checkbox"] {
  width: auto;
  height: auto;
}
#svt-settings .svt-set-row { grid-template-columns: minmax(0, 1fr) auto auto !important; align-items: center; }
#svt-settings .svt-set-bind {
  display: flex;
  align-items: center;
  gap: 10px;
}
#svt-settings .svt-set-key {
  min-width: 132px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid rgba(122, 244, 255, 0.22);
  border-radius: 10px;
  background: rgba(4, 12, 18, 0.72);
  color: var(--svt-ink);
  font: inherit;
  font-size: 12px;
  text-align: center;
  cursor: pointer;
}
#svt-settings .svt-set-key.is-listening {
  border-color: var(--svt-gold);
  color: var(--svt-gold);
  box-shadow: 0 0 12px rgba(251, 188, 4, 0.28);
}
#svt-settings .svt-set-switch {
  position: relative;
  width: 46px;
  height: 26px;
}
#svt-settings .svt-set-switch input {
  position: absolute;
  inset: 0;
  opacity: 0;
  margin: 0;
  cursor: pointer;
  z-index: 1;
}
#svt-settings .svt-set-switch i {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(122, 244, 255, 0.2);
  transition: background 0.25s ease, box-shadow 0.25s ease;
}
#svt-settings .svt-set-switch i::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #d7e7ee;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), background 0.25s ease;
}
#svt-settings .svt-set-switch input:checked + i {
  background: linear-gradient(90deg, var(--svt-coverage), var(--svt-teal));
  box-shadow: 0 0 12px rgba(18, 181, 203, 0.45);
}
#svt-settings .svt-set-switch input:checked + i::after {
  transform: translateX(20px);
  background: #fff;
}
#svt-settings .svt-set-foot {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 10px;
  align-items: center;
  padding: 12px 18px 18px;
  border-top: 1px solid rgba(122, 244, 255, 0.12);
}
#svt-settings .svt-set-error {
  margin: 0;
  min-height: 18px;
  color: #ff8a80;
  font-size: 12px;
}
#svt-settings .svt-set-btn {
  position: relative;
  overflow: hidden;
  min-width: 132px;
  height: 38px;
  padding: 0 16px;
  border-radius: 12px;
  border: 1px solid rgba(122, 244, 255, 0.22);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}
#svt-settings .svt-set-btn:hover { transform: translateY(-1px); }
#svt-settings .svt-set-btn.ghost {
  background: rgba(255, 255, 255, 0.04);
  color: var(--svt-halo);
}
#svt-settings .svt-set-btn.ghost:hover { background: rgba(122, 244, 255, 0.1); }
#svt-settings .svt-set-btn.primary {
  border-color: transparent;
  background: linear-gradient(90deg, var(--svt-blue), var(--svt-teal) 58%, var(--svt-cyan));
  color: #041016;
  box-shadow: 0 0 18px rgba(26, 115, 232, 0.28);
}
#svt-settings .svt-set-btn.primary::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(110deg, transparent 20%, rgba(255, 255, 255, 0.38) 48%, transparent 72%);
  transform: translateX(-120%);
  animation: svt-set-sheen 2.8s ease-in-out infinite;
}
@keyframes svt-set-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes svt-set-fade-out { from { opacity: 1; } to { opacity: 0; } }
@keyframes svt-set-rise {
  from { opacity: 0; transform: translateY(28px) scale(0.94); }
  to { opacity: 1; transform: none; }
}
@keyframes svt-set-fall {
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: translateY(16px) scale(0.96); }
}
@keyframes svt-set-commit {
  0% { box-shadow: 0 0 0 1px rgba(18, 158, 175, 0.18), 0 24px 80px rgba(0, 0, 0, 0.55); }
  45% { box-shadow: 0 0 0 2px rgba(251, 188, 4, 0.7), 0 0 42px rgba(251, 188, 4, 0.28); }
  100% { box-shadow: 0 0 0 1px rgba(18, 158, 175, 0.18), 0 24px 80px rgba(0, 0, 0, 0.55); }
}
@keyframes svt-set-grid {
  from { background-position: 0 0, 0 0; }
  to { background-position: 28px 28px, 28px 28px; }
}
@keyframes svt-set-scan {
  0% { top: 0; }
  100% { top: 72%; }
}
@keyframes svt-set-beam {
  0%, 55% { transform: translateX(0) skewX(-18deg); opacity: 0; }
  70% { opacity: 1; }
  100% { transform: translateX(320%) skewX(-18deg); opacity: 0; }
}
@keyframes svt-set-spin { to { transform: rotate(360deg); } }
@keyframes svt-set-pulse {
  0%, 100% { opacity: 0.55; transform: scale(0.92); }
  50% { opacity: 1; transform: scale(1.08); }
}
@keyframes svt-set-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}
@keyframes svt-set-nav {
  from { transform: translateX(-6px); }
  to { transform: none; }
}
@keyframes svt-set-pane {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}
@keyframes svt-set-sheen {
  0%, 60% { transform: translateX(-120%); }
  100% { transform: translateX(120%); }
}
@container (max-width: 640px) {
  #svt-settings .svt-hist-row { grid-template-columns: minmax(0,1fr); }
  #svt-settings .svt-hist-actions { justify-content: flex-end; flex-wrap: wrap; }
  #svt-settings .svt-set-pane label { grid-template-columns: minmax(0, 1fr) minmax(0, 42%) 28px; }
  #svt-settings .svt-set-row { grid-template-columns: minmax(0, 1fr) auto auto !important; }
  #svt-settings .svt-hist-tabs { gap:12px; }
  #svt-settings .svt-hist-toolbar { gap:4px; }
}
@media (max-width: 720px) {
  #svt-settings { --svt-snail-size: 22px; }
  #svt-settings .svt-set-head { grid-template-columns: auto 1fr auto; }
  #svt-settings .svt-hist-row { grid-template-columns: minmax(0,1fr); min-height:78px; }
  #svt-settings .svt-hist-actions { justify-content: flex-end; flex-wrap: wrap; }
  #svt-settings .svt-hist-actions button { width:32px; height:32px; }
  #svt-settings .svt-hist-toolbar button { padding:8px 10px; }
  #svt-settings .svt-hist-tabs { overflow-x:auto; }
  #svt-settings .svt-set-custom-select { width: 100%; }
  #svt-settings .svt-hist-toolbar { gap: 4px; }
  #svt-settings .svt-set-btn { min-width: 0; }
  #svt-settings .svt-set-status { display: none; }
  #svt-settings .svt-set-body { grid-template-columns: 1fr; }
  #svt-settings .svt-set-nav {
flex-direction: row;
overflow: auto;
padding: 12px;
border-right: 0;
border-bottom: 1px solid rgba(122, 244, 255, 0.1);
  }
  #svt-settings .svt-set-main { min-height: 240px; }
  #svt-settings .svt-set-nav button { width: auto; white-space: nowrap; }
  #svt-settings .svt-set-pane label { grid-template-columns: minmax(0, 1fr) minmax(0, 46%) 28px; }
  #svt-settings .svt-set-row { grid-template-columns: minmax(0, 1fr) auto auto !important; }
  #svt-settings .svt-set-bind { justify-content: space-between; }
  #svt-settings .svt-set-foot { grid-template-columns: 1fr 1fr; }
  #svt-settings .svt-set-error { grid-column: 1 / -1; }
  #svt-settings .svt-set-pegman-slot { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  #svt-settings *,
  #svt-settings *::before,
  #svt-settings *::after {
animation-duration: 0.01ms !important;
animation-iteration-count: 1 !important;
transition-duration: 0.01ms !important;
  }
}
#svt-cov-toast {
  position: fixed;
  left: 50%;
  bottom: 78px;
  transform: translateX(-50%);
  z-index: 10080;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100vw - 24px);
  padding: 6px 8px 6px 12px;
  border-radius: 999px;
  background: #202124;
  color: #fff;
  font-family: "Google Sans", Roboto, Arial, sans-serif;
  font-size: 12px;
  box-shadow: 0 4px 16px rgba(0,0,0,.3);
}

/* Toolkit custom dialogs and settings controls */
.svt-toast { position: fixed; left: 50%; top: 12px; z-index: 100000; transform: translate(-50%, -12px); opacity: 0; padding: 8px 12px; border-radius: 8px; background: #202124; border: 1px solid var(--svt-cyan); color: #fff; box-shadow: 0 4px 16px rgba(60,64,67,.28); transition: .22s ease; font: 13px "Google Sans",Roboto,Arial,sans-serif; white-space: nowrap; }
.svt-toast.is-visible { opacity: 1; transform: translate(-50%, 0); }
.svt-dialog { position: fixed; inset: 0 0 auto 0; z-index: 100001; display:flex; justify-content:center; pointer-events:none; background:transparent; font: 13px "Google Sans",Roboto,Arial,sans-serif; animation:svt-dialog-rise .22s cubic-bezier(.16,1,.3,1) both; }
.svt-dialog.is-leaving { animation:svt-dialog-fade-up .22s ease both; }
.svt-dialog-backdrop { display:none; }
.svt-dialog-shell { position: relative; width:auto; max-width:min(560px,calc(100vw - 24px)); margin-top:12px; display:flex; align-items:center; gap:10px; overflow:hidden; padding:8px 10px; border-radius:8px; border:1px solid #dadce0; background:#fff; color:#202124; box-shadow:0 4px 16px rgba(60,64,67,.28); pointer-events:auto; }
.svt-dialog-stack { display:flex; align-items:center; gap:10px; min-width:0; }
.svt-dialog-block .svt-dialog-shell { align-items:stretch; padding:12px 14px; }
.svt-dialog-block .svt-dialog-stack { flex-direction:column; align-items:stretch; gap:10px; width:100%; }
.svt-dialog-title { margin:0; font-size:14px; font-weight:600; white-space:nowrap; }
.svt-dialog-block .svt-dialog-title { white-space:normal; }
.svt-dialog-content { color:#5f6368; line-height:1.2; white-space:nowrap; }
.svt-dialog-block .svt-dialog-content { white-space:normal; line-height:1.45; font-size:13px; }
.svt-dialog-content a { color:#1a73e8; text-decoration:none; }
.svt-dialog-content a:hover { text-decoration:underline; }
.svt-dialog-content:empty { display:none; }
.svt-dialog-actions { display:flex; justify-content:flex-end; }
.svt-dialog-confirm { border:1px solid #dadce0; border-radius:6px; background:#f8f9fa; color:#202124; font:inherit; font-size:13px; font-weight:500; padding:6px 14px; cursor:pointer; }
.svt-dialog-confirm:hover { background:#f1f3f4; }
.svt-hist-upload-addrs { display:flex; flex-direction:column; gap:4px; max-height:120px; overflow:auto; color:#8eacb8; font-size:12px; padding:6px 0; }
.svt-hist-upload-addrs span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.svt-dialog-select { width:auto; padding:5px 7px; border-radius:6px; background:#fff; color:#202124; border:1px solid #dadce0; }
.svt-dialog-loading .svt-dialog-shell { width:auto; display:flex; place-items:center; gap:8px; }
.svt-dialog-spinner { width:28px;height:28px;border-radius:50%;border:3px solid rgba(122,244,255,.2);border-top-color:#7af4ff;animation:svt-set-spin 1s linear infinite; }
@keyframes svt-dialog-rise { from { opacity:0; transform:translateY(-18px); } to { opacity:1; transform:translateY(0); } }
@keyframes svt-dialog-fade-up { from { opacity:1; transform:translateY(0); } to { opacity:0; transform:translateY(-18px); } }
#svt-download-panel { position:fixed; inset:0; z-index:100050; display:grid; place-items:center; padding:24px; font-family:"Google Sans","Product Sans",Roboto,Arial,sans-serif; color:#e7f7fb; }
#svt-download-panel .svt-download-backdrop { position:absolute; inset:0; background:rgba(3,8,14,.72); }
#svt-download-panel .svt-download-shell { position:relative; width:min(460px,calc(100vw - 32px)); overflow:hidden; border-radius:22px; border:1px solid rgba(122,244,255,.28); background:linear-gradient(180deg,rgba(14,36,48,.96),rgba(6,16,24,.98)); box-shadow:0 24px 80px rgba(0,0,0,.55),0 0 48px rgba(18,181,203,.18); animation:svt-set-rise .62s cubic-bezier(.16,1,.3,1) both; }
#svt-download-panel .svt-download-head { position:relative; z-index:2; padding:18px 22px 14px; border-bottom:1px solid rgba(122,244,255,.12); }
#svt-download-panel .svt-download-head p { margin:0; color:#7af4ff; font-size:11px; letter-spacing:.18em; text-transform:uppercase; }
#svt-download-panel .svt-download-head h2 { margin:3px 0 0; font-size:22px; }
#svt-download-panel .svt-download-body { display:flex; flex-direction:column; gap:10px; padding:18px 22px; }
#svt-download-panel .svt-download-body label { color:#8eacb8; font-size:12px; }
#svt-download-panel select { height:34px; border:1px solid rgba(122,244,255,.18); border-radius:10px; background:#04120e; color:#e7f7fb; padding:0 10px; font:inherit; }
#svt-download-panel .svt-download-foot { display:flex; justify-content:flex-end; gap:8px; padding:12px 22px 18px; border-top:1px solid rgba(122,244,255,.12); }
#svt-download-panel .svt-download-btn { border:1px solid rgba(122,244,255,.22); border-radius:999px; padding:8px 14px; font:inherit; font-size:12px; font-weight:600; cursor:pointer; }
#svt-download-panel .svt-download-btn.ghost { background:rgba(122,244,255,.08); color:#e7f7fb; }
#svt-download-panel .svt-download-btn.primary { background:#12b5cb; color:#041016; border-color:transparent; }
#svt-download-panel .svt-download-frame i { position:absolute; width:22px; height:22px; z-index:3; pointer-events:none; border:1.5px solid rgba(122,244,255,.72); }
#svt-download-panel .svt-download-frame i:nth-child(1) { top:10px; left:10px; border-right:0; border-bottom:0; }
#svt-download-panel .svt-download-frame i:nth-child(2) { top:10px; right:10px; border-left:0; border-bottom:0; }
#svt-download-panel .svt-download-frame i:nth-child(3) { bottom:10px; left:10px; border-right:0; border-top:0; }
#svt-download-panel .svt-download-frame i:nth-child(4) { right:10px; bottom:10px; border-left:0; border-top:0; }
#svt-settings .svt-set-main { height:480px; min-height:0; max-height:none; overflow-y:auto; scrollbar-width:thin; scrollbar-color:rgba(122,244,255,.55) rgba(6,16,24,.55); }
#svt-settings.has-resized .svt-set-body { min-height: 0; flex: 1; }
#svt-settings .svt-set-body { min-height: 420px; }
#svt-settings .svt-set-main::-webkit-scrollbar { width:8px; }
#svt-settings .svt-set-main::-webkit-scrollbar-track { background:rgba(6,16,24,.55); border-radius:8px; }
#svt-settings .svt-set-main::-webkit-scrollbar-thumb { background:rgba(122,244,255,.55); border-radius:8px; }
#svt-settings .svt-set-pane { min-height:390px; }
#svt-settings .svt-set-api-field { display:flex; align-items:center; gap:6px; min-width:0; }
#svt-settings .svt-set-api-field input { min-width:0; width:auto !important; flex:1; text-align:center; }
#svt-settings .svt-set-api-toggle { width:32px; height:32px; flex:0 0 32px; display:grid; place-items:center; border:1px solid rgba(122,244,255,.22); border-radius:8px; background:#091923; color:#dffaff; cursor:pointer; }
#svt-settings .svt-set-api-toggle svg { width:18px; height:18px; }
#svt-settings .svt-set-custom-select { position:relative; width:100%; max-width:100%; min-width:0; display:block; }
#svt-settings .svt-set-core-note { margin:0 0 4px; color:var(--svt-muted); font-size:12px; line-height:1.45; }
#svt-settings .svt-set-custom-select > select { display:none !important; }
#svt-settings .svt-set-select-trigger { width:100%; max-width:100%; min-width:0; height:32px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-align:center; border-radius:8px; border:1px solid rgba(122,244,255,.18); background:#091923; color:#eafcff; padding:0 10px; cursor:pointer; }
#svt-settings .svt-set-options { display:none; position:fixed; z-index:100060; max-height:180px; overflow:auto; padding:4px; border-radius:8px; border:1px solid rgba(122,244,255,.25); background:#07141c; box-shadow:0 12px 28px rgba(0,0,0,.45); }
#svt-settings .svt-set-options.is-open { display:block; }
#svt-settings .svt-set-options[hidden] { display:none !important; }
#svt-settings .svt-set-options button { display:block; width:100%; border:0; background:transparent; color:#dffaff; text-align:left; padding:7px 8px; border-radius:6px; cursor:pointer; }
#svt-settings .svt-set-options button:hover,#svt-settings .svt-set-options button.is-selected { background:rgba(18,181,203,.22); }
#svt-settings details.svt-set-covstyle { border:1px solid rgba(122,244,255,.16); border-radius:10px; padding:8px 10px; }
#svt-settings details.svt-set-covstyle > summary { cursor:pointer; color:#dffaff; font-weight:600; }
#svt-settings details.svt-set-covstyle:not([open]) > :not(summary) { display:none; }
#svt-settings .svt-set-pane[data-pane="history"] { min-height:0; }
#svt-settings .svt-hist-tabs { display:flex; gap:18px; border-bottom:1px solid rgba(122,244,255,.14); }
#svt-settings .svt-hist-toolbar button { border:1px solid rgba(122,244,255,.22); border-radius:999px; background:rgba(122,244,255,.08); color:#e7f7fb; padding:6px 12px; font:inherit; font-size:12px; cursor:pointer; }
#svt-settings .svt-hist-tabs button { border:0; border-radius:0; background:transparent; color:#8eacb8; padding:8px 2px 10px; font:inherit; font-size:13px; cursor:pointer; }
#svt-settings .svt-hist-tabs button.is-active { background:transparent; color:var(--svt-cyan); box-shadow:inset 0 -2px 0 var(--svt-cyan); }
#svt-settings .svt-set-pane .svt-hist-search,
#svt-settings .svt-set-pane .svt-hist-check,
#svt-settings .svt-set-pane .svt-hist-group header label { display:flex; grid-template-columns:none; min-height:0; padding:0; background:transparent; border:0; box-shadow:none; }
#svt-settings .svt-hist-search { display:flex; align-items:center; gap:8px; border:1px solid rgba(122,244,255,.18); border-radius:10px; background:#091923; padding:0 10px; }
#svt-settings .svt-hist-search svg { width:16px; height:16px; flex:0 0 16px; align-self:center; color:#8eacb8; }
#svt-settings .svt-hist-search input { flex:1; width:auto; height:34px; border:0; background:transparent; color:#eafcff; font:inherit; outline:none; text-align:center; }
#svt-settings .svt-hist-check input,
#svt-settings .svt-hist-group header input { width:14px; height:14px; }
#svt-settings .svt-hist-selection { padding:0 0 4px; min-height:18px; }
#svt-settings .svt-hist-count { display:block; color:#8eacb8; font-size:12px; line-height:1.3; }
#svt-settings .svt-hist-toolbar {
  display:flex; flex-wrap:nowrap; gap:6px; align-items:center; padding:2px 0 6px; background:transparent;
  overflow-x:auto; overscroll-behavior-x:contain; scrollbar-width:thin;
}
#svt-settings .svt-hist-toolbar button,
#svt-settings .svt-hist-toolbar select { flex:0 0 auto; white-space:nowrap; }
#svt-settings .svt-hist-row:hover { border-color:rgba(122,244,255,.32); }
#svt-settings .svt-hist-row:focus-within { outline:1px solid rgba(122,244,255,.4); }
#svt-settings .svt-hist-toolbar select { width:auto; min-width:132px; height:30px; border:1px solid rgba(122,244,255,.18); border-radius:8px; background:#091923; color:#eafcff; padding:0 8px; }
#svt-settings .svt-hist-list { display:flex; flex-direction:column; gap:12px; overflow-anchor:none; }
#svt-settings .svt-hist-sentinel { height:1px; width:100%; pointer-events:none; }
#svt-settings .svt-hist-group {
  border:1px solid transparent;
  border-radius:14px;
  padding:8px 8px 4px;
  transition:border-color .2s ease, background .2s ease, box-shadow .2s ease;
}
#svt-settings .svt-hist-group.is-partial {
  border-color:rgba(122,244,255,.22);
  background:rgba(18,181,203,.05);
}
#svt-settings .svt-hist-group.is-selected {
  border-color:rgba(122,244,255,.42);
  background:rgba(18,181,203,.1);
  box-shadow:inset 0 0 0 1px rgba(122,244,255,.22);
}
#svt-settings .svt-hist-group header { display:flex; justify-content:space-between; align-items:center; color:#8eacb8; font-size:12px; margin-bottom:6px; }
#svt-settings .svt-hist-group header button {
  border:0;
  background:transparent;
  color:inherit;
  font:inherit;
  font-size:inherit;
  cursor:pointer;
  padding:2px 6px;
  border-radius:6px;
}
#svt-settings .svt-hist-group.is-selected header,
#svt-settings .svt-hist-group.is-selected header button { color:var(--svt-cyan); font-weight:600; }
#svt-settings .svt-hist-group.is-partial header button { color:#c8e8ef; }
#svt-settings .svt-hist-row { position:relative; display:grid; grid-template-columns:minmax(0,1fr) auto; gap:10px; align-items:center; min-height:64px; padding:10px 12px; overflow:hidden; border:1px solid rgba(122,244,255,.12); border-radius:12px; background-color:#07141c; cursor:pointer; content-visibility:auto; contain-intrinsic-size:auto 64px; }
#svt-settings .svt-hist-thumb { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; pointer-events:none; }
#svt-settings .svt-hist-row::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg, rgba(7,20,28,.92) 0%, rgba(7,20,28,.62) 58%, rgba(7,20,28,.28) 100%); pointer-events:none; }
#svt-settings .svt-hist-row.is-selected { border-color:rgba(122,244,255,.55); box-shadow:inset 0 0 0 1px rgba(122,244,255,.35); }
#svt-settings .svt-hist-meta, #svt-settings .svt-hist-actions { position:relative; z-index:1; }
#svt-settings .svt-hist-meta { min-width:0; }
#svt-settings .svt-hist-meta strong { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:13px; }
#svt-settings .svt-hist-meta span { color:#8eacb8; font-size:11px; }
#svt-settings .svt-hist-actions { display:flex; gap:4px; }
#svt-settings .svt-hist-actions button { width:28px; height:28px; padding:0; display:grid; place-items:center; border:1px solid rgba(122,244,255,.18); border-radius:8px; background:#091923; color:#dffaff; cursor:pointer; }
#svt-settings .svt-hist-actions svg { width:15px; height:15px; }
#svt-settings .svt-set-find svg { flex:0 0 14px; }
#svt-settings .svt-set-api-toggle svg,
#svt-settings .svt-set-field-reset svg { margin: 0; }
#svt-settings .svt-hist-star { color:#8eacb8; }
#svt-settings .svt-hist-star.is-on { color:#fbbc04; }
#svt-settings .svt-hist-empty { color:#8eacb8; }
@container (max-width: 640px) {
  #svt-settings .svt-hist-row { grid-template-columns: minmax(0,1fr); }
  #svt-settings .svt-hist-actions { justify-content: flex-end; flex-wrap: wrap; }
  #svt-settings .svt-hist-tabs { gap:12px; overflow-x:auto; }
  #svt-settings .svt-hist-toolbar { gap:4px; }
}
@media (max-width: 720px) {
  #svt-settings .svt-hist-row { grid-template-columns: minmax(0,1fr); min-height:78px; }
  #svt-settings .svt-hist-actions { justify-content: flex-end; flex-wrap: wrap; }
  #svt-settings .svt-hist-actions button { width:32px; height:32px; }
}
#svt-settings.is-busy .svt-set-status { border-color:rgba(251,188,4,.45); }
#svt-hist-progress { position:fixed; top:12px; left:50%; transform:translateX(-50%); z-index:100080; display:grid; grid-template-columns:auto 88px auto; gap:8px; align-items:center; min-width:0; padding:6px 8px; border-radius:999px; border:1px solid rgba(122,244,255,.28); background:rgba(7,20,28,.94); color:#e7f7fb; box-shadow:0 8px 20px rgba(0,0,0,.35); font:11px "Google Sans",Roboto,Arial,sans-serif; }
#svt-hist-progress span { color:#8eacb8; font-size:11px; white-space:nowrap; }
#svt-hist-progress .svt-hist-progress-bar { height:4px; border-radius:99px; background:rgba(122,244,255,.12); overflow:hidden; }
#svt-hist-progress i { display:block; height:100%; width:0; background:linear-gradient(90deg,#12b5cb,#7af4ff); }
#svt-hist-progress button { border:0; background:transparent; color:#e7f7fb; font-size:14px; line-height:1; cursor:pointer; }
#svt-hist-upload { position:fixed; inset:0; z-index:100070; display:grid; place-items:center; }
#svt-hist-upload .svt-hist-upload-backdrop { position:absolute; inset:0; background:rgba(3,8,14,.55); }
#svt-hist-upload .svt-hist-upload-shell { position:relative; width:min(420px,calc(100vw - 32px)); display:flex; flex-direction:column; gap:12px; padding:18px; border-radius:18px; border:1px solid rgba(122,244,255,.28); background:#07141c; color:#e7f7fb; }
#svt-hist-upload header, #svt-hist-upload footer { display:flex; justify-content:space-between; align-items:center; gap:8px; }
#svt-hist-upload select { height:34px; border:1px solid rgba(122,244,255,.18); border-radius:8px; background:#091923; color:#eafcff; }
#svt-hist-upload .svt-hist-tags { display:flex; flex-wrap:wrap; gap:6px; }
#svt-hist-upload .svt-hist-tags button { border:1px solid rgba(122,244,255,.22); border-radius:999px; background:transparent; color:#dffaff; padding:4px 10px; cursor:pointer; }
#svt-hist-upload .svt-hist-tags button.is-on { background:rgba(18,181,203,.28); }
#svt-hist-upload footer button { border:1px solid rgba(122,244,255,.22); border-radius:999px; padding:8px 14px; cursor:pointer; }
#svt-hist-upload footer .primary { background:#12b5cb; color:#041016; border-color:transparent; }
#svt-hist-upload footer .ghost { background:rgba(122,244,255,.08); color:#e7f7fb; }

/* Map Making App custom panel */
.svt-modal { background:rgba(32,33,36,.22) !important; }
.svt-modal .svt-mma-backdrop { position:absolute; inset:0; }
.svt-modal .svt-mma-shell { position:relative; z-index:1; width:min(620px,calc(100vw - 32px)); max-height:min(720px,calc(100vh - 32px)); display:flex; flex-direction:column; overflow:hidden; border-radius:18px; border:1px solid #dadce0; background:#fff; color:#202124; box-shadow:0 16px 40px rgba(60,64,67,.28); font:13px "Google Sans",Roboto,Arial,sans-serif; }
.svt-modal .svt-mma-head { display:flex; align-items:center; justify-content:space-between; padding:14px 16px; border-bottom:1px solid #dadce0; }
.svt-modal .svt-mma-head span { display:block; color:#1a73e8; font-size:11px; text-transform:uppercase; letter-spacing:.12em; }
.svt-modal .svt-mma-head strong { display:block; margin-top:2px; font-size:18px; }
.svt-modal .svt-mma-head button { width:34px;height:34px;border-radius:50%;border:1px solid #dadce0;background:#fff;color:#5f6368;font-size:20px;cursor:pointer; }
.svt-modal .svt-mma-body { padding:16px; scrollbar-width:thin; scrollbar-color:#bdc1c6 #fff; }
.svt-modal .svt-mma-body h3 { color:#202124; }
#svt-map-list .tag-input { border-radius:8px!important; border:1px solid #dadce0!important; background:#fff!important; color:#202124!important; padding:8px!important; }
#svt-map-list .maps { max-height:240px!important; border:1px solid #dadce0; border-radius:10px; background:#fff; }
#svt-map-list .map { color:#202124; border-bottom:1px solid #e8eaed; }
#svt-map-list .map:nth-child(2n) { background:#f8f9fa!important; }
#svt-map-list .map-link { color:#1a73e8; }
#svt-map-list .map-add { color:#fff!important; background:#1a73e8!important; border-radius:7px; padding:5px 8px!important; }
`);
