const form = document.querySelector('#fortune-form');
const chartPlaceholder = document.querySelector('#chart-placeholder');
const chartView = document.querySelector('#chart-view');
const reportPlaceholder = document.querySelector('#report-placeholder');
const loadingState = document.querySelector('#loading-state');
const reportCard = document.querySelector('#report-card');
const chartSvg = document.querySelector('#chart-svg');
const chipList = document.querySelector('#chip-list');
const interpretBtn = document.querySelector('#interpret-btn');
const profileName = document.querySelector('#profile-name');
const profileHouse = document.querySelector('#profile-house');
const profileTheme = document.querySelector('#profile-theme');
const reportTitle = document.querySelector('#report-title');
const reportSubtitle = document.querySelector('#report-subtitle');
const reportSections = document.querySelector('#report-sections');

let currentProfile = null;
let loadingTimer = null;

const zodiacs = ['白羊', '金牛', '双子', '巨蟹', '狮子', '处女', '天秤', '天蝎', '射手', '摩羯', '水瓶', '双鱼'];
const houses = ['命宫', '财帛宫', '兄弟宫', '田宅宫', '官禄宫', '迁移宫', '福德宫', '夫妻宫', '疾厄宫', '子女宫', '交友宫', '父母宫'];
const keywords = ['感知力强', '行动果决', '审美细腻', '表达有锋芒', '情绪深海型', '耐力稳定', '关系洞察', '创造力饱满', '节奏精准', '野心内敛', '灵感涌动', '边界清晰'];

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const profile = buildProfile({
    name: formData.get('name')?.toString().trim(),
    birthplace: formData.get('birthplace')?.toString().trim(),
    birthdate: formData.get('birthdate')?.toString(),
    birthtime: formData.get('birthtime')?.toString()
  });

  currentProfile = profile;
  renderChart(profile);
  resetReport();
});

interpretBtn.addEventListener('click', () => {
  if (!currentProfile) {
    return;
  }

  reportPlaceholder.classList.add('hidden');
  reportCard.classList.add('hidden');
  loadingState.classList.remove('hidden');
  interpretBtn.disabled = true;
  interpretBtn.style.opacity = '0.6';
  interpretBtn.textContent = '解读中...';

  window.clearTimeout(loadingTimer);
  loadingTimer = window.setTimeout(() => {
    renderReport(currentProfile);
    loadingState.classList.add('hidden');
    reportCard.classList.remove('hidden');
    interpretBtn.disabled = false;
    interpretBtn.style.opacity = '1';
    interpretBtn.textContent = '重新生成解读';
  }, 2400);
});

function buildProfile({ name, birthplace, birthdate, birthtime }) {
  const seed = `${name}${birthplace}${birthdate}${birthtime}`;
  const numericSeed = [...seed].reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 1), 0);
  const date = new Date(birthdate);
  const zodiacIndex = date.getMonth() % zodiacs.length;
  const houseIndex = numericSeed % houses.length;
  const themeIndex = Math.floor(numericSeed / 7) % keywords.length;
  const accentIndex = Math.floor(numericSeed / 11) % keywords.length;

  return {
    name,
    birthplace,
    birthdate,
    birthtime,
    zodiac: zodiacs[zodiacIndex],
    house: houses[houseIndex],
    theme: keywords[themeIndex],
    accent: keywords[accentIndex],
    score: 68 + (numericSeed % 29),
    seed: numericSeed
  };
}

function renderChart(profile) {
  chartPlaceholder.classList.add('hidden');
  chartView.classList.remove('hidden');

  profileName.textContent = profile.name;
  profileHouse.textContent = `${profile.zodiac} / ${profile.house}`;
  profileTheme.textContent = `${profile.theme} / ${profile.accent}`;

  chartSvg.innerHTML = buildChartMarkup(profile.seed);
  chipList.innerHTML = '';

  [profile.zodiac, profile.house, profile.theme, profile.accent, `${profile.birthplace}气场`, `能量指数 ${profile.score}`]
    .forEach((item) => {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = item;
      chipList.appendChild(chip);
    });
}

function buildChartMarkup(seed) {
  const center = 220;
  const outerRadius = 172;
  const innerRadius = 128;
  const points = Array.from({ length: 12 }, (_, index) => {
    const angle = ((360 / 12) * index - 90) * (Math.PI / 180);
    return {
      x: center + Math.cos(angle) * outerRadius,
      y: center + Math.sin(angle) * outerRadius,
      innerX: center + Math.cos(angle) * innerRadius,
      innerY: center + Math.sin(angle) * innerRadius
    };
  });

  const lines = points
    .map((point) => `<line x1="${center}" y1="${center}" x2="${point.x}" y2="${point.y}" stroke="rgba(255,255,255,0.12)" stroke-width="1" />`)
    .join('');

  const labels = points
    .map((point, index) => `<text x="${point.innerX}" y="${point.innerY}" fill="rgba(244,236,222,0.88)" font-size="13" text-anchor="middle" dominant-baseline="middle">${houses[index].replace('宫', '')}</text>`)
    .join('');

  const planetDots = Array.from({ length: 8 }, (_, index) => {
    const angle = (((seed % 360) + index * 41) - 90) * (Math.PI / 180);
    const radius = 72 + ((seed + index * 19) % 72);
    const x = center + Math.cos(angle) * radius;
    const y = center + Math.sin(angle) * radius;
    const colors = ['#edc97c', '#7fd9d4', '#d48da7', '#f4ecde'];
    const color = colors[index % colors.length];
    return `<circle cx="${x}" cy="${y}" r="${index % 3 === 0 ? 6 : 4.5}" fill="${color}">
      <animate attributeName="r" values="${index % 3 === 0 ? '5.5;7;5.5' : '4;5;4'}" dur="${2.8 + index * 0.22}s" repeatCount="indefinite" />
    </circle>`;
  }).join('');

  return `
    <circle cx="${center}" cy="${center}" r="${outerRadius}" fill="none" stroke="rgba(237,201,124,0.35)" stroke-width="2" />
    <circle cx="${center}" cy="${center}" r="${innerRadius}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" />
    <circle cx="${center}" cy="${center}" r="58" fill="rgba(237,201,124,0.08)" stroke="rgba(237,201,124,0.25)" stroke-width="1" />
    ${lines}
    ${labels}
    ${planetDots}
    <text x="${center}" y="${center - 6}" fill="#edc97c" font-size="18" text-anchor="middle">命盘核心</text>
    <text x="${center}" y="${center + 20}" fill="rgba(244,236,222,0.8)" font-size="13" text-anchor="middle">Seed ${seed}</text>
  `;
}

function resetReport() {
  window.clearTimeout(loadingTimer);
  reportSections.innerHTML = '';
  reportCard.classList.add('hidden');
  loadingState.classList.add('hidden');
  reportPlaceholder.classList.remove('hidden');
  interpretBtn.disabled = false;
  interpretBtn.style.opacity = '1';
  interpretBtn.textContent = '调用大模型解读';
}

function renderReport(profile) {
  reportTitle.textContent = `${profile.name} 的命盘解读`;
  reportSubtitle.textContent = `${profile.birthplace} · ${profile.birthdate} · ${profile.birthtime}`;

  const sections = [
    {
      title: '总体气质',
      content: `${profile.name} 的盘面呈现出 ${profile.theme} 与 ${profile.accent} 的双重结构。外在给人的第一感受偏 ${profile.zodiac} 型，反应快、感受强，但真正的驱动力来自 ${profile.house} 对稳定秩序与长期目标的要求。`
    },
    {
      title: '关系与情绪',
      content: `这类盘面在关系里通常不是慢热，而是先感知氛围，再决定是否深入。你会对“不真诚”异常敏感，因此适合与节奏明确、边界清晰的人协作或相处。情绪起伏并不一定外露，但内在处理强度很高。`
    },
    {
      title: '事业与行动建议',
      content: `命盘里的能量指数落在 ${profile.score}，说明当前阶段适合推进个人表达、审美相关输出、咨询服务或需要洞察力的工作。行动策略上不宜一次铺得太开，建议把目标拆成三段节奏：先建立样本，再放大反馈，最后形成稳定产品。`
    },
    {
      title: '下一阶段提醒',
      content: `未来一段时间的关键，不是“再看更多可能”，而是筛掉不适合你的路径。只要能持续把注意力放在真正有回应的关系、项目和机会，你的盘面会很快从探索期切换到收束期，成果感会明显增强。`
    }
  ];

  reportSections.innerHTML = '';
  sections.forEach((section, index) => {
    const block = document.createElement('section');
    block.className = 'report-section';
    block.style.animationDelay = `${index * 140}ms`;
    block.innerHTML = `
      <h3>${section.title}</h3>
      <p>${section.content}</p>
    `;
    reportSections.appendChild(block);
  });
}
