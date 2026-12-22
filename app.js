/* =========================================================
   蓝粉音乐心情馆 · 交互逻辑模块
   1. DOM 引用与状态   2. 模拟歌曲知识库   3. 推荐逻辑
   4. AI 接口接入点    5. UI 渲染与交互   6. 初始化
   ========================================================= */

/* ========== 1. DOM 引用与状态 ========== */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const DOM = {
  form: $('#moodForm'),
  submitBtn: $('#submitBtn'),
  resetBtn: $('#resetBtn'),
  startBtn: $('#startBtn'),
  rerollBtn: $('#rerollBtn'),
  moodCustom: $('#moodCustom'),
  companionCustom: $('#companionCustom'),
  focusCustom: $('#focusCustom'),
  moodError: $('#moodError'),
  previewText: $('#previewText'),
  aiPanel: $('#aiPanel'),
  aiTitle: $('#aiTitle'),
  aiText: $('#aiText'),
  aiStatus: $('#aiStatus'),
  loader: $('#loader'),
  insightBox: $('#insightBox'),
  insightText: $('#insightText'),
  summaryTags: $('#summaryTags'),
  emptyResults: $('#emptyResults'),
  resultGrid: $('#resultGrid'),
  particleLayer: $('#particleLayer'),
  sceneName: $('#sceneName'),
  scrollProgress: $('#scrollProgress'),
  paletteName: $('#paletteName'),
  toast: $('#toast'),
  favoriteBtn: $('#favoriteBtn'),
  favoriteCount: $('#favoriteCount'),
  favoriteDrawer: $('#favoriteDrawer'),
  favoriteList: $('#favoriteList'),
  drawerBackdrop: $('#drawerBackdrop'),
  closeDrawerBtn: $('#closeDrawerBtn'),
  clearFavoritesBtn: $('#clearFavoritesBtn'),
  favPanelList: $('#favPanelList'),
  favPanelCount: $('#favPanelCount'),
  clearFavPanelBtn: $('#clearFavPanelBtn'),
  sections: $$('main > .section')
};

// 应用全局状态：集中管理，便于后续接入真实 AI 时替换数据源
const State = {
  answers: { mood: '', color: '', focus: '', companion: '', style: '' },
  selected: { mood: '', companion: '', color: '', style: '' },
  results: [],
  favorites: [],
  retry: 0,
  currentScene: 'flower',
  currentPalette: 'sakura',
  toastTimer: null,
  focusTimer: null,
  lastFocus: null
};

// 场景中文名与主题对应
const SCENE_NAMES = {
  flower: '飘花',
  rain: '飘雨',
  snow: '飘雪',
  animal: '小动物',
  plant: '植物',
  bubble: '气泡',
  star: '星光',
  firefly: '流萤',
  note: '音符'
};

// 视觉配色中文名，与 HTML 中的 palette 按钮一一对应
const PALETTE_NAMES = {
  sakura: '樱湖',
  lake: '湖光',
  mist: '晨雾'
};

// 自定义填写词 → 标准标签的映射，让“有点期待”也能匹配“开心”
const KEYWORD_MAP = {
  '期待': ['开心'],
  '愉快': ['开心'],
  '兴奋': ['开心'],
  '低落': ['难过'],
  '委屈': ['难过'],
  '想哭': ['难过'],
  '紧张': ['焦虑'],
  '压力': ['焦虑'],
  '不安': ['焦虑'],
  '平静': ['放松'],
  '轻松': ['放松'],
  '空闲': ['放松'],
  '安慰': ['治愈'],
  '温暖': ['治愈', '浅粉'],
  '温柔': ['治愈', '浅粉'],
  '安静': ['轻音乐'],
  '雨天': ['雨天'],
  '下雨': ['雨天'],
  '日落': ['日落'],
  '黄昏': ['日落'],
  '咖啡': ['咖啡'],
  '旅行': ['旅行'],
  '出门': ['旅行'],
  '猫': ['小动物'],
  '小狗': ['小动物'],
  '植物': ['植物'],
  '绿': ['植物']
};

// 情绪基调：用于生成简短情绪分析
const MOOD_TONE = {
  '开心': { tone: '明亮上扬', image: '被阳光照亮的窗台' },
  '难过': { tone: '低缓柔软', image: '雨后天色慢慢转晴' },
  '焦虑': { tone: '急促但需要安放', image: '一杯还冒着热气的茶' },
  '放松': { tone: '平稳舒展', image: '风穿过薄窗帘' },
  '治愈': { tone: '温和回弹', image: '一封写给自己的短信' }
};

// 不同主题的默认适合场景
const SCENE_LIBRARY = {
  flower: ['在窗边发一会儿呆', '走在有风的小路上', '给今天留一点甜'],
  rain: ['听着雨声整理心情', '在咖啡馆靠窗的位置', '晚自习后的慢步'],
  snow: ['在安静的夜晚看窗外', '给手心呵一口气时', '围着围巾等地铁时'],
  animal: ['和喜欢的人闲逛时', '看到路边小猫时', '周末赖床的十分钟'],
  plant: ['午后散步时', '整理书桌时', '旅行途中的车窗边'],
  bubble: ['看汽水气泡升起时', '和朋友闲聊的间隙', '洗完手哼歌的片刻'],
  star: ['夜里关灯前的十分钟', '抬头看天时', '给明天写便签时'],
  firefly: ['夏夜散步时', '操场边的晚风里', '一个人慢慢回家时'],
  note: ['整理歌单时', '戴好耳机准备出发时', '随手记下旋律时']
};

/* ========== 2. 模拟歌曲知识库 ==========
   仅保存歌曲基础信息，不包含歌词与音频。
   真实项目中可由后端模型或音乐数据库返回同样结构。 */
const SONG_LIBRARY = [
  {
    id: 's01', title: '晴天', artist: '周杰伦', styles: ['流行'],
    moods: ['开心', '放松'], colors: ['浅蓝'], focuses: ['雨天', '日落', '旅行'],
    companions: ['朋友', '自己'], keywords: ['期待', '回忆'], theme: 'flower'
  },
  {
    id: 's02', title: '稻香', artist: '周杰伦', styles: ['流行', '民谣'],
    moods: ['放松', '治愈'], colors: ['浅蓝'], focuses: ['日落', '旅行'],
    companions: ['家人', '朋友'], keywords: ['家乡', '轻松'], theme: 'plant'
  },
  {
    id: 's03', title: '小幸运', artist: '田馥甄', styles: ['流行'],
    moods: ['开心', '治愈'], colors: ['浅粉'], focuses: ['日落'],
    companions: ['恋人', '朋友'], keywords: ['温柔', '喜欢'], theme: 'flower'
  },
  {
    id: 's04', title: '像我这样的人', artist: '毛不易', styles: ['流行'],
    moods: ['难过', '焦虑'], colors: ['浅蓝', '紫色'], focuses: ['咖啡'],
    companions: ['自己'], keywords: ['低落', '想哭'], theme: 'rain'
  },
  {
    id: 's05', title: '云烟成雨', artist: '房东的猫', styles: ['民谣'],
    moods: ['难过', '治愈'], colors: ['浅蓝'], focuses: ['雨天', '咖啡'],
    companions: ['自己', '朋友'], keywords: ['下雨', '安静'], theme: 'rain'
  },
  {
    id: 's06', title: '成都', artist: '赵雷', styles: ['民谣'],
    moods: ['放松', '难过'], colors: ['浅蓝'], focuses: ['旅行', '咖啡'],
    companions: ['朋友', '自己'], keywords: ['出门', '小酒馆'], theme: 'plant'
  },
  {
    id: 's07', title: '平凡之路', artist: '朴树', styles: ['流行'],
    moods: ['焦虑', '放松'], colors: ['浅蓝', '紫色'], focuses: ['旅行'],
    companions: ['自己'], keywords: ['压力', '出发'], theme: 'star'
  },
  {
    id: 's08', title: '夜的钢琴曲五', artist: '石进', styles: ['轻音乐'],
    moods: ['焦虑', '放松', '难过'], colors: ['浅蓝', '紫色'], focuses: ['雨天', '咖啡'],
    companions: ['自己'], keywords: ['安静', '平静'], theme: 'rain'
  },
  {
    id: 's09', title: '卡农（钢琴版）', artist: '帕赫贝尔', styles: ['轻音乐'],
    moods: ['治愈', '放松'], colors: ['浅粉', '浅蓝'], focuses: ['日落'],
    companions: ['家人', '恋人'], keywords: ['温暖', '温柔'], theme: 'flower'
  },
  {
    id: 's10', title: 'Kiss The Rain', artist: 'Yiruma', styles: ['轻音乐'],
    moods: ['难过', '焦虑', '治愈'], colors: ['浅蓝'], focuses: ['雨天'],
    companions: ['自己'], keywords: ['下雨', '低落'], theme: 'rain'
  },
  {
    id: 's11', title: 'Lover', artist: 'Taylor Swift', styles: ['流行'],
    moods: ['开心', '治愈'], colors: ['浅粉'], focuses: ['日落', '旅行'],
    companions: ['恋人'], keywords: ['喜欢', '温柔'], theme: 'flower'
  },
  {
    id: 's12', title: '小半', artist: '陈粒', styles: ['民谣'],
    moods: ['焦虑', '难过'], colors: ['紫色'], focuses: ['咖啡', '雨天'],
    companions: ['自己'], keywords: ['不安', '委屈'], theme: 'rain'
  },
  {
    id: 's13', title: 'Can’t Help Falling in Love', artist: 'Elvis Presley', styles: ['R&B', '流行'],
    moods: ['治愈', '放松'], colors: ['浅粉'], focuses: ['日落'],
    companions: ['恋人', '家人'], keywords: ['温暖', '喜欢'], theme: 'star'
  },
  {
    id: 's14', title: '慢慢喜欢你', artist: '莫文蔚', styles: ['流行', 'R&B'],
    moods: ['治愈', '放松'], colors: ['浅粉'], focuses: ['咖啡', '日落'],
    companions: ['恋人'], keywords: ['温柔', '平静'], theme: 'flower'
  },
  {
    id: 's15', title: '红色高跟鞋', artist: '蔡健雅', styles: ['流行', 'R&B'],
    moods: ['开心'], colors: ['浅粉', '紫色'], focuses: ['旅行'],
    companions: ['朋友', '恋人'], keywords: ['兴奋', '出门'], theme: 'note'
  },
  {
    id: 's16', title: '爱爱爱', artist: '方大同', styles: ['R&B'],
    moods: ['开心', '放松'], colors: ['浅粉', '紫色'], focuses: ['咖啡', '日落'],
    companions: ['恋人', '朋友'], keywords: ['愉快', '期待'], theme: 'bubble'
  },
  {
    id: 's17', title: '春风吹', artist: '方大同', styles: ['R&B'],
    moods: ['放松', '开心'], colors: ['浅蓝'], focuses: ['旅行', '日落'],
    companions: ['朋友', '自己'], keywords: ['轻松', '植物'], theme: 'plant'
  },
  {
    id: 's18', title: '雪落下的声音', artist: '陆虎', styles: ['流行'],
    moods: ['难过', '治愈'], colors: ['浅蓝', '紫色'], focuses: ['雨天'],
    companions: ['自己', '恋人'], keywords: ['低落', '安静'], theme: 'snow'
  },
  {
    id: 's19', title: '小跳蛙', artist: '青蛙乐队', styles: ['流行'],
    moods: ['开心'], colors: ['浅蓝', '浅粉'], focuses: ['旅行'],
    companions: ['朋友', '家人'], keywords: ['猫', '小狗', '兴奋'], theme: 'animal'
  },
  {
    id: 's20', title: '光阴的故事', artist: '罗大佑', styles: ['民谣'],
    moods: ['治愈', '放松'], colors: ['浅蓝'], focuses: ['日落'],
    companions: ['家人', '朋友'], keywords: ['回忆', '温暖'], theme: 'firefly'
  }
];

/* ========== 3. 推荐逻辑：前端预设规则模拟 AI 内容生成 ========== */

const Recommender = {
  /**
   * 把用户填写的自然语言扩展成标准标签。
   * 例：“有点期待” → [“有点期待”, “开心”]
   */
  expandTags(value) {
    if (!value) return [];
    const normalized = String(value).trim();
    const tags = new Set([normalized]);

    Object.keys(KEYWORD_MAP).forEach((keyword) => {
      if (normalized.includes(keyword)) {
        KEYWORD_MAP[keyword].forEach((tag) => tags.add(tag));
      }
    });

    return Array.from(tags);
  },

  /**
   * 计算单首歌与用户输入的相关度。
   * 权重：心情 5 > 音乐风格 4 > 关注事物 3 > 陪伴对象 2 > 色彩 1.5
   */
  scoreSong(song, answers) {
    let score = 0;

    // answerKey 是用户输入字段名，songKey 是歌曲库中对应标签字段名
    const match = (answerKey, songKey, weight) => {
      const tags = this.expandTags(answers[answerKey]);
      if (!tags.length) return;
      const hit = tags.some((tag) => song[songKey].some((item) => item.includes(tag) || tag.includes(item)));
      if (hit) score += weight;
    };

    match('mood', 'moods', 5);
    match('style', 'styles', 4);
    match('focus', 'focuses', 3);
    match('companion', 'companions', 2);
    match('color', 'colors', 1.5);

    // 自定义词中的关键词额外加权
    const allText = Object.values(answers).join(' ');
    (song.keywords || []).forEach((keyword) => {
      if (allText.includes(keyword)) score += 1.2;
    });

    return score;
  },

  /** 生成推荐理由：根据 retry 轮换句式，让“重新推荐”有自然差异 */
  buildReason(song, answers, index, retry) {
    const pieces = [];
    if (answers.mood) pieces.push(`「${answers.mood}」`);
    if (answers.color) pieces.push(`${answers.color}的色调`);
    if (answers.focus) pieces.push(`对「${answers.focus}」的小小惦记`);
    if (answers.companion) pieces.push(`和${answers.companion}一起听的画面`);

    const chain = pieces.length ? pieces.join('、') : '此刻的留白';
    const style = song.styles[0];

    const templates = [
      `你把${chain}写了下来，这首歌的${style}质感像一层柔光，刚好接住现在的情绪。`,
      `从${chain}出发，它的${style}表达不急着把情绪推走，而是陪你慢慢坐一会儿。`,
      `如果给${chain}配一段声音，歌里的${style}气息最贴近：轻轻开始，也轻轻放下。`,
      `它和${chain}有同一种节奏感：不喧哗，却能把注意力带回自己身上。`
    ];

    return templates[(index + retry) % templates.length];
  },

  /** 生成适合场景：结合主题与用户填写的陪伴对象/关注事物 */
  buildScene(song, answers, retry) {
    const pool = SCENE_LIBRARY[song.theme] || SCENE_LIBRARY.flower;
    const base = pool[retry % pool.length];
    const focus = answers.focus ? `${answers.focus}时，` : '';
    const withWho = answers.companion ? `适合和${answers.companion}` : '适合一个人';
    return `${focus}${withWho}${base}。`;
  },

  /** 生成简短情绪分析 */
  buildInsight(answers) {
    const mood = answers.mood || '此刻';
    const tone = MOOD_TONE[answers.mood] || { tone: '细腻而流动', image: '一封还没写完的信' };
    const filled = Object.keys(answers).filter((key) => answers[key]);
    const style = answers.style || '不限风格';
    const color = answers.color || '未指定色彩';
    const focus = answers.focus || '未指定关注事物';
    const companion = answers.companion || '未指定陪伴对象';

    return `你填写了 ${filled.length} 个维度，情绪基调偏「${tone.tone}」，像${tone.image}。推荐时把「${mood}」作为主要信号，优先匹配${style}；同时把${color}、${focus}与${companion}作为次级权重，让歌单既有情绪落点，也贴近你的生活场景。`;
  },

  /**
   * 主推荐入口：评分 → 取前 8 首 → 按 retry 轮转 → 输出 4 首
   * 即使输入简单，也保证至少 3 首结果。
   */
  run(answers, retry) {
    const scored = SONG_LIBRARY
      .map((song) => ({ song, score: this.scoreSong(song, answers) }))
      .sort((a, b) => b.score - a.score || a.song.id.localeCompare(b.song.id));

    const pool = scored.slice(0, 8).map((item) => item.song);
    const offset = pool.length ? retry % pool.length : 0;
    const rotated = pool.slice(offset).concat(pool.slice(0, offset));
    const chosen = rotated.slice(0, 4);

    return {
      source: 'rule',
      insight: this.buildInsight(answers),
      songs: chosen.map((song, index) => ({
        ...song,
        reason: this.buildReason(song, answers, index, retry),
        scene: this.buildScene(song, answers, retry)
      }))
    };
  }
};

/* ========== 4. AI 接口接入点 ==========
   【接入真实 AI 时只改这里 + app.js 顶部配置】

   1) 把 USE_REAL_AI 改为 true；
   2) 把 API_URL 改为你的后端接口地址（建议由后端保存 API Key，不要在前端暴露密钥）；
   3) 后端把用户 answers 发给大模型，要求返回如下 JSON：
      {
        "insight": "简短情绪分析",
        "songs": [
          {
            "id": "唯一标识",
            "title": "歌名",
            "artist": "歌手",
            "styles": ["流行"],
            "theme": "flower | rain | snow | animal | plant | bubble | star | firefly | note",
            "reason": "推荐理由",
            "scene": "适合场景"
          }
        ]
      }
   4) 若接口失败，会自动回退到前端规则推荐，页面不会空白。 */
const AIAdapter = {
  USE_REAL_AI: false,
  API_URL: 'https://your-domain.example/api/mood-music',
  TIMEOUT_MS: 12000,

  normalizeSong(raw, index) {
    const allowedThemes = Object.keys(SCENE_NAMES);
    const theme = allowedThemes.includes(raw.theme) ? raw.theme : 'flower';
    return {
      id: raw.id || `ai-${Date.now()}-${index}`,
      title: raw.title || '未命名歌曲',
      artist: raw.artist || '未知歌手',
      styles: Array.isArray(raw.styles) && raw.styles.length ? raw.styles : ['流行'],
      theme,
      reason: raw.reason || 'AI 认为这首歌与你的心情关键词相近。',
      scene: raw.scene || '适合在安静的时候听。'
    };
  },

  async requestRealAI(answers, retry) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.TIMEOUT_MS);

    try {
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          ...answers,
          retry,
          requirement: '至少返回 3 首歌曲，包含歌名、歌手、风格、推荐理由、适合场景，并附简短情绪分析。'
        })
      });

      if (!response.ok) throw new Error(`AI 接口返回 ${response.status}`);

      const data = await response.json();
      if (!Array.isArray(data.songs) || data.songs.length < 3) {
        throw new Error('AI 返回结果不足 3 首歌曲');
      }

      return {
        source: 'ai',
        insight: data.insight || Recommender.buildInsight(answers),
        songs: data.songs.map(this.normalizeSong)
      };
    } finally {
      clearTimeout(timer);
    }
  },

  async recommend(answers, retry) {
    if (this.USE_REAL_AI) {
      try {
        return await this.requestRealAI(answers, retry);
      } catch (error) {
        console.warn('真实 AI 接口调用失败，已回退到前端规则推荐：', error);
      }
    }

    // 模拟网络与生成耗时，让加载动画可见
    await new Promise((resolve) => setTimeout(resolve, 1100));
    return Recommender.run(answers, retry);
  }
};

/* ========== 5. UI 渲染与交互 ========== */

const UI = {
  escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  },

  showToast(message) {
    clearTimeout(State.toastTimer);
    DOM.toast.textContent = message;
    DOM.toast.classList.add('is-show');
    State.toastTimer = setTimeout(() => DOM.toast.classList.remove('is-show'), 2800);
  },

  scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 横屏五栏布局：栏目本身平铺在视口内，只需高亮并回到该栏顶部
    if (document.documentElement.clientWidth > 1180 && target.classList.contains('section')) {
      target.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      DOM.sections.forEach((section) => section.classList.toggle('is-focused', section === target));
      clearTimeout(State.focusTimer);
      State.focusTimer = setTimeout(() => {
        DOM.sections.forEach((section) => section.classList.remove('is-focused'));
      }, 1500);
      return;
    }

    DOM.sections.forEach((section) => section.classList.remove('is-focused'));
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  },

  collectAnswers() {
    return {
      mood: DOM.moodCustom.value.trim() || State.selected.mood,
      companion: DOM.companionCustom.value.trim() || State.selected.companion,
      focus: DOM.focusCustom.value.trim(),
      color: State.selected.color,
      style: State.selected.style
    };
  },

  updatePreview() {
    const answers = this.collectAnswers();
    const labels = {
      mood: '心情',
      color: '色彩',
      focus: '关注',
      companion: '陪伴',
      style: '风格'
    };

    const parts = Object.keys(labels)
      .filter((key) => answers[key])
      .map((key) => `${labels[key]}：${answers[key]}`);

    DOM.previewText.textContent = parts.length
      ? parts.join(' · ')
      : '还没有填写，先点一个心情吧。';
  },

  clearMoodError() {
    DOM.moodError.textContent = '';
    DOM.moodCustom.removeAttribute('aria-invalid');
  },

  validate(answers) {
    this.clearMoodError();

    if (!answers.mood) {
      DOM.moodError.textContent = '还没选心情呢～点一个标签，或在输入框里写写此刻的感受。';
      DOM.moodCustom.setAttribute('aria-invalid', 'true');
      const field = DOM.moodCustom.closest('.field');
      field.classList.remove('is-shaking');
      void field.offsetWidth;
      field.classList.add('is-shaking');
      DOM.moodCustom.focus();
      this.showToast('请先告诉我此刻的心情');
      return false;
    }

    return true;
  },

  setLoading(isLoading) {
    DOM.loader.hidden = !isLoading;
    DOM.submitBtn.disabled = isLoading;
    DOM.rerollBtn.disabled = isLoading || State.results.length === 0;
    DOM.resultGrid.setAttribute('aria-busy', String(isLoading));

    if (isLoading) {
      DOM.aiPanel.dataset.state = 'loading';
      DOM.aiStatus.textContent = '正在生成…';
      DOM.aiTitle.textContent = 'AI 正在拼你的心情拼图';
      DOM.aiText.textContent = '正在综合全部输入、匹配音乐风格，并生成推荐理由与适合场景。';
      DOM.insightBox.hidden = true;
      DOM.emptyResults.hidden = true;
    } else {
      DOM.aiPanel.dataset.state = State.results.length ? 'done' : 'idle';
    }
  },

  renderInsight(data, answers) {
    DOM.insightText.textContent = data.insight || Recommender.buildInsight(answers);
    DOM.summaryTags.innerHTML = '';

    const labelMap = {
      mood: '心情',
      color: '色彩',
      focus: '关注事物',
      companion: '陪伴对象',
      style: '音乐风格'
    };

    Object.keys(labelMap).forEach((key) => {
      const tag = document.createElement('span');
      const hasValue = Boolean(answers[key]);
      tag.className = `summary-tag${hasValue ? '' : ' is-empty'}`;
      tag.textContent = `${labelMap[key]}：${hasValue ? answers[key] : '未填写'}`;
      DOM.summaryTags.appendChild(tag);
    });

    DOM.aiPanel.dataset.state = 'done';
    DOM.aiTitle.textContent = `已读懂你的「${answers.mood}」`;
    DOM.aiText.textContent = data.source === 'ai'
      ? '本次结果由真实 AI 接口生成，共匹配 4 首歌曲。'
      : '本次结果由前端预设规则模拟 AI 生成，共匹配 4 首歌曲。';
    DOM.aiStatus.textContent = data.source === 'ai' ? '真实 AI 已生成' : '模拟 AI 已生成';
    DOM.insightBox.hidden = false;
  },

  renderResults(songs) {
    if (!songs || !songs.length) {
      DOM.resultGrid.innerHTML = '';
      DOM.emptyResults.hidden = false;
      DOM.rerollBtn.disabled = true;
      return;
    }

    DOM.emptyResults.hidden = true;
    DOM.rerollBtn.disabled = false;

    DOM.resultGrid.innerHTML = songs.map((song, index) => {
      const isFaved = State.favorites.some((item) => item.id === song.id);
      const styles = song.styles.map((style) => `<span class="style-tag">${this.escapeHtml(style)}</span>`).join('');
      const themeName = SCENE_NAMES[song.theme] || '飘花';

      return `
        <article class="result-card" data-theme="${this.escapeHtml(song.theme)}" data-id="${this.escapeHtml(song.id)}"
                 style="animation-delay:${index * 80}ms">
          <div class="card-top">
            <span class="card-index">${String(index + 1).padStart(2, '0')}</span>
            <span class="card-theme">${themeName}场景</span>
          </div>
          <h3 class="song-title">${this.escapeHtml(song.title)}</h3>
          <p class="song-artist">歌手：${this.escapeHtml(song.artist)}</p>
          <div class="style-tags">${styles}</div>
          <div class="reason-block">
            <span class="mini-label">推荐理由</span>
            <p>${this.escapeHtml(song.reason)}</p>
          </div>
          <div class="scene-block">
            <span class="mini-label">适合场景</span>
            <p>${this.escapeHtml(song.scene)}</p>
          </div>
          <div class="card-actions">
            <button type="button" class="card-action favorite-btn${isFaved ? ' is-faved' : ''}"
                    data-action="favorite" data-id="${this.escapeHtml(song.id)}">
              ${isFaved ? '已收藏' : '收藏这首歌'}
            </button>
            <button type="button" class="card-action" data-action="hint" data-title="${this.escapeHtml(song.title)}">
              播放提示
            </button>
          </div>
        </article>`;
    }).join('');
  },

  updateFavoriteButtons() {
    $$('.favorite-btn').forEach((button) => {
      const isFaved = State.favorites.some((item) => item.id === button.dataset.id);
      button.classList.toggle('is-faved', isFaved);
      button.textContent = isFaved ? '已收藏' : '收藏这首歌';
    });
    DOM.favoriteCount.textContent = String(State.favorites.length);
  },

  renderFavorites() {
    const count = String(State.favorites.length);
    DOM.favoriteCount.textContent = count;
    DOM.favPanelCount.textContent = count;

    const html = State.favorites.length
      ? State.favorites.map((song) => `
        <div class="favorite-item">
          <div>
            <strong>${this.escapeHtml(song.title)}</strong>
            <span>${this.escapeHtml(song.artist)} · ${this.escapeHtml((song.styles || []).join(' / '))}</span>
          </div>
          <button type="button" class="remove-fav" data-id="${this.escapeHtml(song.id)}">移除</button>
        </div>`).join('')
      : '<div class="favorite-empty">还没有收藏歌曲。<br />在结果卡片里点“收藏这首歌”吧。</div>';

    // 抽屉与横屏常驻收藏栏使用同一份内容，保持两处同步
    DOM.favoriteList.innerHTML = html;
    DOM.favPanelList.innerHTML = html;
  },

  openDrawer() {
    State.lastFocus = document.activeElement;
    DOM.drawerBackdrop.hidden = false;
    DOM.favoriteDrawer.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => DOM.favoriteDrawer.classList.add('is-open'));
    document.body.classList.add('no-scroll');
    DOM.closeDrawerBtn.focus();
  },

  closeDrawer() {
    DOM.favoriteDrawer.classList.remove('is-open');
    DOM.favoriteDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    setTimeout(() => {
      if (!DOM.favoriteDrawer.classList.contains('is-open')) DOM.drawerBackdrop.hidden = true;
    }, 320);

    if (State.lastFocus && typeof State.lastFocus.focus === 'function') State.lastFocus.focus();
  }
};

/* ========== 本地收藏存储：file:// 打开时也可用，异常时降级为内存存储 ========== */
const Storage = {
  KEY: 'bluepink_music_favorites_v1',

  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (error) {
      console.warn('读取本地收藏失败，本次使用内存存储：', error);
      return [];
    }
  },

  save(list) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(list));
    } catch (error) {
      console.warn('保存本地收藏失败，仅保留在当前页面：', error);
    }
  }
};

/* ========== 场景粒子与切换 ========== */
function createParticles() {
  const fragment = document.createDocumentFragment();
  const count = 24;

  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'particle';
    particle.style.setProperty('--left', `${((i / count) * 100 + Math.random() * 4).toFixed(2)}%`);
    particle.style.setProperty('--drift', `${(Math.random() * 120 - 60).toFixed(0)}px`);
    particle.style.setProperty('--dur', `${(10 + Math.random() * 8).toFixed(1)}s`);
    particle.style.setProperty('--delay', `${(-Math.random() * 16).toFixed(1)}s`);
    fragment.appendChild(particle);
  }

  DOM.particleLayer.appendChild(fragment);
}

function setScene(scene) {
  if (!SCENE_NAMES[scene]) return;
  State.currentScene = scene;
  DOM.particleLayer.dataset.scene = scene;
  DOM.sceneName.textContent = SCENE_NAMES[scene];

  $$('.scene-btn').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.scene === scene);
  });
}

/** 切换视觉配色：body 上的 data-palette 会覆盖 CSS 语义变量 */
function setPalette(palette) {
  if (!PALETTE_NAMES[palette]) return;
  State.currentPalette = palette;
  document.body.dataset.palette = palette;
  DOM.paletteName.textContent = PALETTE_NAMES[palette];

  $$('.palette-btn').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.palette === palette);
  });
}

/* ========== 表单交互 ========== */
function initFormEvents() {
  // 标签点选：同一组单选；填写自定义内容时清空标签，避免重复语义
  $$('.chip').forEach((button) => {
    button.addEventListener('click', () => {
      const group = button.dataset.group;
      const value = button.dataset.value;

      if (button.dataset.fill) {
        const input = document.getElementById(button.dataset.fill);
        input.value = value;
        $$(`[data-group="${group}"]`).forEach((chip) => {
          chip.classList.toggle('is-selected', chip === button);
        });
      } else {
        State.selected[group] = State.selected[group] === value ? '' : value;
        $$(`[data-group="${group}"]`).forEach((chip) => {
          chip.classList.toggle('is-selected', chip.dataset.value === State.selected[group]);
        });

        const custom = $(`[data-custom="${group}"]`);
        if (custom) custom.value = '';
      }

      if (group === 'mood') UI.clearMoodError();
      UI.updatePreview();
    });
  });

  // 自定义输入：同步预览，并清空同类标签
  $$('.custom-input').forEach((input) => {
    input.addEventListener('input', () => {
      const group = input.dataset.custom;

      if (group === 'mood' || group === 'companion') {
        State.selected[group] = '';
        $$(`[data-group="${group}"]`).forEach((chip) => chip.classList.remove('is-selected'));
      }

      if (group === 'focus') {
        $$('[data-group="focus"]').forEach((chip) => {
          chip.classList.toggle('is-selected', chip.dataset.value === input.value.trim());
        });
      }

      if (group === 'mood' && input.value.trim()) UI.clearMoodError();
      UI.updatePreview();
    });
  });

  DOM.form.addEventListener('submit', async (event) => {
    event.preventDefault();
    await runRecommendation(0);
  });

  DOM.form.addEventListener('reset', () => {
    // reset 事件触发时浏览器还未完成清空，下一帧再统一重置状态
    setTimeout(() => {
      State.selected = { mood: '', companion: '', color: '', style: '' };
      State.results = [];
      State.retry = 0;
      $$('.chip').forEach((chip) => chip.classList.remove('is-selected'));
      UI.clearMoodError();
      UI.updatePreview();
      UI.setLoading(false);
      DOM.insightBox.hidden = true;
      DOM.emptyResults.hidden = false;
      DOM.aiPanel.dataset.state = 'idle';
      DOM.aiTitle.textContent = '等你写下此刻的关键词';
      DOM.aiText.textContent = '填写完成后，系统会综合心情、色彩、关注事物、陪伴对象和音乐风格，生成情绪分析与推荐理由。';
      DOM.aiStatus.textContent = '等待输入';
      DOM.resultGrid.innerHTML = '';
      setScene('flower');
    }, 0);
  });
}

/* ========== 推荐流程 ========== */
async function runRecommendation(retry) {
  const answers = UI.collectAnswers();
  if (!UI.validate(answers)) return;

  State.retry = retry;
  UI.setLoading(true);
  UI.scrollToSection('ai');

  try {
    const data = await AIAdapter.recommend(answers, retry);
    State.results = data.songs;
    UI.renderInsight(data, answers);
    UI.renderResults(data.songs);
    UI.updateFavoriteButtons();
    setScene(data.songs[0] && data.songs[0].theme ? data.songs[0].theme : 'flower');
    UI.showToast(data.source === 'ai' ? '真实 AI 推荐已生成' : '模拟 AI 推荐已生成');
  } catch (error) {
    console.error('推荐流程出错：', error);
    DOM.emptyResults.hidden = false;
    UI.showToast('推荐暂时失败了，请稍后再试');
  } finally {
    UI.setLoading(false);
  }
}

/* ========== 收藏与结果交互 ========== */
function initResultEvents() {
  DOM.rerollBtn.addEventListener('click', () => runRecommendation(State.retry + 1));

  DOM.resultGrid.addEventListener('click', (event) => {
    const actionButton = event.target.closest('[data-action]');
    const card = event.target.closest('.result-card');

    if (actionButton && actionButton.dataset.action === 'favorite') {
      const song = State.results.find((item) => item.id === actionButton.dataset.id);
      if (!song) return;

      const index = State.favorites.findIndex((item) => item.id === song.id);
      if (index >= 0) {
        State.favorites.splice(index, 1);
        UI.showToast(`已取消收藏《${song.title}》`);
      } else {
        State.favorites.push({
          id: song.id,
          title: song.title,
          artist: song.artist,
          styles: song.styles,
          theme: song.theme
        });
        UI.showToast(`已收藏《${song.title}》`);
      }

      Storage.save(State.favorites);
      UI.renderFavorites();
      UI.updateFavoriteButtons();
      return;
    }

    if (actionButton && actionButton.dataset.action === 'hint') {
      UI.showToast(`演示页面不播放完整歌曲，可在音乐平台搜索《${actionButton.dataset.title}》。`);
      return;
    }

    if (card) setScene(card.dataset.theme);
  });

  // 键盘聚焦卡片时也切换场景
  DOM.resultGrid.addEventListener('focusin', (event) => {
    const card = event.target.closest('.result-card');
    if (card) setScene(card.dataset.theme);
  });
}

/** 移除单首收藏：抽屉与常驻面板共用 */
function handleRemoveFavorite(event) {
  const button = event.target.closest('.remove-fav');
  if (!button) return;

  State.favorites = State.favorites.filter((item) => item.id !== button.dataset.id);
  Storage.save(State.favorites);
  UI.renderFavorites();
  UI.updateFavoriteButtons();
  UI.showToast('已从收藏中移除');
}

/** 清空收藏：抽屉与常驻面板共用 */
function handleClearFavorites() {
  if (!State.favorites.length) {
    UI.showToast('收藏夹已经是空的');
    return;
  }
  if (!window.confirm('确定清空所有收藏吗？')) return;

  State.favorites = [];
  Storage.save(State.favorites);
  UI.renderFavorites();
  UI.updateFavoriteButtons();
  UI.showToast('收藏已清空');
}

function initFavoriteEvents() {
  // 横屏时顶部按钮定位到常驻收藏栏；窄屏时沿用抽屉
  DOM.favoriteBtn.addEventListener('click', () => {
    if (document.documentElement.clientWidth > 1180) {
      UI.scrollToSection('favorites');
      return;
    }
    UI.openDrawer();
  });
  DOM.closeDrawerBtn.addEventListener('click', UI.closeDrawer);
  DOM.drawerBackdrop.addEventListener('click', UI.closeDrawer);

  DOM.favoriteList.addEventListener('click', handleRemoveFavorite);
  DOM.favPanelList.addEventListener('click', handleRemoveFavorite);
  DOM.clearFavoritesBtn.addEventListener('click', handleClearFavorites);
  DOM.clearFavPanelBtn.addEventListener('click', handleClearFavorites);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && DOM.favoriteDrawer.classList.contains('is-open')) {
      UI.closeDrawer();
    }
  });
}

/* ========== 入场动画与初始化 ========== */
function initReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const items = $$('.reveal');
  items.forEach((item) => item.classList.add('reveal-armed'));

  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  items.forEach((item) => observer.observe(item));
}

/** 顶部滚动进度条：只更新一个 CSS 变量，避免频繁改布局 */
function initScrollProgress() {
  const update = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
    DOM.scrollProgress.style.setProperty('--progress', `${percent.toFixed(2)}%`);
  };

  // 横屏五栏为独立内部滚动，进度条在当前栏内计算
  const updatePanel = (section) => {
    const max = section.scrollHeight - section.clientHeight;
    const percent = max > 0 ? (section.scrollTop / max) * 100 : 0;
    DOM.scrollProgress.style.setProperty('--progress', `${percent.toFixed(2)}%`);
  };

  DOM.sections.forEach((section) => {
    section.addEventListener('scroll', () => {
      if (document.documentElement.clientWidth > 1180) updatePanel(section);
    }, { passive: true });
  });

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/** 结果卡片指针跟随：高光位置 + 轻微 3D 倾斜 */
function initPointerEffects() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const resetCard = (card) => {
    card.style.setProperty('--mx', '50%');
    card.style.setProperty('--my', '50%');
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  };

  DOM.resultGrid.addEventListener('pointermove', (event) => {
    const card = event.target.closest('.result-card');
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    card.style.setProperty('--ry', `${((px - 0.5) * 6).toFixed(2)}deg`);
    card.style.setProperty('--rx', `${((0.5 - py) * 6).toFixed(2)}deg`);
  });

  DOM.resultGrid.addEventListener('pointerout', (event) => {
    const card = event.target.closest('.result-card');
    if (card && !card.contains(event.relatedTarget)) resetCard(card);
  });
}

function init() {
  State.favorites = Storage.load();
  createParticles();
  setScene('flower');
  setPalette('sakura');
  initReveal();
  initScrollProgress();
  initPointerEffects();
  initFormEvents();
  initResultEvents();
  initFavoriteEvents();
  UI.renderFavorites();
  UI.updatePreview();

  DOM.startBtn.addEventListener('click', () => {
    UI.scrollToSection('form');
    $$('[data-group="mood"]')[0].focus();
  });

  // 导航锚点：横屏下用面板定位替代浏览器默认滚动
  $$('.site-nav a').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href').replace('#', '');
      if (document.documentElement.clientWidth > 1180 && document.getElementById(id)) {
        event.preventDefault();
        UI.scrollToSection(id);
      }
    });
  });

  $$('.scene-btn').forEach((button) => {
    button.addEventListener('click', () => setScene(button.dataset.scene));
  });

  $$('.palette-btn').forEach((button) => {
    button.addEventListener('click', () => setPalette(button.dataset.palette));
  });
}

document.addEventListener('DOMContentLoaded', init);
