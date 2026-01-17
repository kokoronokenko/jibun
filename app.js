const APP_KEY = 'egogram_state_v1';

/** @typedef {{answers:(number|null)[], current:number}} DraftState */

const SCALE_ORDER = ['CP','NP','A','FC','AC']; // tie-break order
const SCALE_LABEL = {
  CP: 'CP心',
  NP: 'NP心',
  A:  'A心',
  FC: 'FC心',
  AC: 'AC心'
};
const SCALE_FULL = {
  CP: 'ルールや正しさを大切にする心',
  NP: '人を思いやり、やさしく見守る心',
  A:  '落ち着いて考え、判断する心',
  FC: '感じたままに表現する、のびのびした心',
  AC: '周りに合わせ、がまんする心'
};

const MAP = {
  CP: [4,7,14,18,21,30],
  NP: [2,9,12,16,25,28],
  A:  [5,8,11,20,23,26],
  FC: [3,6,15,19,22,29],
  AC: [1,10,13,17,24,27]
};

const EXPLAIN_HIGH = {
  CP: '物事をきちんと進めたい気持ちが強く、約束やルールを守ることを大切にします。責任感があり、周囲から信頼されやすい一方で、「こうあるべき」と考えすぎて、自分や人に厳しくなってしまうこともあります。正しさだけでなく、相手の事情に目を向けると、より円滑な関係が築けます。',
  NP: '人の気持ちに敏感で、困っている人を見ると自然と手を差し伸べるタイプです。聞き役や支え役になることが多く、周囲に安心感を与えます。ただ、自分のことを後回しにしすぎると疲れてしまうこともあります。ときには自分の気持ちも大切にすることがポイントです。',
  A:  '感情に流されず、事実や状況を整理して考えることが得意です。冷静で判断力があり、話し合いの場では頼りにされやすい存在です。一方で、感情表現が控えめになり、冷たく見られることもあります。気持ちを言葉にすることで、より伝わりやすくなります。',
  FC: '楽しいことや興味のあることに素直に反応し、感情表現が豊かです。明るく自由な雰囲気で、周囲を元気にする力があります。ただ、気分や勢いで行動しすぎてしまうこともあります。少し立ち止まって考えることで、良さがより活かされます。',
  AC: '周囲の空気をよく読み、人に合わせることが得意です。協調性があり、トラブルを避ける力がありますが、自分の気持ちを我慢しすぎるとストレスがたまりやすくなります。「本当はどうしたいか」を少しずつ伝えることで、無理のない関係が築けます。'
};

const EXPLAIN_LOW = {
  CP: '決まりや「こうあるべき」という考えに縛られにくく、柔軟に物事を受け止められるタイプです。その反面、判断の基準がはっきりしないと、優柔不断に見られたり、責任を避けているように誤解されることもあります。必要な場面では、自分なりの基準を意識すると安心して行動しやすくなります。',
  NP: '人に過度に気をつかいすぎず、自分のペースを保ちやすい傾向があります。一方で、相手からは「冷たい」「関心が薄い」と受け取られることもあります。意識して相手の話を聞いたり、ねぎらいの言葉を添えることで、関係がよりスムーズになります。',
  A:  '理屈よりも感覚やその場の雰囲気を大切にし、直感的に行動することが多いタイプです。柔軟で行動力がありますが、感情に左右されやすく、後で後悔することもあります。大事な場面では、少し立ち止まって状況を整理すると判断が安定します。',
  FC: '感情をあまり表に出さず、落ち着いた印象を持たれやすいタイプです。場の空気を乱さず安心感がありますが、気持ちが伝わりにくく、誤解されることもあります。うれしい・楽しいと感じたときに、少し言葉や表情で表すと人との距離が縮まります。',
  AC: '人に合わせすぎず、自分の考えや気持ちを大切にできるタイプです。自立的で率直ですが、場によっては「自己中心的」と見られることもあります。相手の立場を一度考えてから伝えることで、自分らしさを保ちながら円滑な関係が築けます。'
};

let QUESTIONS = [];

function loadDraft(){
  try{
    const raw = localStorage.getItem(APP_KEY);
    if(!raw) return null;
    const v = JSON.parse(raw);
    if(!v || !Array.isArray(v.answers) || typeof v.current !== 'number') return null;
    if(v.answers.length !== 30) return null;
    return v;
  }catch{ return null; }
}
function saveDraft(state){
  localStorage.setItem(APP_KEY, JSON.stringify(state));
}
function clearDraft(){
  localStorage.removeItem(APP_KEY);
}
function hasUnfinished(state){
  if(!state) return false;
  return state.answers.some(a => a == null);
}

function scoreCategory(sum){
  if(sum <= 9) return '低';
  if(sum <= 13) return '中';
  return '高';
}

function computeScores(answers){
  const scores = {};
  for(const k of SCALE_ORDER){
    const idxs = MAP[k];
    let s = 0;
    for(const q of idxs){
      const v = answers[q-1];
      s += (v ?? 0);
    }
    scores[k] = s;
  }
  return scores;
}

function sortWithTies(keys, scores, desc=true){
  const dir = desc ? -1 : 1;
  return [...keys].sort((a,b)=>{
    const da = scores[a], db = scores[b];
    if(da !== db) return (da - db) * dir;
    return SCALE_ORDER.indexOf(a) - SCALE_ORDER.indexOf(b);
  });
}

function el(tag, attrs={}, children=[]){
  const node = document.createElement(tag);
  for(const [k,v] of Object.entries(attrs)){
    if(k === 'class') node.className = v;
    else if(k === 'html') node.innerHTML = v;
    // Allow React-like onClick/onInput... Convert to lowercase DOM event names.
    else if(k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v);
  }
  for(const c of children){
    if(c == null) continue;
    node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

function renderHome(){
  const app = document.getElementById('app');
  const draft = loadDraft();
  const showResume = hasUnfinished(draft);

  const title = el('div', {class:'card'}, [
    el('div', {class:'badge'}, ['30問（約3分）']),
    el('h1', {class:'h1', style:'margin-top:10px;'}, ['自分らしさを知るテスト']),
    el('p', {class:'p'}, ['このテストは、あなたの性格や反応のパターン、気持ちの向きやすさを知るためのものです。答えに正解や不正解はありません。']),
    el('div', {class:'notice small'}, [
      el('div', {class:'small'}, ['※ このアプリは交流分析（TA）のエゴグラムに基づいて簡易版を作成していますが、個人の特徴を特定したり、決定づけたりするものではありません。'])
    ]),
    el('div', {class:'row', style:'margin-top:14px;'}, [
      el('button', {class:'btn primary wide', onClick: ()=> startNew()}, ['スタート']),
      showResume ? el('button', {class:'btn wide', onClick: ()=> resume()}, ['前回の途中から再開']) : null,
      el('button', {class:'btn ghost wide', onClick: ()=> renderGuide()}, ['説明を読む'])
    ])
  ]);

  app.innerHTML='';
  app.appendChild(el('div', {class:'container'}, [title]));
}

function renderGuide(){
  const app = document.getElementById('app');
  const body = el('div', {class:'card'}, [
    el('h2', {class:'h2'}, ['このテストについて']),
    el('p', {class:'p'}, ['人はだれでも、やさしく人を気づかう一面、きちんと考えて行動する一面、感情を素直に表に出す一面、がまんしたり、周りに合わせる一面、など、いくつかの心のはたらきを持っています。']),
    el('p', {class:'p'}, ['このテストでは、「今（この瞬間）のあなたが、どんな心の使い方をしやすいのか」あなたのコミュニケーションポイントをチェックしてみましょう。']),
    el('div', {class:'notice small'}, [
      '※ このアプリは交流分析（TA）のエゴグラムに基づいて簡易版を作成していますが、個人の特徴を特定したり、決定づけたりするものではありません。'
    ]),
    el('div', {class:'row', style:'margin-top:14px;'}, [
      el('button', {class:'btn primary wide', onClick: ()=> startNew()}, ['スタート']),
      el('button', {class:'btn wide', onClick: ()=> renderHome()}, ['Homeへ戻る'])
    ])
  ]);

  app.innerHTML='';
  app.appendChild(el('div', {class:'container'}, [body]));
}

function startNew(){
  const state = { answers: Array(30).fill(null), current: 0 };
  saveDraft(state);
  renderQuestion(state);
}

function resume(){
  const state = loadDraft();
  if(!state){ renderHome(); return; }
  renderQuestion(state);
}

function renderQuestion(state){
  const app = document.getElementById('app');
  const i = Math.max(0, Math.min(29, state.current));
  const q = QUESTIONS[i];
  const selected = state.answers[i];

  const pct = Math.round(((i) / 30) * 100);
  const header = el('div', {class:'card'}, [
    el('div', {class:'progressTop'}, [
      el('div', {class:'badge'}, [`Q${i+1} / 30`]),
      el('div', {class:'small'}, ['コミュニケーションの傾向（自分らしさ）'])
    ]),
    el('div', {class:'progressBar'}, [el('div', {style:`width:${pct}%;`})]),
    el('p', {class:'qText'}, [q.text])
  ]);

  let errorNode = el('div', {class:'error', style:'display:none;'}, ['回答を選んでください。']);

  const makeChoice = (label, val)=>{
    const b = el('button', {class:'btn choice'+(selected===val?' selected':''), onClick: ()=>{
      state.answers[i] = val;
      saveDraft(state);
      renderQuestion(state);
    }}, [
      el('div', {}, [el('strong', {}, [label]), el('div', {class:'score'}, [`（${val}）`])]),
      el('div', {class:'score'}, ['タップ'])
    ]);
    return b;
  };

  const choices = el('div', {class:'card'}, [
    makeChoice('いつも', 3),
    el('div', {style:'height:10px;'}),
    makeChoice('ときどき', 2),
    el('div', {style:'height:10px;'}),
    makeChoice('あまりしない', 1),
    errorNode,
    el('div', {class:'row', style:'margin-top:14px;'}, [
      el('button', {class:'btn wide', onClick: ()=>{
        if(i===0){ renderHome(); return; }
        state.current = i-1;
        saveDraft(state);
        renderQuestion(state);
      }}, [i===0?'Homeへ':'もどる']),
      el('button', {class:'btn wide', onClick: ()=>{
        // 中断：保存してHome
        state.current = i; // stay
        saveDraft(state);
        renderHome();
      }}, ['中断（Homeへ）']),
      el('button', {class:'btn primary wide', onClick: ()=>{
        if(state.answers[i] == null){
          errorNode.style.display='block';
          return;
        }
        errorNode.style.display='none';
        if(i === 29){
          renderResult(state.answers);
          return;
        }
        state.current = i+1;
        saveDraft(state);
        renderQuestion(state);
      }}, [i===29?'結果を見る':'つぎへ'])
    ])
  ]);

  app.innerHTML='';
  app.appendChild(el('div', {class:'container'}, [header, choices]));
}

function renderResult(answers){
  const scores = computeScores(answers);
  const sortedDesc = sortWithTies(SCALE_ORDER, scores, true);
  const sortedAsc = sortWithTies(SCALE_ORDER, scores, false);

  const top1 = sortedDesc[0];
  const top2 = sortedDesc[1];
  const low1 = sortedAsc[0];

  const app = document.getElementById('app');

  const grid = buildGrid(scores);

  const scoreRow = el('div', {class:'scoreRow'}, SCALE_ORDER.map(k =>
    el('div', {class:'kv'}, [`${k}：${scores[k]}点（${scoreCategory(scores[k])}）`])
  ));

  const explain = el('div', {class:'card'}, [
    el('h2', {class:'h2'}, ['あなたの今の自分らしさ']),
    el('div', {class:'small'}, ['結果は「今の傾向」を見やすくしたもので、決めつけるものではありません。']),
    el('hr', {class:'hr'}),
    sectionExplain('よく使っている特徴は、', top1, true),
    sectionExplain('2番目に使っている特徴は、', top2, true),
    sectionExplain('あまり使わない特徴は、', low1, false)
  ]);

  const body = el('div', {class:'card'}, [
    el('h2', {class:'h2'}, ['あなたのコミュニケーションの特徴']),
    el('div', {class:'small'}, ['（高・中・低の位置に ● を表示します）']),
    el('div', {class:'gridWrap', style:'margin-top:10px;'}, [grid]),
    scoreRow,
    el('div', {class:'row', style:'margin-top:14px;'}, [
      el('button', {class:'btn danger wide', onClick: ()=>{ clearDraft(); renderHome(); }}, ['もう一度（最初から）']),
      el('button', {class:'btn wide', onClick: ()=> renderHome()}, ['Homeへ'])
    ])
  ]);

  // 完了時：ドラフトは残しても良いが、再開ボタンが出ないよう「完了」扱いにする
  // ここでは未完了をなくすためにcurrent=29、全回答ありのまま保存
  saveDraft({answers:[...answers], current:29});

  app.innerHTML='';
  app.appendChild(el('div', {class:'container'}, [body, explain]));
}

function sectionExplain(prefix, key, isHigh){
  const head = `${prefix}“${SCALE_LABEL[key]}”です`;
  const txt = isHigh ? EXPLAIN_HIGH[key] : EXPLAIN_LOW[key];
  return el('div', {class:'section'}, [
    el('div', {class:'badge'}, [head]),
    el('div', {class:'small', style:'margin-top:8px;'}, [`${SCALE_FULL[key]}`]),
    el('p', {class:'p', style:'margin-top:6px;'}, [txt])
  ]);
}

function buildGrid(scores){
  const header = ['','CP','NP','A','FC','AC'];
  const rows = [
    {label:'高（14〜18）', cat:'高'},
    {label:'中（10〜13）', cat:'中'},
    {label:'低（6〜9）', cat:'低'}
  ];

  const cells = [];
  // header row
  for(const h of header){
    cells.push(el('div', {class:'cell head'}, [h]));
  }
  for(const r of rows){
    cells.push(el('div', {class:'cell rowhead'}, [r.label]));
    for(const k of SCALE_ORDER){
      const cat = scoreCategory(scores[k]);
      const dot = (cat === r.cat) ? el('div', {class:'dot'}, ['●']) : el('div', {class:'dot', style:'opacity:0;'}, ['●']);
      cells.push(el('div', {class:'cell'}, [dot]));
    }
  }
  return el('div', {class:'grid'}, cells);
}

async function init(){
  const res = await fetch('./questions.json', {cache:'no-store'});
  QUESTIONS = await res.json();
  // safety
  if(!Array.isArray(QUESTIONS) || QUESTIONS.length !== 30){
    document.getElementById('app').innerHTML = '<div class="container"><div class="card"><h1 class="h1">データ読み込みエラー</h1><p class="p">questions.json が正しく読み込めませんでした。</p></div></div>';
    return;
  }
  renderHome();
}

init();
