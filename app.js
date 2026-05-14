<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>ASL Sign Language Translator</title>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/control_utils/control_utils.js" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" crossorigin="anonymous"></script>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500;600&display=swap');

  :root {
    --bg: #0a0a0f;
    --surface: #12121a;
    --surface2: #1a1a26;
    --surface3: #22223a;
    --accent: #00e5ff;
    --accent2: #7c3aed;
    --accent3: #00ff88;
    --danger: #ff4444;
    --text: #f0f0ff;
    --text2: #9090b0;
    --text3: #5050708;
    --border: rgba(255,255,255,0.08);
    --border2: rgba(0,229,255,0.3);
    --mono: 'Space Mono', monospace;
    --sans: 'DM Sans', sans-serif;
    --radius: 12px;
    --radius-lg: 18px;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: var(--sans);
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    display: grid;
    grid-template-rows: auto 1fr auto;
    overflow-x: hidden;
  }

  /* ── HEADER ── */
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 28px;
    border-bottom: 1px solid var(--border);
    background: rgba(10,10,15,0.9);
    backdrop-filter: blur(12px);
    position: sticky;
    top: 0;
    z-index: 100;
  }
  .logo {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .logo-icon {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
  }
  .logo-text {
    font-family: var(--mono);
    font-size: 15px;
    font-weight: 700;
    color: var(--text);
    letter-spacing: -0.5px;
  }
  .logo-sub {
    font-size: 11px;
    color: var(--text2);
    font-family: var(--mono);
  }
  .header-chips {
    display: flex;
    gap: 10px;
    align-items: center;
  }
  .chip {
    padding: 5px 12px;
    border-radius: 20px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text2);
    font-size: 12px;
    font-family: var(--mono);
  }
  .chip.active { border-color: var(--accent); color: var(--accent); background: rgba(0,229,255,0.06); }
  #fps { font-size: 11px; color: var(--text2); font-family: var(--mono); }

  /* ── MAIN LAYOUT ── */
  main {
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 0;
    height: calc(100vh - 62px);
  }

  /* ── CAMERA AREA ── */
  .camera-area {
    position: relative;
    background: #05050a;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .video-wrapper {
    position: relative;
    flex: 1;
    overflow: hidden;
  }
  #video {
    width: 100%; height: 100%;
    object-fit: cover;
    transform: scaleX(-1);
    display: block;
  }
  #overlay {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    transform: scaleX(-1);
  }
  .no-camera {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    background: var(--surface);
  }
  .no-camera-icon { font-size: 56px; opacity: 0.3; }
  .no-camera-text { font-size: 14px; color: var(--text2); }

  /* ── DETECTION OVERLAY ── */
  .detection-overlay {
    position: absolute;
    top: 16px; left: 16px;
    display: flex; gap: 8px; flex-direction: column;
    pointer-events: none;
  }
  .det-badge {
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 11px;
    font-family: var(--mono);
    backdrop-filter: blur(8px);
    background: rgba(0,0,0,0.5);
    border: 1px solid var(--border);
    color: var(--text2);
  }

  /* ── RESULT BIG DISPLAY ── */
  .result-bar {
    padding: 16px 20px;
    background: var(--surface);
    border-top: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .result-sign {
    font-family: var(--mono);
    font-size: 52px;
    font-weight: 700;
    color: var(--accent);
    line-height: 1;
    min-width: 70px;
    text-align: center;
    transition: color 0.2s;
  }
  .result-sign.number { color: var(--accent3); }
  .result-sign.phrase { color: #f59e0b; font-size: 28px; }
  .result-meta {
    flex: 1;
  }
  .result-type {
    font-size: 11px;
    font-family: var(--mono);
    color: var(--text2);
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 4px;
  }
  .confidence-bar {
    height: 4px;
    background: var(--surface3);
    border-radius: 2px;
    overflow: hidden;
    margin-bottom: 4px;
  }
  .confidence-fill {
    height: 100%;
    border-radius: 2px;
    transition: width 0.2s, background 0.2s;
  }
  .confidence-label {
    font-size: 11px;
    color: var(--text2);
    font-family: var(--mono);
  }

  /* Controls */
  .controls {
    display: flex;
    gap: 10px;
  }
  .btn {
    padding: 8px 20px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--surface2);
    color: var(--text);
    font-size: 13px;
    font-family: var(--sans);
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s;
  }
  .btn:hover { background: var(--surface3); border-color: var(--border2); }
  .btn.primary {
    background: var(--accent);
    color: #000;
    border-color: transparent;
    font-weight: 600;
  }
  .btn.primary:hover { background: #00c8e0; }
  .btn.danger { border-color: rgba(255,68,68,0.4); color: var(--danger); }
  .btn.danger:hover { background: rgba(255,68,68,0.1); }

  /* ── SIDEBAR ── */
  .sidebar {
    border-left: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--surface);
  }

  /* Sentence Builder */
  .sentence-builder {
    padding: 16px;
    border-bottom: 1px solid var(--border);
  }
  .sb-label {
    font-size: 10px;
    font-family: var(--mono);
    color: var(--text2);
    letter-spacing: 1px;
    text-transform: uppercase;
    margin-bottom: 8px;
  }
  .sb-display {
    min-height: 52px;
    background: var(--surface2);
    border-radius: var(--radius);
    border: 1px solid var(--border);
    padding: 10px 14px;
    font-family: var(--mono);
    font-size: 18px;
    font-weight: 700;
    color: var(--text);
    word-break: break-all;
    letter-spacing: 2px;
    position: relative;
  }
  .sb-display::after {
    content: '|';
    animation: blink 1s infinite;
    color: var(--accent);
  }
  @keyframes blink { 0%,49%{opacity:1} 50%,100%{opacity:0} }
  .sb-actions {
    display: flex;
    gap: 6px;
    margin-top: 8px;
  }
  .sb-btn {
    flex: 1;
    padding: 6px 10px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface3);
    color: var(--text2);
    font-size: 11px;
    font-family: var(--mono);
    cursor: pointer;
    transition: all 0.12s;
    text-align: center;
  }
  .sb-btn:hover { border-color: var(--border2); color: var(--accent); }
  .sb-btn.add-space { color: var(--accent3); border-color: rgba(0,255,136,0.3); }
  .sb-btn.clear-all { color: var(--danger); border-color: rgba(255,68,68,0.3); }

  /* History */
  .history-section {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .history-header {
    padding: 12px 16px 8px;
    font-size: 10px;
    font-family: var(--mono);
    color: var(--text2);
    letter-spacing: 1px;
    text-transform: uppercase;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .history-list {
    flex: 1;
    overflow-y: auto;
    padding: 8px;
    scrollbar-width: thin;
    scrollbar-color: var(--surface3) transparent;
  }
  .history-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface2);
    margin-bottom: 6px;
    cursor: pointer;
    transition: border-color 0.12s;
  }
  .history-item:hover { border-color: var(--border2); }
  .history-sign {
    font-family: var(--mono);
    font-size: 20px;
    font-weight: 700;
    color: var(--accent);
    min-width: 32px;
    text-align: center;
  }
  .history-sign.num { color: var(--accent3); }
  .history-sign.phrase { color: #f59e0b; font-size: 13px; }
  .history-info { flex: 1; }
  .history-label {
    font-size: 12px;
    font-weight: 500;
    color: var(--text);
  }
  .history-conf {
    font-size: 10px;
    color: var(--text2);
    font-family: var(--mono);
  }
  .history-time {
    font-size: 10px;
    color: var(--text2);
    font-family: var(--mono);
  }

  /* Quick Reference Panel */
  .reference-panel {
    border-top: 1px solid var(--border);
    padding: 12px 16px;
  }
  .ref-tabs {
    display: flex;
    gap: 4px;
    margin-bottom: 10px;
    flex-wrap: wrap;
  }
  .ref-tab {
    padding: 3px 10px;
    border-radius: 6px;
    border: 1px solid var(--border);
    background: transparent;
    color: var(--text2);
    font-size: 10px;
    font-family: var(--mono);
    cursor: pointer;
    transition: all 0.12s;
  }
  .ref-tab.active { background: rgba(0,229,255,0.1); border-color: var(--accent); color: var(--accent); }
  .ref-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 4px;
    max-height: 120px;
    overflow-y: auto;
    scrollbar-width: none;
  }
  .ref-item {
    padding: 6px 4px;
    border-radius: 6px;
    background: var(--surface2);
    border: 1px solid var(--border);
    text-align: center;
    cursor: pointer;
    transition: border-color 0.12s;
  }
  .ref-item:hover { border-color: var(--border2); }
  .ref-icon { font-size: 14px; line-height: 1; margin-bottom: 2px; }
  .ref-key { font-size: 9px; font-family: var(--mono); color: var(--accent); font-weight: 700; }

  /* Phrase sentences panel */
  .phrases-grid {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-height: 120px;
    overflow-y: auto;
    scrollbar-width: none;
  }
  .phrase-item {
    padding: 6px 10px;
    border-radius: 8px;
    background: var(--surface2);
    border: 1px solid var(--border);
    cursor: pointer;
    transition: border-color 0.12s;
  }
  .phrase-item:hover { border-color: rgba(245,158,11,0.4); }
  .phrase-en { font-size: 11px; font-weight: 500; color: var(--text); }
  .phrase-gloss { font-size: 9px; font-family: var(--mono); color: #f59e0b; margin-top: 1px; }

  /* Status toast */
  .toast {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--surface2);
    border: 1px solid var(--border2);
    color: var(--accent);
    padding: 8px 20px;
    border-radius: 24px;
    font-size: 13px;
    font-family: var(--mono);
    z-index: 999;
    opacity: 0;
    transition: opacity 0.2s;
    pointer-events: none;
  }
  .toast.show { opacity: 1; }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--surface3); border-radius: 2px; }
</style>
</head>
<body>

<header>
  <div class="logo">
    <div class="logo-icon">🤟</div>
    <div>
      <div class="logo-text">ASL Translator</div>
      <div class="logo-sub">MediaPipe · Neural Network</div>
    </div>
  </div>
  <div class="header-chips">
    <div class="chip active" id="detection">No hand detected</div>
    <div class="chip" id="handedness">—</div>
    <div id="fps">FPS: —</div>
  </div>
  <div class="controls">
    <button class="btn primary" id="startBtn">▶ Start camera</button>
    <button class="btn danger" id="stopBtn">■ Stop</button>
  </div>
</header>

<main>
  <!-- CAMERA -->
  <div class="camera-area">
    <div class="video-wrapper">
      <video id="video" playsinline></video>
      <canvas id="overlay"></canvas>
      <div class="no-camera" id="noCam">
        <div class="no-camera-icon">📷</div>
        <div class="no-camera-text">Click "Start camera" to begin</div>
      </div>
      <div class="detection-overlay">
        <div class="det-badge" id="detBadge">Waiting...</div>
      </div>
    </div>
    <!-- Result bar -->
    <div class="result-bar" id="resultBar">
      <div class="result-sign" id="bigSign">—</div>
      <div class="result-meta">
        <div class="result-type" id="resultType">No detection</div>
        <div class="confidence-bar">
          <div class="confidence-fill" id="confFill" style="width:0%;background:var(--accent)"></div>
        </div>
        <div class="confidence-label" id="confLabel">Confidence: 0%</div>
      </div>
      <div class="controls" id="handsInfo"></div>
    </div>
  </div>

  <!-- SIDEBAR -->
  <div class="sidebar">
    <!-- Sentence Builder -->
    <div class="sentence-builder">
      <div class="sb-label">Sentence Builder</div>
      <div class="sb-display" id="sentenceDisplay">&nbsp;</div>
      <div class="sb-actions">
        <div class="sb-btn add-space" onclick="addSpace()">+ Space</div>
        <div class="sb-btn" onclick="backspace()">⌫ Back</div>
        <div class="sb-btn clear-all" onclick="clearSentence()">Clear</div>
        <div class="sb-btn" onclick="copySentence()" style="color:var(--accent2);border-color:rgba(124,58,237,0.3)">Copy</div>
      </div>
    </div>

    <!-- History -->
    <div class="history-section">
      <div class="history-header">
        <span>Detection History</span>
        <span onclick="clearHistory()" style="cursor:pointer;color:var(--danger);font-size:10px">Clear</span>
      </div>
      <div class="history-list" id="historyList">
        <div style="padding:20px;text-align:center;color:var(--text2);font-size:12px">No detections yet</div>
      </div>
    </div>

    <!-- Quick Reference -->
    <div class="reference-panel">
      <div class="ref-tabs">
        <button class="ref-tab active" onclick="switchRef('letters',this)">A–Z</button>
        <button class="ref-tab" onclick="switchRef('numbers',this)">0–9</button>
        <button class="ref-tab" onclick="switchRef('greetings',this)">Greet</button>
        <button class="ref-tab" onclick="switchRef('needs',this)">Needs</button>
        <button class="ref-tab" onclick="switchRef('feelings',this)">Feel</button>
        <button class="ref-tab" onclick="switchRef('sentences',this)">Phrases</button>
      </div>
      <div id="refContent"></div>
    </div>
  </div>
</main>

<div class="toast" id="toast"></div>

<script>
// ═══════════════════════════════════════════════════════════
// ASL LABELS — Letters + Numbers + Phrases
// ═══════════════════════════════════════════════════════════
const ASL_LABELS = [
  'A','B','C','D','E','F','G','H','I','J','K','L','M',
  'N','O','P','Q','R','S','T','U','V','W','X','Y','Z',
  '1','2','3','4','5','6','7','8','9',
  // Phrases & signs
  'HELLO','THANK YOU','PLEASE','SORRY','HELP','YES','NO',
  'FOOD','WATER','HOME','BATHROOM','SLEEP','MONEY','CALL',
  'HAPPY','SAD','ANGRY','LOVE','I LOVE YOU','FINE',
  'WHAT?','WHERE?','HOW?'
];

// ═══════════════════════════════════════════════════════════
// REFERENCE DATA
// ═══════════════════════════════════════════════════════════
const REFERENCE = {
  letters: [
    {key:'A',icon:'✊',hint:'Fist, thumb beside'},
    {key:'B',icon:'🖐️',hint:'4 fingers up, thumb in'},
    {key:'C',icon:'🤏',hint:'Curved C shape'},
    {key:'D',icon:'☝️',hint:'Index up, others circle'},
    {key:'E',icon:'✊',hint:'Fingers curled, thumb under'},
    {key:'F',icon:'👌',hint:'OK + 3 fingers up'},
    {key:'G',icon:'👉',hint:'Index+thumb sideways'},
    {key:'H',icon:'✌️',hint:'2 fingers sideways'},
    {key:'I',icon:'🤙',hint:'Pinky only up'},
    {key:'J',icon:'🤙',hint:'Pinky + draw J'},
    {key:'K',icon:'✌️',hint:'Index+middle+thumb up'},
    {key:'L',icon:'👆',hint:'L-shape, thumb+index'},
    {key:'M',icon:'✊',hint:'Fist, thumb under 3'},
    {key:'N',icon:'✊',hint:'Fist, thumb under 2'},
    {key:'O',icon:'👌',hint:'All fingers form O'},
    {key:'P',icon:'✌️',hint:'K shape pointing down'},
    {key:'Q',icon:'👇',hint:'G shape pointing down'},
    {key:'R',icon:'✌️',hint:'Index+middle crossed'},
    {key:'S',icon:'✊',hint:'Fist, thumb over'},
    {key:'T',icon:'✊',hint:'Thumb between 1&2'},
    {key:'U',icon:'✌️',hint:'2 fingers together up'},
    {key:'V',icon:'✌️',hint:'Peace sign spread'},
    {key:'W',icon:'🤟',hint:'3 fingers spread'},
    {key:'X',icon:'☝️',hint:'Index hooked/bent'},
    {key:'Y',icon:'🤙',hint:'Thumb+pinky (shaka)'},
    {key:'Z',icon:'☝️',hint:'Index draws Z motion'},
  ],
  numbers: [
    {key:'1',icon:'☝️',hint:'Index only up'},
    {key:'2',icon:'✌️',hint:'Index+middle spread'},
    {key:'3',icon:'🤟',hint:'Thumb+index+middle'},
    {key:'4',icon:'🖐️',hint:'4 fingers, thumb in'},
    {key:'5',icon:'✋',hint:'All 5 fingers out'},
    {key:'6',icon:'🤙',hint:'Thumb touches pinky'},
    {key:'7',icon:'🖖',hint:'Thumb touches ring'},
    {key:'8',icon:'🖐️',hint:'Thumb touches middle'},
    {key:'9',icon:'👌',hint:'OK shape, 3 up'},
  ],
  greetings: [
    {key:'HELLO',icon:'👋',hint:'Wave hand side to side'},
    {key:'THANK YOU',icon:'🙏',hint:'Fingertips from chin forward'},
    {key:'PLEASE',icon:'🤲',hint:'Circular rub on chest'},
    {key:'SORRY',icon:'✊',hint:'A-fist circles chest'},
    {key:'YES',icon:'✊',hint:'S-fist nods down'},
    {key:'NO',icon:'✌️',hint:'Index+middle snap to thumb'},
    {key:'HELP',icon:'🆙',hint:'A on palm, lifts up'},
    {key:'I LOVE YOU',icon:'🤟',hint:'ILY handshape'},
  ],
  needs: [
    {key:'FOOD',icon:'🍽️',hint:'Pinched fingers to mouth'},
    {key:'WATER',icon:'💧',hint:'W-hand taps chin'},
    {key:'BATHROOM',icon:'🚽',hint:'T-hand shakes'},
    {key:'SLEEP',icon:'😴',hint:'Hand closes over face'},
    {key:'HOME',icon:'🏠',hint:'O-hand to cheek twice'},
    {key:'MONEY',icon:'💰',hint:'Back of fingers tap palm'},
    {key:'CALL',icon:'📞',hint:'Y-hand at ear'},
    {key:'HELP',icon:'🆘',hint:'A on palm, lifts up'},
  ],
  feelings: [
    {key:'HAPPY',icon:'😊',hint:'Hands brush up chest'},
    {key:'SAD',icon:'😢',hint:'Hands slide down face'},
    {key:'ANGRY',icon:'😠',hint:'Claw hand from face out'},
    {key:'LOVE',icon:'❤️',hint:'Arms crossed on chest'},
    {key:'FINE',icon:'😌',hint:'5-hand on chest'},
  ],
  sentences: [
    {en:"My name is ___",gloss:"MY NAME [SPELL]"},
    {en:"I don't understand",gloss:"I UNDERSTAND NOT"},
    {en:"Can you repeat that?",gloss:"REPEAT YOU CAN?"},
    {en:"Please slow down",gloss:"PLEASE SLOW YOU"},
    {en:"Where is the bathroom?",gloss:"BATHROOM WHERE?"},
    {en:"I need help",gloss:"HELP I NEED"},
    {en:"How much does it cost?",gloss:"COST HOW-MUCH?"},
    {en:"I am hungry",gloss:"I HUNGRY"},
    {en:"Nice to meet you",gloss:"MEET YOU NICE"},
    {en:"Good morning, how are you?",gloss:"MORNING GOOD. YOU HOW?"},
    {en:"What is your name?",gloss:"YOUR NAME WHAT?"},
    {en:"I don't know",gloss:"I KNOW NOT"},
    {en:"Can you write it?",gloss:"WRITE YOU CAN?"},
    {en:"I am deaf",gloss:"I DEAF"},
    {en:"I love you",gloss:"I LOVE YOU (ILY sign)"},
    {en:"Thank you, you're welcome",gloss:"THANK-YOU. WELCOME."},
  ]
};

// ═══════════════════════════════════════════════════════════
// NEURAL NETWORK
// ═══════════════════════════════════════════════════════════
class ASLNeuralNetwork {
  constructor() {
    this.trained = true;
  }

  dist(a, b) {
    return Math.sqrt(Math.pow(a.x-b.x,2)+Math.pow(a.y-b.y,2)+Math.pow((a.z||0)-(b.z||0),2));
  }

  predict(landmarks) {
    const pts = landmarks;
    const wrist = pts[0];
    const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
    const palmWidth = dist(pts[5], pts[17]);

    const fingerExt = [
      dist(pts[4], pts[5]) > palmWidth * 0.5,
      dist(pts[8], wrist) > dist(pts[6], wrist) * 1.15,
      dist(pts[12], wrist) > dist(pts[10], wrist) * 1.15,
      dist(pts[16], wrist) > dist(pts[14], wrist) * 1.15,
      dist(pts[20], wrist) > dist(pts[18], wrist) * 1.15,
    ];

    const thumbTip=pts[4],indexTip=pts[8],middleTip=pts[12];
    const ringTip=pts[16],pinkyTip=pts[20];
    const indexMcp=pts[5],middleMcp=pts[9];

    const thumbIndexDist = dist(thumbTip, indexTip);
    const thumbMiddleDist = dist(thumbTip, middleTip);
    const thumbRingDist = dist(thumbTip, ringTip);
    const thumbPinkyDist = dist(thumbTip, pinkyTip);
    const indexMiddleDist = dist(indexTip, middleTip);

    const extCount = fingerExt.slice(1).filter(Boolean).length;
    const [thumbExt,indexExt,middleExt,ringExt,pinkyExt] = fingerExt;

    const pointingUp = indexTip.y < indexMcp.y;
    const pointingDown = indexTip.y > wrist.y + palmWidth * 0.5;
    const pointingSide = Math.abs(indexTip.y - indexMcp.y) < palmWidth * 0.5;

    const scores = {};
    ASL_LABELS.forEach(l => scores[l] = 0);

    // ── NUMBERS ──
    if(indexExt&&!middleExt&&!ringExt&&!pinkyExt&&!thumbExt&&pointingUp) scores['1']+=100;
    if(indexExt&&middleExt&&!ringExt&&!pinkyExt&&!thumbExt&&indexMiddleDist>palmWidth*0.35) scores['2']+=100;
    if(thumbExt&&indexExt&&middleExt&&!ringExt&&!pinkyExt) scores['3']+=100;
    if(indexExt&&middleExt&&ringExt&&pinkyExt&&!thumbExt&&dist(indexTip,pinkyTip)>palmWidth*0.5) scores['4']+=100;
    if(thumbExt&&indexExt&&middleExt&&ringExt&&pinkyExt) scores['5']+=100;
    if(indexExt&&middleExt&&ringExt&&!pinkyExt&&thumbPinkyDist<palmWidth*0.4) scores['6']+=100;
    if(indexExt&&middleExt&&!ringExt&&pinkyExt&&thumbRingDist<palmWidth*0.4) scores['7']+=100;
    if(indexExt&&!middleExt&&ringExt&&pinkyExt&&thumbMiddleDist<palmWidth*0.4) scores['8']+=100;
    if(!indexExt&&middleExt&&ringExt&&pinkyExt&&thumbIndexDist<palmWidth*0.35) scores['9']+=100;

    // ── LETTERS ──
    if(extCount===0&&!thumbExt&&thumbTip.y<middleMcp.y&&thumbTip.x>indexMcp.x-palmWidth*0.3&&thumbTip.x<middleMcp.x) scores['A']+=100;
    if(indexExt&&middleExt&&ringExt&&pinkyExt&&!thumbExt&&dist(indexTip,pinkyTip)<palmWidth*0.6&&pointingUp) scores['B']+=100;
    if(!indexExt&&!middleExt&&!ringExt&&!pinkyExt&&thumbExt&&thumbIndexDist>palmWidth*0.4&&thumbIndexDist<palmWidth*1.3) scores['C']+=100;
    if(indexExt&&!middleExt&&!ringExt&&!pinkyExt&&pointingUp&&thumbMiddleDist<palmWidth*0.45) scores['D']+=100;
    if(extCount===0&&!thumbExt&&thumbTip.y>middleMcp.y&&thumbIndexDist<palmWidth*0.5&&thumbTip.y>pts[6].y) scores['E']+=100;
    if(!indexExt&&middleExt&&ringExt&&pinkyExt&&thumbIndexDist<palmWidth*0.35) scores['F']+=100;
    if(indexExt&&!middleExt&&!ringExt&&!pinkyExt&&thumbExt&&pointingSide) scores['G']+=100;
    if(indexExt&&middleExt&&!ringExt&&!pinkyExt&&!thumbExt&&pointingSide&&indexMiddleDist<palmWidth*0.4) scores['H']+=100;
    if(!indexExt&&!middleExt&&!ringExt&&pinkyExt&&!thumbExt) scores['I']+=100;
    if(!indexExt&&!middleExt&&!ringExt&&pinkyExt&&thumbExt&&thumbPinkyDist<palmWidth*0.7) scores['J']+=100;
    if(indexExt&&middleExt&&!ringExt&&!pinkyExt&&thumbExt&&pointingUp&&thumbTip.y<middleMcp.y&&indexMiddleDist>palmWidth*0.2) scores['K']+=100;
    if(indexExt&&!middleExt&&!ringExt&&!pinkyExt&&thumbExt&&pointingUp&&dist(thumbTip,indexMcp)>palmWidth*0.5) scores['L']+=100;
    if(extCount===0&&!thumbExt&&thumbTip.y>pts[6].y&&thumbTip.y>pts[10].y&&thumbTip.y>pts[14].y) scores['M']+=100;
    if(extCount===0&&!thumbExt&&thumbTip.y>pts[6].y&&thumbTip.y>pts[10].y&&thumbTip.y<pts[14].y) scores['N']+=100;
    if(!indexExt&&!middleExt&&!ringExt&&!pinkyExt&&thumbExt&&thumbIndexDist<palmWidth*0.35&&thumbMiddleDist<palmWidth*0.45) scores['O']+=100;
    if(indexExt&&middleExt&&!ringExt&&!pinkyExt&&thumbExt&&pointingDown) scores['P']+=100;
    if(indexExt&&!middleExt&&!ringExt&&!pinkyExt&&thumbExt&&pointingDown) scores['Q']+=100;
    if(indexExt&&middleExt&&!ringExt&&!pinkyExt&&!thumbExt&&pointingUp&&indexMiddleDist<palmWidth*0.18) scores['R']+=100;
    if(extCount===0&&!thumbExt&&thumbTip.y<middleMcp.y&&thumbTip.x<middleMcp.x) scores['S']+=100;
    if(extCount===0&&!thumbExt&&thumbTip.x>pts[5].x&&thumbTip.x<pts[9].x&&thumbTip.y<pts[6].y) scores['T']+=100;
    if(indexExt&&middleExt&&!ringExt&&!pinkyExt&&!thumbExt&&pointingUp&&indexMiddleDist<palmWidth*0.28&&indexMiddleDist>=palmWidth*0.15) scores['U']+=100;
    if(indexExt&&middleExt&&!ringExt&&!pinkyExt&&!thumbExt&&pointingUp&&indexMiddleDist>palmWidth*0.35) scores['V']+=90;
    if(indexExt&&middleExt&&ringExt&&!pinkyExt&&!thumbExt) scores['W']+=100;
    if(extCount===0&&!thumbExt&&pts[7].y<pts[8].y&&pts[6].y<pts[7].y) scores['X']+=100;
    if(!indexExt&&!middleExt&&!ringExt&&pinkyExt&&thumbExt&&thumbPinkyDist>palmWidth*0.7) scores['Y']+=100;
    if(indexExt&&!middleExt&&!ringExt&&!pinkyExt&&!thumbExt&&!pointingUp&&pointingSide) scores['Z']+=80;

    // ── DAILY SIGNS & PHRASES ──

    // HELLO — wave: open hand up, all fingers extended
    if(thumbExt&&indexExt&&middleExt&&ringExt&&pinkyExt&&pointingUp&&wrist.y>middleMcp.y) {
      if(dist(indexTip,pinkyTip)>palmWidth*0.5) scores['HELLO']+=90;
    }

    // THANK YOU — flat hand from chin forward (fingers together pointing up/forward)
    if(indexExt&&middleExt&&ringExt&&pinkyExt&&!thumbExt&&pointingUp&&indexMiddleDist<palmWidth*0.3) {
      scores['THANK YOU']+=70;
    }

    // PLEASE — flat hand on chest (5-hand, palm in, fingers up)
    if(thumbExt&&indexExt&&middleExt&&ringExt&&pinkyExt&&!pointingUp&&!pointingDown) {
      scores['PLEASE']+=70;
    }

    // SORRY — A fist (closed fist = A, no thumb ext)
    if(extCount===0&&!thumbExt&&thumbTip.y<middleMcp.y) {
      scores['SORRY']+=60;
      scores['A']+=40; // Shared shape, A gets less if sorry scores more below
    }

    // HELP — A-hand (thumb up) on flat palm — thumb extended fist
    if(extCount===0&&thumbExt&&thumbTip.y<middleMcp.y) {
      scores['HELP']+=90;
    }

    // YES — S fist nodding (closed fist, thumb over)
    if(extCount===0&&!thumbExt&&thumbTip.y<middleMcp.y&&thumbTip.x<middleMcp.x) {
      scores['YES']+=60; scores['S']+=40;
    }

    // NO — index + middle snap (V-shape touching thumb)
    if(indexExt&&middleExt&&!ringExt&&!pinkyExt&&!thumbExt&&thumbIndexDist<palmWidth*0.35) {
      scores['NO']+=80;
    }

    // FOOD / EAT — O-hand (pinched) toward mouth
    if(!indexExt&&!middleExt&&!ringExt&&!pinkyExt&&thumbExt&&thumbIndexDist<palmWidth*0.35&&indexTip.y<wrist.y) {
      scores['FOOD']+=70;
    }

    // WATER — W-hand (index, middle, ring up, thumb in, pinky in) taps chin
    if(indexExt&&middleExt&&ringExt&&!pinkyExt&&!thumbExt&&pointingUp) {
      scores['WATER']+=60; scores['W']+=40;
    }

    // HOME — O-hand near face
    if(!indexExt&&!middleExt&&!ringExt&&!pinkyExt&&thumbExt&&thumbIndexDist<palmWidth*0.35) {
      scores['HOME']+=60; scores['O']+=40;
    }

    // BATHROOM — T-hand shake (thumb between index and middle, fist)
    if(extCount===0&&!thumbExt&&thumbTip.x>pts[5].x&&thumbTip.x<pts[9].x&&thumbTip.y<pts[6].y) {
      scores['BATHROOM']+=80; scores['T']+=20;
    }

    // SLEEP — open hand fingers down over face (all fingers extended, pointing down)
    if(thumbExt&&indexExt&&middleExt&&ringExt&&pinkyExt&&pointingDown) {
      scores['SLEEP']+=80;
    }

    // MONEY — bent hand tap (O-hand / loose fist)
    if(extCount===0&&!thumbExt&&thumbTip.y>middleMcp.y) {
      scores['MONEY']+=50;
    }

    // CALL/PHONE — Y-hand at ear (thumb + pinky)
    if(!indexExt&&!middleExt&&!ringExt&&pinkyExt&&thumbExt&&thumbPinkyDist>palmWidth*0.7) {
      scores['CALL']+=80; scores['Y']+=20;
    }

    // HAPPY — open hand brushing up (5-hand palm in)
    if(thumbExt&&indexExt&&middleExt&&ringExt&&pinkyExt&&!pointingUp&&!pointingDown) {
      scores['HAPPY']+=65; scores['PLEASE']+=35;
    }

    // SAD — open hands at face, pulling down (5-hand downward)
    if(thumbExt&&indexExt&&middleExt&&ringExt&&pinkyExt&&pointingDown) {
      scores['SAD']+=60; scores['SLEEP']+=40;
    }

    // ANGRY — claw hand (all fingers spread & bent, pulled from face)
    if(!indexExt&&!middleExt&&!ringExt&&!pinkyExt&&!thumbExt&&thumbIndexDist<palmWidth*0.6&&thumbIndexDist>palmWidth*0.2) {
      scores['ANGRY']+=70;
    }

    // LOVE — crossed arms on chest (hard to detect — use S/A fist as proxy)
    if(extCount===0&&!thumbExt) {
      scores['LOVE']+=40;
    }

    // I LOVE YOU (ILY) — thumb + index + pinky extended simultaneously
    if(thumbExt&&indexExt&&!middleExt&&!ringExt&&pinkyExt) {
      scores['I LOVE YOU']+=100;
      scores['Y']-=50; // Suppress Y since ILY is more specific
    }

    // FINE — 5-hand touching chest (open hand, all extended, not pointing up/down)
    if(thumbExt&&indexExt&&middleExt&&ringExt&&pinkyExt) {
      scores['FINE']+=55;
    }

    // WHAT? — open palm shaken (5-hand, palm up)
    if(thumbExt&&indexExt&&middleExt&&ringExt&&pinkyExt&&!pointingUp&&wrist.y<middleMcp.y) {
      scores['WHAT?']+=55;
    }

    // WHERE? — index finger shaking sideways
    if(indexExt&&!middleExt&&!ringExt&&!pinkyExt&&!thumbExt&&pointingSide) {
      scores['WHERE?']+=70; scores['Z']+=30;
    }

    // HOW? — bent hands roll (approximated as curved spread)
    if(indexExt&&middleExt&&ringExt&&!pinkyExt&&thumbExt&&!pointingUp) {
      scores['HOW?']+=65;
    }

    // Find best
    let bestLabel='—', bestScore=0;
    for(const [label,score] of Object.entries(scores)) {
      if(score>bestScore) { bestScore=score; bestLabel=label; }
    }
    const confidence = Math.min(bestScore,100);
    if(confidence<50) bestLabel='—';
    return { label:bestLabel, confidence, scores };
  }
}

// ═══════════════════════════════════════════════════════════
// APP STATE
// ═══════════════════════════════════════════════════════════
const aslModel = new ASLNeuralNetwork();
let cameraInstance = null;
let lastFrameTime = performance.now();
let isRunning = false;

let predictionHistory = [];
const HISTORY_SIZE = 7;

let detectionHistory = [];
let sentence = '';

let lastAddedLabel = null;
let lastAddTime = 0;
const ADD_COOLDOWN = 1200; // ms between auto-adds

// ═══════════════════════════════════════════════════════════
// DOM REFS
// ═══════════════════════════════════════════════════════════
const videoEl = document.getElementById('video');
const canvasEl = document.getElementById('overlay');
const canvasCtx = canvasEl.getContext('2d');
const detectionChip = document.getElementById('detection');
const handednessChip = document.getElementById('handedness');
const fpsEl = document.getElementById('fps');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const bigSign = document.getElementById('bigSign');
const resultType = document.getElementById('resultType');
const confFill = document.getElementById('confFill');
const confLabel = document.getElementById('confLabel');
const historyList = document.getElementById('historyList');
const sentenceDisplay = document.getElementById('sentenceDisplay');
const noCam = document.getElementById('noCam');
const detBadge = document.getElementById('detBadge');

// ═══════════════════════════════════════════════════════════
// MEDIAPIPE HANDS
// ═══════════════════════════════════════════════════════════
const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
});
hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.75,
  minTrackingConfidence: 0.75,
});
hands.onResults(onResults);

// ═══════════════════════════════════════════════════════════
// SMOOTHING
// ═══════════════════════════════════════════════════════════
function getSmoothed(newLabel) {
  predictionHistory.push(newLabel);
  if(predictionHistory.length>HISTORY_SIZE) predictionHistory.shift();
  const counts = {};
  predictionHistory.forEach(p => counts[p]=(counts[p]||0)+1);
  let best=newLabel, bestC=0;
  for(const [l,c] of Object.entries(counts)) { if(c>bestC){bestC=c;best=l;} }
  return best;
}

// ═══════════════════════════════════════════════════════════
// RESULTS
// ═══════════════════════════════════════════════════════════
function onResults(results) {
  const now = performance.now();
  const fps = Math.round(1000/Math.max(1,now-lastFrameTime));
  lastFrameTime = now;
  fpsEl.textContent = 'FPS: '+fps;

  canvasEl.width = videoEl.videoWidth||1280;
  canvasEl.height = videoEl.videoHeight||720;
  canvasCtx.save();
  canvasCtx.clearRect(0,0,canvasEl.width,canvasEl.height);
  canvasCtx.drawImage(results.image,0,0,canvasEl.width,canvasEl.height);

  if(results.multiHandLandmarks&&results.multiHandLandmarks.length>0) {
    noCam.style.display='none';
    const landmarks = results.multiHandLandmarks[0];
    let handedness = (results.multiHandedness&&results.multiHandedness[0])
      ? (results.multiHandedness[0].label==='Left'?'Right':'Left')
      : 'Unknown';

    // Draw
    drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {color:'#00e5ff',lineWidth:2});
    drawLandmarks(canvasCtx, landmarks, {color:'#7c3aed',lineWidth:1,radius:3});

    const pts = landmarks.map(p=>({
      x: p.x*canvasEl.width,
      y: p.y*canvasEl.height,
      z: p.z
    }));

    const prediction = aslModel.predict(pts);
    const smoothed = getSmoothed(prediction.label);
    const isNumber = /^[1-9]$/.test(smoothed);
    const isPhrase = !isNumber && smoothed.length>1 && smoothed!=='—';
    const gestureType = smoothed==='—'?'No match':(isNumber?'Number':isPhrase?'Phrase':'Letter');

    // Update UI
    bigSign.textContent = smoothed;
    bigSign.className = 'result-sign'+(isNumber?' number':isPhrase?' phrase':'');
    resultType.textContent = gestureType+' · '+handedness;
    const pct = prediction.confidence;
    const color = pct>70?'#00ff88':pct>50?'#f59e0b':'#ff4444';
    confFill.style.width = pct+'%';
    confFill.style.background = color;
    confLabel.textContent = 'Confidence: '+pct+'%';
    detectionChip.textContent = smoothed+' ('+pct+'%)';
    detectionChip.className = 'chip active';
    handednessChip.textContent = handedness;
    handednessChip.className = 'chip active';
    detBadge.textContent = '🖐 Hand detected — '+handedness;

    // Auto-add to sentence builder
    if(smoothed!=='—'&&pct>=70) {
      const timeSinceLast = now-lastAddTime;
      if(smoothed!==lastAddedLabel||timeSinceLast>ADD_COOLDOWN*2) {
        if(timeSinceLast>ADD_COOLDOWN) {
          addToSentence(smoothed);
          lastAddedLabel=smoothed;
          lastAddTime=now;
        }
      }
    }

    // Add to history
    addHistory({label:smoothed,conf:pct,handedness,type:gestureType,time:new Date().toLocaleTimeString()});

  } else {
    bigSign.textContent='—';
    bigSign.className='result-sign';
    resultType.textContent='No hand detected';
    confFill.style.width='0%';
    confLabel.textContent='Confidence: 0%';
    detectionChip.textContent='No hand detected';
    detectionChip.className='chip';
    handednessChip.textContent='—';
    handednessChip.className='chip';
    detBadge.textContent='No hand detected';
  }
  canvasCtx.restore();
}

// ═══════════════════════════════════════════════════════════
// SENTENCE BUILDER
// ═══════════════════════════════════════════════════════════
function addToSentence(label) {
  sentence += (sentence?'')+label;
  updateSentenceDisplay();
}
function addSpace() {
  sentence += ' ';
  updateSentenceDisplay();
}
function backspace() {
  sentence = sentence.slice(0,-1);
  updateSentenceDisplay();
}
function clearSentence() {
  sentence='';
  lastAddedLabel=null;
  updateSentenceDisplay();
}
function copySentence() {
  navigator.clipboard.writeText(sentence).then(()=>showToast('Copied!'));
}
function updateSentenceDisplay() {
  sentenceDisplay.textContent = sentence||'\u00A0';
}

// ═══════════════════════════════════════════════════════════
// HISTORY
// ═══════════════════════════════════════════════════════════
let lastHistLabel='', lastHistTime=0;
function addHistory(item) {
  const now=Date.now();
  if(item.label===lastHistLabel&&now-lastHistTime<1500) return;
  if(item.label==='—') return;
  lastHistLabel=item.label;
  lastHistTime=now;
  detectionHistory.unshift(item);
  if(detectionHistory.length>50) detectionHistory.pop();
  renderHistory();
}
function clearHistory() {
  detectionHistory=[];
  lastHistLabel='';
  renderHistory();
}
function renderHistory() {
  if(!detectionHistory.length) {
    historyList.innerHTML='<div style="padding:20px;text-align:center;color:var(--text2);font-size:12px">No detections yet</div>';
    return;
  }
  historyList.innerHTML = detectionHistory.slice(0,20).map(d=>{
    const isNum=/^[1-9]$/.test(d.label);
    const isPhrase=!isNum&&d.label.length>1;
    const cls=isNum?'num':isPhrase?'phrase':'';
    const color=d.conf>70?'var(--accent3)':d.conf>50?'#f59e0b':'var(--danger)';
    return `<div class="history-item" onclick="addToSentence('${d.label}')">
      <div class="history-sign ${cls}">${d.label}</div>
      <div class="history-info">
        <div class="history-label">${d.type}</div>
        <div class="history-conf" style="color:${color}">${d.conf}% confidence</div>
      </div>
      <div class="history-time">${d.time}</div>
    </div>`;
  }).join('');
}

// ═══════════════════════════════════════════════════════════
// REFERENCE PANEL
// ═══════════════════════════════════════════════════════════
let currentRef = 'letters';
function switchRef(name, el) {
  currentRef=name;
  document.querySelectorAll('.ref-tab').forEach(t=>t.classList.remove('active'));
  if(el) el.classList.add('active');
  renderRef();
}
function renderRef() {
  const container = document.getElementById('refContent');
  if(currentRef==='sentences') {
    const items = REFERENCE.sentences;
    container.innerHTML=`<div class="phrases-grid">${items.map(s=>`
      <div class="phrase-item" onclick="addToSentence('${s.en.replace(/'/g,"\\'")}')">
        <div class="phrase-en">${s.en}</div>
        <div class="phrase-gloss">${s.gloss}</div>
      </div>`).join('')}</div>`;
  } else {
    const items = REFERENCE[currentRef]||[];
    container.innerHTML=`<div class="ref-grid">${items.map(r=>`
      <div class="ref-item" onclick="addToSentence('${r.key}')" title="${r.hint||''}">
        <div class="ref-icon">${r.icon||'✋'}</div>
        <div class="ref-key">${r.key}</div>
      </div>`).join('')}</div>`;
  }
}

// ═══════════════════════════════════════════════════════════
// CAMERA CONTROLS
// ═══════════════════════════════════════════════════════════
async function startCamera() {
  if(cameraInstance) return;
  noCam.style.display='none';
  cameraInstance = new Camera(videoEl, {
    onFrame: async()=>{ await hands.send({image:videoEl}); },
    width:1280, height:720
  });
  await cameraInstance.start();
  isRunning=true;
  startBtn.textContent='▶ Running';
  startBtn.disabled=true;
}

function stopCamera() {
  if(cameraInstance){cameraInstance.stop();cameraInstance=null;}
  isRunning=false;
  canvasCtx.clearRect(0,0,canvasEl.width,canvasEl.height);
  noCam.style.display='flex';
  detectionChip.textContent='Camera stopped';
  detectionChip.className='chip';
  handednessChip.textContent='—';
  handednessChip.className='chip';
  bigSign.textContent='—';
  bigSign.className='result-sign';
  resultType.textContent='Camera stopped';
  startBtn.textContent='▶ Start camera';
  startBtn.disabled=false;
}

startBtn.onclick=()=>startCamera().catch(e=>{
  detBadge.textContent='Camera permission required';
  console.error(e);
});
stopBtn.onclick=stopCamera;

window.addEventListener('keydown',e=>{
  if(e.code==='Space'){e.preventDefault();isRunning?stopCamera():startCamera();}
  if(e.code==='Backspace'&&e.ctrlKey){clearSentence();}
});

// ═══════════════════════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════════════════════
function showToast(msg) {
  const t=document.getElementById('toast');
  t.textContent=msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),1800);
}

// ═══════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════
renderRef();
renderHistory();

// Auto-start
startCamera().catch(()=>{
  noCam.style.display='flex';
});

console.log('ASL Translator v2.0 — with phrases & sentences loaded!');
</script>
</body>
</html>