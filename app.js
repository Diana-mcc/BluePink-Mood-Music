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
  musicBar: $('#musicBar'),
  musicToggle: $('#musicToggle'),
  musicTitle: $('#musicTitle'),
  musicVolume: $('#musicVolume'),
  sections: $$('main > .section')
};

// 应用全局状态：集中管理，便于后续接入真实 AI 时替换数据源
const State = {
  answers: { mood: '', color: '', focus: '', companion: '', style: '', lang: '' },
  selected: { mood: '', companion: '', color: '', style: '', lang: '' },
  results: [],
  favorites: [],
  retry: 0,
  currentScene: 'flower',
  currentPalette: 'sakura',
  toastTimer: null,
  focusTimer: null,
  lastFocus: null
};

// 场景中文名与主题对应（共 15 种可切换特效）
const SCENE_NAMES = {
  flower: '飘花',
  rain: '飘雨',
  snow: '飘雪',
  animal: '小动物',
  plant: '植物',
  bubble: '气泡',
  star: '星光',
  firefly: '流萤',
  note: '音符',
  heart: '爱心',
  leaf: '落叶',
  cloud: '云朵',
  confetti: '彩带',
  meteor: '流星',
  butterfly: '蝴蝶'
};

// 视觉配色中文名，与 HTML 中的 palette 按钮一一对应（8 套浅色系）
const PALETTE_NAMES = {
  sakura: '樱湖',
  mint: '薄荷',
  peach: '蜜桃',
  taro: '香芋',
  sky: '天云',
  lemon: '柠檬',
  lavender: '薰衣草',
  cocoa: '奶咖'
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
  '绿': ['植物'],
  '古风': ['国风'],
  '中国风': ['国风'],
  '嘻哈': ['说唱'],
  '节奏布鲁斯': ['R&B'],
  '纯音乐': ['轻音乐'],
  '钢琴': ['轻音乐'],
  '吉他': ['民谣'],
  '韩语': ['韩文'],
  '日语': ['日文'],
  '英语': ['英文']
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
  note: ['整理歌单时', '戴好耳机准备出发时', '随手记下旋律时'],
  heart: ['想给谁发一句问候时', '翻到旧照片的午后', '和喜欢的人并肩走路时'],
  leaf: ['秋天踩过落叶时', '窗边看树影摇晃时', '慢慢翻完一页书时'],
  cloud: ['躺在草地上看云时', '午后阳光正好的阳台', '什么都不用赶的周末'],
  confetti: ['和朋友们庆祝时', '演唱会散场后的余温里', '给自己一点小仪式感时'],
  meteor: ['深夜刷到一条好消息时', '旅行途中的车窗边', '许一个小小愿望时'],
  butterfly: ['初春第一次出门散步时', '路过花丛时', '心情悄悄变轻的瞬间']
};

/* ========== 2. 模拟歌曲知识库 ==========
   仅保存歌曲基础信息，不包含歌词与音频。
   真实项目中可由后端模型或音乐数据库返回同样结构。 */
const SONG_LIBRARY = [
  /* ---- 中文 · 流行 / 民谣 / R&B / 国风 / 摇滚 / 说唱 ---- */
  { id: 's01', title: '晴天', artist: '周杰伦', lang: '中文', styles: ['流行'],
    moods: ['开心', '放松'], colors: ['浅蓝'], focuses: ['雨天', '日落', '旅行'],
    companions: ['朋友', '自己'], keywords: ['期待', '回忆'], theme: 'flower' },
  { id: 's02', title: '稻香', artist: '周杰伦', lang: '中文', styles: ['流行', '民谣'],
    moods: ['放松', '治愈'], colors: ['浅蓝', '柠檬黄'], focuses: ['日落', '旅行'],
    companions: ['家人', '朋友'], keywords: ['家乡', '轻松'], theme: 'plant' },
  { id: 's03', title: '小幸运', artist: '田馥甄', lang: '中文', styles: ['流行'],
    moods: ['开心', '治愈'], colors: ['浅粉'], focuses: ['日落'],
    companions: ['恋人', '朋友'], keywords: ['温柔', '喜欢'], theme: 'heart' },
  { id: 's04', title: '像我这样的人', artist: '毛不易', lang: '中文', styles: ['流行'],
    moods: ['难过', '焦虑'], colors: ['浅蓝', '紫色'], focuses: ['咖啡'],
    companions: ['自己'], keywords: ['低落', '想哭'], theme: 'rain' },
  { id: 's05', title: '云烟成雨', artist: '房东的猫', lang: '中文', styles: ['民谣'],
    moods: ['难过', '治愈'], colors: ['浅蓝'], focuses: ['雨天', '咖啡'],
    companions: ['自己', '朋友'], keywords: ['下雨', '安静'], theme: 'rain' },
  { id: 's06', title: '成都', artist: '赵雷', lang: '中文', styles: ['民谣'],
    moods: ['放松', '难过'], colors: ['浅蓝', '奶油杏'], focuses: ['旅行', '咖啡'],
    companions: ['朋友', '自己'], keywords: ['出门', '小酒馆'], theme: 'leaf' },
  { id: 's07', title: '平凡之路', artist: '朴树', lang: '中文', styles: ['流行', '摇滚'],
    moods: ['焦虑', '放松'], colors: ['浅蓝', '紫色'], focuses: ['旅行'],
    companions: ['自己'], keywords: ['压力', '出发'], theme: 'meteor' },
  { id: 's12', title: '小半', artist: '陈粒', lang: '中文', styles: ['民谣'],
    moods: ['焦虑', '难过'], colors: ['紫色'], focuses: ['咖啡', '雨天'],
    companions: ['自己'], keywords: ['不安', '委屈'], theme: 'rain' },
  { id: 's14', title: '慢慢喜欢你', artist: '莫文蔚', lang: '中文', styles: ['流行', 'R&B'],
    moods: ['治愈', '放松'], colors: ['浅粉', '奶油杏'], focuses: ['咖啡', '日落'],
    companions: ['恋人'], keywords: ['温柔', '平静'], theme: 'heart' },
  { id: 's15', title: '红色高跟鞋', artist: '蔡健雅', lang: '中文', styles: ['流行', 'R&B'],
    moods: ['开心'], colors: ['浅粉', '紫色'], focuses: ['旅行'],
    companions: ['朋友', '恋人'], keywords: ['兴奋', '出门'], theme: 'note' },
  { id: 's16', title: '爱爱爱', artist: '方大同', lang: '中文', styles: ['R&B'],
    moods: ['开心', '放松'], colors: ['浅粉', '紫色'], focuses: ['咖啡', '日落'],
    companions: ['恋人', '朋友'], keywords: ['愉快', '期待'], theme: 'bubble' },
  { id: 's17', title: '春风吹', artist: '方大同', lang: '中文', styles: ['R&B'],
    moods: ['放松', '开心'], colors: ['浅蓝', '薄荷绿'], focuses: ['旅行', '日落'],
    companions: ['朋友', '自己'], keywords: ['轻松', '植物'], theme: 'butterfly' },
  { id: 's18', title: '雪落下的声音', artist: '陆虎', lang: '中文', styles: ['流行'],
    moods: ['难过', '治愈'], colors: ['浅蓝', '紫色'], focuses: ['雨天'],
    companions: ['自己', '恋人'], keywords: ['低落', '安静'], theme: 'snow' },
  { id: 's19', title: '小跳蛙', artist: '青蛙乐队', lang: '中文', styles: ['流行'],
    moods: ['开心'], colors: ['浅蓝', '浅粉', '柠檬黄'], focuses: ['旅行'],
    companions: ['朋友', '家人'], keywords: ['猫', '小狗', '兴奋'], theme: 'animal' },
  { id: 's20', title: '光阴的故事', artist: '罗大佑', lang: '中文', styles: ['民谣'],
    moods: ['治愈', '放松'], colors: ['浅蓝', '奶油杏'], focuses: ['日落'],
    companions: ['家人', '朋友'], keywords: ['回忆', '温暖'], theme: 'firefly' },
  { id: 's21', title: '起风了', artist: '买辣椒也用券', lang: '中文', styles: ['流行'],
    moods: ['难过', '治愈'], colors: ['浅蓝', '奶油杏'], focuses: ['日落', '旅行'],
    companions: ['自己', '朋友'], keywords: ['回忆', '安静'], theme: 'leaf' },
  { id: 's22', title: '光年之外', artist: '邓紫棋', lang: '中文', styles: ['流行'],
    moods: ['开心', '焦虑'], colors: ['紫色', '浅蓝'], focuses: ['旅行'],
    companions: ['恋人', '自己'], keywords: ['出发', '期待'], theme: 'meteor' },
  { id: 's23', title: '兰亭序', artist: '周杰伦', lang: '中文', styles: ['国风', '流行'],
    moods: ['放松', '治愈'], colors: ['浅蓝', '奶油杏'], focuses: ['咖啡', '日落'],
    companions: ['自己', '家人'], keywords: ['古风', '安静'], theme: 'cloud' },
  { id: 's24', title: '大鱼', artist: '周深', lang: '中文', styles: ['国风', '流行'],
    moods: ['治愈', '难过'], colors: ['浅蓝', '紫色'], focuses: ['雨天'],
    companions: ['自己'], keywords: ['古风', '温柔'], theme: 'butterfly' },
  { id: 's25', title: '说好不哭', artist: '周杰伦 / 五月天阿信', lang: '中文', styles: ['流行'],
    moods: ['难过'], colors: ['浅蓝'], focuses: ['雨天', '咖啡'],
    companions: ['自己', '恋人'], keywords: ['低落', '委屈'], theme: 'rain' },
  { id: 's26', title: '倔强', artist: '五月天', lang: '中文', styles: ['摇滚', '流行'],
    moods: ['焦虑', '开心'], colors: ['浅蓝', '柠檬黄'], focuses: ['旅行'],
    companions: ['朋友', '自己'], keywords: ['压力', '出发'], theme: 'confetti' },
  { id: 's27', title: '海阔天空', artist: 'Beyond', lang: '中文', styles: ['摇滚'],
    moods: ['焦虑', '治愈'], colors: ['浅蓝'], focuses: ['旅行'],
    companions: ['朋友', '自己'], keywords: ['压力', '自由'], theme: 'star' },
  { id: 's28', title: '夜空中最亮的星', artist: '逃跑计划', lang: '中文', styles: ['摇滚', '流行'],
    moods: ['焦虑', '治愈'], colors: ['紫色', '浅蓝'], focuses: ['旅行'],
    companions: ['朋友', '自己'], keywords: ['不安', '希望'], theme: 'meteor' },
  { id: 's29', title: '陪你度过漫长岁月', artist: '陈奕迅', lang: '中文', styles: ['流行'],
    moods: ['治愈', '放松'], colors: ['浅粉', '奶油杏'], focuses: ['日落'],
    companions: ['恋人', '家人'], keywords: ['温暖', '陪伴'], theme: 'heart' },
  { id: 's30', title: '那些花儿', artist: '朴树', lang: '中文', styles: ['民谣'],
    moods: ['难过', '治愈'], colors: ['浅蓝', '奶油杏'], focuses: ['日落'],
    companions: ['朋友', '自己'], keywords: ['回忆', '温柔'], theme: 'leaf' },
  { id: 's31', title: '一荤一素', artist: '毛不易', lang: '中文', styles: ['流行', '民谣'],
    moods: ['治愈', '难过'], colors: ['奶油杏', '浅粉'], focuses: ['咖啡'],
    companions: ['家人', '自己'], keywords: ['温暖', '想家'], theme: 'cloud' },
  { id: 's32', title: '目不转睛', artist: '王以太', lang: '中文', styles: ['说唱', 'R&B'],
    moods: ['开心', '放松'], colors: ['浅粉', '紫色'], focuses: ['咖啡', '日落'],
    companions: ['朋友', '恋人'], keywords: ['愉快', '喜欢'], theme: 'bubble' },
  { id: 's33', title: '星球坠落', artist: '艾热 / 李佳隆', lang: '中文', styles: ['说唱'],
    moods: ['开心', '治愈'], colors: ['紫色', '浅蓝'], focuses: ['日落'],
    companions: ['恋人', '朋友'], keywords: ['期待', '喜欢'], theme: 'meteor' },

  /* ---- 轻音乐 / 古典 / 爵士 / 蓝调（纯音乐与器乐） ---- */
  { id: 's08', title: '夜的钢琴曲五', artist: '石进', lang: '纯音乐', styles: ['轻音乐'],
    moods: ['焦虑', '放松', '难过'], colors: ['浅蓝', '紫色'], focuses: ['雨天', '咖啡'],
    companions: ['自己'], keywords: ['安静', '平静'], theme: 'rain' },
  { id: 's09', title: '卡农（钢琴版）', artist: '帕赫贝尔', lang: '纯音乐', styles: ['古典', '轻音乐'],
    moods: ['治愈', '放松'], colors: ['浅粉', '浅蓝'], focuses: ['日落'],
    companions: ['家人', '恋人'], keywords: ['温暖', '温柔'], theme: 'flower' },
  { id: 's10', title: 'Kiss The Rain', artist: 'Yiruma', lang: '纯音乐', styles: ['轻音乐', '古典'],
    moods: ['难过', '焦虑', '治愈'], colors: ['浅蓝'], focuses: ['雨天'],
    companions: ['自己'], keywords: ['下雨', '低落'], theme: 'rain' },
  { id: 's34', title: '天空之城', artist: '久石让', lang: '纯音乐', styles: ['轻音乐', '古典'],
    moods: ['治愈', '放松', '难过'], colors: ['浅蓝', '浅粉'], focuses: ['日落', '旅行'],
    companions: ['自己', '家人'], keywords: ['安静', '回忆'], theme: 'cloud' },
  { id: 's35', title: 'Summer', artist: '久石让', lang: '纯音乐', styles: ['轻音乐', '古典'],
    moods: ['开心', '治愈'], colors: ['薄荷绿', '柠檬黄'], focuses: ['旅行'],
    companions: ['朋友', '家人'], keywords: ['轻松', '夏天'], theme: 'butterfly' },
  { id: 's36', title: '月光奏鸣曲', artist: '贝多芬', lang: '纯音乐', styles: ['古典'],
    moods: ['焦虑', '放松'], colors: ['浅蓝', '紫色'], focuses: ['雨天'],
    companions: ['自己'], keywords: ['安静', '平静'], theme: 'snow' },
  { id: 's37', title: '夜曲 Op.9 No.2', artist: '肖邦', lang: '纯音乐', styles: ['古典', '轻音乐'],
    moods: ['放松', '治愈'], colors: ['浅粉', '紫色'], focuses: ['雨天', '咖啡'],
    companions: ['自己', '恋人'], keywords: ['温柔', '安静'], theme: 'star' },
  { id: 's38', title: 'River Flows In You', artist: 'Yiruma', lang: '纯音乐', styles: ['轻音乐'],
    moods: ['治愈', '难过'], colors: ['浅蓝', '浅粉'], focuses: ['咖啡', '日落'],
    companions: ['自己', '恋人'], keywords: ['温柔', '平静'], theme: 'flower' },
  { id: 's39', title: 'Don’t Know Why', artist: 'Norah Jones', lang: '英文', styles: ['爵士', '蓝调'],
    moods: ['放松', '治愈'], colors: ['奶油杏', '浅蓝'], focuses: ['咖啡', '雨天'],
    companions: ['自己', '朋友'], keywords: ['安静', '慵懒'], theme: 'cloud' },
  { id: 's40', title: 'So What', artist: 'Miles Davis', lang: '英文', styles: ['爵士'],
    moods: ['放松'], colors: ['奶油杏', '紫色'], focuses: ['咖啡'],
    companions: ['自己'], keywords: ['慵懒', '平静'], theme: 'note' },
  { id: 's41', title: 'What a Wonderful World', artist: 'Louis Armstrong', lang: '英文', styles: ['爵士', '蓝调'],
    moods: ['治愈', '放松'], colors: ['浅蓝', '奶油杏'], focuses: ['日落'],
    companions: ['家人', '自己'], keywords: ['温暖', '温柔'], theme: 'butterfly' },
  { id: 's42', title: 'The Thrill Is Gone', artist: 'B.B. King', lang: '英文', styles: ['蓝调'],
    moods: ['难过', '放松'], colors: ['紫色', '奶油杏'], focuses: ['咖啡', '雨天'],
    companions: ['自己'], keywords: ['低落', '慵懒'], theme: 'rain' },

  /* ---- 英文 · 流行 / 摇滚 / 电子 / R&B / 说唱 ---- */
  { id: 's11', title: 'Lover', artist: 'Taylor Swift', lang: '英文', styles: ['流行'],
    moods: ['开心', '治愈'], colors: ['浅粉'], focuses: ['日落', '旅行'],
    companions: ['恋人'], keywords: ['喜欢', '温柔'], theme: 'heart' },
  { id: 's13', title: 'Can’t Help Falling in Love', artist: 'Elvis Presley', lang: '英文', styles: ['R&B', '流行'],
    moods: ['治愈', '放松'], colors: ['浅粉', '奶油杏'], focuses: ['日落'],
    companions: ['恋人', '家人'], keywords: ['温暖', '喜欢'], theme: 'star' },
  { id: 's43', title: 'Blinding Lights', artist: 'The Weeknd', lang: '英文', styles: ['流行', '电子'],
    moods: ['开心'], colors: ['紫色', '浅粉'], focuses: ['旅行'],
    companions: ['朋友'], keywords: ['兴奋', '出门'], theme: 'confetti' },
  { id: 's44', title: 'As It Was', artist: 'Harry Styles', lang: '英文', styles: ['流行'],
    moods: ['开心', '放松'], colors: ['浅粉'], focuses: ['旅行'],
    companions: ['朋友', '自己'], keywords: ['轻松', '期待'], theme: 'bubble' },
  { id: 's45', title: 'ocean eyes', artist: 'Billie Eilish', lang: '英文', styles: ['流行'],
    moods: ['难过', '治愈'], colors: ['浅蓝'], focuses: ['雨天'],
    companions: ['自己'], keywords: ['低落', '安静'], theme: 'rain' },
  { id: 's46', title: 'Perfect', artist: 'Ed Sheeran', lang: '英文', styles: ['流行'],
    moods: ['治愈', '开心'], colors: ['浅粉', '奶油杏'], focuses: ['日落'],
    companions: ['恋人'], keywords: ['喜欢', '温暖'], theme: 'heart' },
  { id: 's47', title: 'Yellow', artist: 'Coldplay', lang: '英文', styles: ['摇滚', '流行'],
    moods: ['治愈', '放松'], colors: ['柠檬黄', '浅蓝'], focuses: ['日落', '旅行'],
    companions: ['恋人', '朋友'], keywords: ['温暖', '希望'], theme: 'star' },
  { id: 's48', title: 'Levitating', artist: 'Dua Lipa', lang: '英文', styles: ['流行', '电子'],
    moods: ['开心'], colors: ['浅粉', '紫色'], focuses: ['旅行'],
    companions: ['朋友'], keywords: ['兴奋', '愉快'], theme: 'confetti' },
  { id: 's49', title: 'Let It Be', artist: 'The Beatles', lang: '英文', styles: ['摇滚'],
    moods: ['治愈', '焦虑'], colors: ['浅蓝', '奶油杏'], focuses: ['雨天'],
    companions: ['自己', '家人'], keywords: ['安慰', '平静'], theme: 'flower' },
  { id: 's50', title: 'Someone Like You', artist: 'Adele', lang: '英文', styles: ['流行', '蓝调'],
    moods: ['难过'], colors: ['浅蓝', '紫色'], focuses: ['雨天', '咖啡'],
    companions: ['自己'], keywords: ['低落', '想哭'], theme: 'rain' },
  { id: 's51', title: 'Get Lucky', artist: 'Daft Punk', lang: '英文', styles: ['电子', '蓝调'],
    moods: ['开心', '放松'], colors: ['浅粉', '柠檬黄'], focuses: ['旅行', '咖啡'],
    companions: ['朋友', '恋人'], keywords: ['兴奋', '愉快'], theme: 'bubble' },
  { id: 's52', title: 'Lose Yourself', artist: 'Eminem', lang: '英文', styles: ['说唱'],
    moods: ['焦虑', '开心'], colors: ['紫色'], focuses: ['旅行'],
    companions: ['自己'], keywords: ['压力', '出发'], theme: 'meteor' },

  /* ---- 韩文 · K-Pop / 抒情 / R&B ---- */
  { id: 's53', title: 'Love wins all', artist: 'IU（李知恩）', lang: '韩文', styles: ['流行'],
    moods: ['治愈', '难过'], colors: ['浅粉', '浅蓝'], focuses: ['日落'],
    companions: ['恋人', '自己'], keywords: ['温暖', '喜欢'], theme: 'heart' },
  { id: 's54', title: 'Spring Day', artist: 'BTS', lang: '韩文', styles: ['流行'],
    moods: ['难过', '治愈'], colors: ['浅蓝', '薄荷绿'], focuses: ['雨天', '旅行'],
    companions: ['朋友', '自己'], keywords: ['回忆', '安慰'], theme: 'leaf' },
  { id: 's55', title: 'How You Like That', artist: 'BLACKPINK', lang: '韩文', styles: ['流行', '电子'],
    moods: ['开心'], colors: ['紫色', '浅粉'], focuses: ['旅行'],
    companions: ['朋友'], keywords: ['兴奋', '出门'], theme: 'confetti' },
  { id: 's56', title: 'Hype Boy', artist: 'NewJeans', lang: '韩文', styles: ['流行', 'R&B'],
    moods: ['开心', '放松'], colors: ['浅粉', '奶油杏'], focuses: ['咖啡'],
    companions: ['朋友', '恋人'], keywords: ['愉快', '期待'], theme: 'bubble' },
  { id: 's57', title: '咆哮（Growl）', artist: 'EXO', lang: '韩文', styles: ['流行', 'R&B'],
    moods: ['开心'], colors: ['紫色'], focuses: ['旅行'],
    companions: ['朋友'], keywords: ['兴奋', '活力'], theme: 'note' },
  { id: 's58', title: 'Palette', artist: 'IU（李知恩）', lang: '韩文', styles: ['流行', 'R&B'],
    moods: ['开心', '放松'], colors: ['浅粉', '柠檬黄'], focuses: ['咖啡', '日落'],
    companions: ['自己', '朋友'], keywords: ['轻松', '喜欢'], theme: 'flower' },
  { id: 's59', title: '野生花', artist: '朴孝信', lang: '韩文', styles: ['流行'],
    moods: ['难过', '治愈'], colors: ['浅蓝', '紫色'], focuses: ['雨天'],
    companions: ['自己'], keywords: ['低落', '安慰'], theme: 'snow' },
  { id: 's60', title: 'Queencard', artist: '(G)I-DLE', lang: '韩文', styles: ['流行'],
    moods: ['开心'], colors: ['浅粉', '紫色'], focuses: ['旅行'],
    companions: ['朋友'], keywords: ['兴奋', '自信'], theme: 'confetti' },

  /* ---- 日文 · J-Pop / City Pop / 动画 OST ---- */
  { id: 's61', title: '夜に駆ける（向夜晚奔去）', artist: 'YOASOBI', lang: '日文', styles: ['流行', '电子'],
    moods: ['焦虑', '开心'], colors: ['紫色', '浅蓝'], focuses: ['旅行'],
    companions: ['自己', '朋友'], keywords: ['出发', '期待'], theme: 'meteor' },
  { id: 's62', title: 'Lemon', artist: '米津玄師', lang: '日文', styles: ['流行'],
    moods: ['难过', '治愈'], colors: ['柠檬黄', '浅蓝'], focuses: ['雨天'],
    companions: ['自己'], keywords: ['低落', '回忆'], theme: 'rain' },
  { id: 's63', title: 'Pretender', artist: 'Official髭男dism', lang: '日文', styles: ['流行', 'R&B'],
    moods: ['难过', '治愈'], colors: ['浅蓝', '浅粉'], focuses: ['日落'],
    companions: ['自己', '恋人'], keywords: ['委屈', '温柔'], theme: 'heart' },
  { id: 's64', title: 'First Love', artist: '宇多田光', lang: '日文', styles: ['流行', 'R&B'],
    moods: ['难过', '治愈'], colors: ['浅蓝'], focuses: ['雨天', '咖啡'],
    companions: ['自己', '恋人'], keywords: ['回忆', '安静'], theme: 'snow' },
  { id: 's65', title: 'Plastic Love', artist: '竹内玛莉亚', lang: '日文', styles: ['City Pop'],
    moods: ['放松', '开心'], colors: ['浅粉', '紫色'], focuses: ['咖啡', '日落'],
    companions: ['自己', '朋友'], keywords: ['慵懒', '夜晚'], theme: 'bubble' },
  { id: 's66', title: 'Ride On Time', artist: '山下达郎', lang: '日文', styles: ['City Pop'],
    moods: ['开心', '放松'], colors: ['浅蓝', '薄荷绿'], focuses: ['旅行', '日落'],
    companions: ['朋友', '恋人'], keywords: ['出发', '愉快'], theme: 'cloud' },
  { id: 's67', title: 'Sparkle', artist: '山下达郎', lang: '日文', styles: ['City Pop'],
    moods: ['治愈', '开心'], colors: ['浅粉', '柠檬黄'], focuses: ['日落'],
    companions: ['恋人', '自己'], keywords: ['喜欢', '温柔'], theme: 'star' },
  { id: 's68', title: '茜色の夕日', artist: '富士纤维', lang: '日文', styles: ['摇滚', '民谣'],
    moods: ['治愈', '难过'], colors: ['奶油杏', '浅粉'], focuses: ['日落'],
    companions: ['家人', '自己'], keywords: ['回忆', '温暖'], theme: 'leaf' }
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
      const songTags = Array.isArray(song[songKey]) ? song[songKey] : [song[songKey]].filter(Boolean);
      const hit = tags.some((tag) => songTags.some((item) => item.includes(tag) || tag.includes(item)));
      if (hit) score += weight;
    };

    match('mood', 'moods', 5);
    match('style', 'styles', 4);
    match('lang', 'lang', 3.5);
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
    const lang = answers.lang ? `${answers.lang}歌曲` : '多语种混搭';
    const color = answers.color || '未指定色彩';
    const focus = answers.focus || '未指定关注事物';
    const companion = answers.companion || '未指定陪伴对象';

    return `你填写了 ${filled.length} 个维度，情绪基调偏「${tone.tone}」，像${tone.image}。推荐时把「${mood}」作为主要信号，优先匹配${style}与${lang}；同时把${color}、${focus}与${companion}作为次级权重，让歌单既有情绪落点，也贴近你的生活场景。`;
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
            "lang": "中文 | 英文 | 韩文 | 日文 | 纯音乐",
            "styles": ["流行"],
            "theme": "flower | rain | snow | animal | plant | bubble | star | firefly | note | heart | leaf | cloud | confetti | meteor | butterfly",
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
      lang: raw.lang || '中文',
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
      style: State.selected.style,
      lang: State.selected.lang
    };
  },

  updatePreview() {
    const answers = this.collectAnswers();
    const labels = {
      mood: '心情',
      color: '色彩',
      focus: '关注',
      companion: '陪伴',
      style: '风格',
      lang: '语种'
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
      const lang = song.lang || '中文';
      const coverGlyph = lang === '纯音乐' ? '♫' : (lang === '韩文' ? '♡' : (lang === '日文' ? '✿' : '♪'));

      return `
        <article class="result-card" data-theme="${this.escapeHtml(song.theme)}" data-id="${this.escapeHtml(song.id)}"
                 style="animation-delay:${index * 80}ms">
          <div class="track-head">
            <div class="track-cover" aria-hidden="true"><span>${coverGlyph}</span></div>
            <div class="track-head-meta">
              <div class="track-badges">
                <span class="lang-badge">${this.escapeHtml(lang)}</span>
                <span class="card-theme">${themeName}场景</span>
              </div>
              <span class="track-index">TRACK ${String(index + 1).padStart(2, '0')}</span>
            </div>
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
              ${isFaved ? '♥ 已收藏' : '♡ 收藏这首歌'}
            </button>
            <button type="button" class="card-action" data-action="hint" data-title="${this.escapeHtml(song.title)}">
              ▶ 播放提示
            </button>
          </div>
        </article>`;
    }).join('');
  },

  updateFavoriteButtons() {
    $$('.favorite-btn').forEach((button) => {
      const isFaved = State.favorites.some((item) => item.id === button.dataset.id);
      button.classList.toggle('is-faved', isFaved);
      button.textContent = isFaved ? '♥ 已收藏' : '♡ 收藏这首歌';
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
            <span>${this.escapeHtml(song.artist)} · ${this.escapeHtml(song.lang || '中文')} · ${this.escapeHtml((song.styles || []).join(' / '))}</span>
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

/* ========== 氛围配乐引擎（Web Audio 程序化合成，无版权风险）==========
   不加载任何外部音频文件，实时用振荡器合成柔和和弦与琶音。
   浏览器自动播放策略要求用户点击后才可发声，因此默认关闭、点击顶部按钮开启。 */
const AmbientAudio = {
  ctx: null,
  master: null,
  arpTimer: null,
  chordTimer: null,
  playing: false,
  volume: 0.45,
  palette: 'sakura',
  chordIndex: 0,
  arpIndex: 0,

  // 每套配色对应一种调式与和弦走向，切换配色时氛围音色随之变化
  MOODS: {
    sakura:   { title: '樱湖 · 晨光和弦', root: 60, scale: [0, 2, 4, 7, 9, 12, 14, 16, 19] },
    mint:     { title: '薄荷 · 清风和弦', root: 62, scale: [0, 2, 4, 7, 9, 12, 14, 16, 19] },
    peach:    { title: '蜜桃 · 暖阳和弦', root: 65, scale: [0, 2, 4, 7, 9, 12, 14, 16, 19] },
    taro:     { title: '香芋 · 暮色和弦', root: 57, scale: [0, 3, 5, 7, 10, 12, 15, 17, 19] },
    sky:      { title: '天云 · 晴空和弦', root: 64, scale: [0, 2, 4, 7, 9, 12, 14, 16, 19] },
    lemon:    { title: '柠檬 · 气泡和弦', root: 67, scale: [0, 2, 4, 7, 9, 12, 14, 16, 19] },
    lavender: { title: '薰衣草 · 星夜和弦', root: 59, scale: [0, 3, 5, 7, 10, 12, 15, 17, 19] },
    cocoa:    { title: '奶咖 · 午后和弦', root: 60, scale: [0, 3, 5, 7, 10, 12, 15, 17, 19] }
  },

  CHORDS: [[0, 2, 4], [2, 4, 6], [4, 6, 8], [1, 3, 5]],

  // MIDI 音高转频率
  freq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  },

  // 当前调式下某个音阶序号对应的频率（可加八度偏移）
  noteAt(degree, octaveShift = 0) {
    const mood = this.MOODS[this.palette] || this.MOODS.sakura;
    const semi = mood.scale[degree % mood.scale.length] + Math.floor(degree / mood.scale.length) * 12;
    return this.freq(mood.root + semi + octaveShift * 12);
  },

  applyVolume() {
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.volume * 0.5, this.ctx.currentTime, 0.12);
    }
  },

  // 柔和和弦垫：三个正弦/三角波经低通滤波，带缓慢淡入淡出
  playChord() {
    if (!this.playing || !this.ctx) return;
    const now = this.ctx.currentTime;
    const chord = this.CHORDS[this.chordIndex % this.CHORDS.length];
    this.chordIndex += 1;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 880;
    filter.Q.value = 0.6;
    filter.connect(this.master);

    chord.forEach((degree, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = this.noteAt(degree, i === 0 ? -1 : 0);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.042, now + 1.2);
      gain.gain.setValueAtTime(0.042, now + 4.8);
      gain.gain.linearRampToValueAtTime(0, now + 6.6);
      osc.connect(gain).connect(filter);
      osc.start(now);
      osc.stop(now + 6.8);
    });
  },

  // 轻柔琶音：每拍一个高八度单音，像风铃一样点缀
  playArp() {
    if (!this.playing || !this.ctx) return;
    const now = this.ctx.currentTime;
    const chord = this.CHORDS[(this.chordIndex - 1 + this.CHORDS.length) % this.CHORDS.length];
    const degree = chord[this.arpIndex % chord.length] + (this.arpIndex % 2 ? 5 : 0);
    this.arpIndex += 1;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = this.noteAt(degree, 1);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.03, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 1.1);
  },

  syncUI() {
    DOM.musicBar.classList.toggle('is-playing', this.playing);
    DOM.musicToggle.setAttribute('aria-pressed', String(this.playing));
    DOM.musicToggle.setAttribute('aria-label', this.playing ? '暂停氛围配乐' : '开启氛围配乐');
    const mood = this.MOODS[this.palette] || this.MOODS.sakura;
    DOM.musicTitle.textContent = this.playing ? mood.title : '氛围配乐 · 待开启';
  },

  start() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      UI.showToast('当前浏览器不支持氛围配乐');
      return;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
    }
    this.ctx.resume();
    this.playing = true;
    this.chordIndex = 0;
    this.arpIndex = 0;
    this.applyVolume();
    this.playChord();
    clearInterval(this.chordTimer);
    clearInterval(this.arpTimer);
    this.chordTimer = setInterval(() => this.playChord(), 6000);
    this.arpTimer = setInterval(() => this.playArp(), 1150);
    this.syncUI();
  },

  stop() {
    this.playing = false;
    clearInterval(this.chordTimer);
    clearInterval(this.arpTimer);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
    }
    this.syncUI();
  },

  toggle() {
    if (this.playing) this.stop();
    else this.start();
  },

  // 配色切换时同步氛围音色；若正在播放则立刻换调
  setPalette(palette) {
    this.palette = this.MOODS[palette] ? palette : 'sakura';
    if (this.playing) {
      this.chordIndex = 0;
      this.playChord();
    }
    this.syncUI();
  }
};

function initMusicEvents() {
  DOM.musicToggle.addEventListener('click', () => AmbientAudio.toggle());
  DOM.musicVolume.addEventListener('input', (event) => {
    AmbientAudio.volume = Number(event.target.value) / 100;
    AmbientAudio.applyVolume();
  });
}

/* ========== 场景粒子与切换 ========== */
function createParticles() {
  const fragment = document.createDocumentFragment();
  const count = 44;

  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'particle';
    particle.style.setProperty('--left', `${((i / count) * 100 + Math.random() * 3).toFixed(2)}%`);
    particle.style.setProperty('--drift', `${(Math.random() * 160 - 80).toFixed(0)}px`);
    particle.style.setProperty('--dur', `${(9 + Math.random() * 8).toFixed(1)}s`);
    particle.style.setProperty('--delay', `${(-Math.random() * 16).toFixed(1)}s`);
    // 用 scale 做尺寸随机，让同类粒子更有层次
    particle.style.setProperty('--p-scale', `${(0.8 + Math.random() * 0.55).toFixed(2)}`);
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

  // 切换配色时同步氛围配乐的调式
  if (typeof AmbientAudio !== 'undefined') AmbientAudio.setPalette(palette);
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
  initMusicEvents();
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
