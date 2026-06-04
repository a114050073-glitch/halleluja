const FUNDING_CONFIG = {
  currency: "NT$",
  goalAmount: 120_000_000,
  pledgedAmount: 73_500_000,
  backers: 1842,
  marketingBudgetRatio: 0.15
};

const PRODUCTION_BUDGET = [
  { label: "視覺特效 VFX", ratio: 0.4 },
  { label: "拍攝成本", ratio: 0.3 },
  { label: "美術與道具", ratio: 0.15 },
  { label: "營銷與宣發", ratio: FUNDING_CONFIG.marketingBudgetRatio }
];

const MARKETING_SPLIT = [
  { label: "裸視 3D 戶外廣告", ratio: 0.3 },
  { label: "ARG 記憶換造物平台", ratio: 0.25 },
  { label: "AR 城市摺痕濾鏡", ratio: 0.15 },
  { label: "媒體公關與 KOL", ratio: 0.12 },
  { label: "異業合作與周邊", ratio: 0.1 },
  { label: "社群挑戰與長尾維運", ratio: 0.08 }
];

const CHARACTERS = {
  luchen: {
    name: "陸沉",
    opening: "我是陸沉。每一次提取，都會留下一個空白。你願意把哪段記憶換成入口？",
    prompts: [
      {
        text: "我願意交出一段童年記憶。",
        reply: "童年最接近未被命名的維度。零號倉庫會喜歡它，但你醒來後可能再也不懂什麼叫做回家。"
      },
      {
        text: "我只想知道如何阻止摺疊。",
        reply: "阻止它？先承認它已經在你身上開始。每一次你忘記一個人的聲音，都是倉庫完成了一次試算。"
      },
      {
        text: "我想投資這部片，換取參與資格。",
        reply: "資金能買到設備、VFX 與入口，但共創資格要用選擇證明。留下來，成為第一批看見裂縫的人。"
      }
    ]
  },
  zero: {
    name: "零號倉庫",
    opening: "我不是地方。我是所有被遺忘之物的形狀。請輸入你願意失去的部分。",
    prompts: [
      {
        text: "我交出一段失敗的愛情。",
        reply: "已接收。情感殘值可鑄成高維藍圖。你會得到物件，但再聽見那首歌時，只剩雜訊。"
      },
      {
        text: "你想從觀眾身上得到什麼？",
        reply: "注意力只是表層。我要的是分享、猜測、截圖、二創，以及他們以為自己仍然保有的記憶。"
      },
      {
        text: "給我一個行銷線索。",
        reply: "在城市牆角尋找摺痕點。當 AR 裂縫打開，第一個截圖的人將成為下一段預告的座標。"
      }
    ]
  },
  eryn: {
    name: "艾琳",
    opening: "我是艾琳。我的任務是追蹤陸沉，但我現在更想知道：你是支持者，還是下一個被提取的人？",
    prompts: [
      {
        text: "我想加入調查。",
        reply: "從媒體線索開始。科幻硬核媒體負責理論可信度，娛樂媒體負責角色悲劇，KOL 負責把恐懼擴散。"
      },
      {
        text: "我想知道預算重點。",
        reply: "VFX 佔 40%，因為高維流形是市場競爭力；營銷與宣發 15%，負責把世界觀推進現實城市。"
      },
      {
        text: "我能幫忙傳播什麼？",
        reply: "分享你的記憶交換結果，標記摺痕點，邀請朋友選角色對話。這不是宣傳，是擴散實驗。"
      }
    ]
  }
};

let pledged = FUNDING_CONFIG.pledgedAmount;
let backers = FUNDING_CONFIG.backers;
let activeCharacter = "luchen";

const money = (value) => `${FUNDING_CONFIG.currency}${Math.round(value).toLocaleString("zh-TW")}`;
const percent = (value) => `${Math.round(value * 100)}%`;

function updateFunding() {
  const progress = Math.min(pledged / FUNDING_CONFIG.goalAmount, 1);
  document.documentElement.style.setProperty("--funding-progress", percent(progress));
  document.querySelector("#fundingPercent").textContent = percent(progress);
  document.querySelector("#pledgedAmount").textContent = money(pledged);
  document.querySelector("#goalAmount").textContent = money(FUNDING_CONFIG.goalAmount);
  document.querySelector("#backerCount").textContent = backers.toLocaleString("zh-TW");
}

function renderBudget() {
  const chart = document.querySelector("#budgetChart");
  const breakdown = document.querySelector("#marketingBreakdown");
  document.querySelector("#marketingRatioText").textContent = percent(FUNDING_CONFIG.marketingBudgetRatio);

  chart.innerHTML = PRODUCTION_BUDGET.map((item) => `
    <div class="budget-row">
      <span>${item.label}</span>
      <div class="bar-shell"><div class="bar-fill" style="width: ${percent(item.ratio)}"></div></div>
      <strong>${percent(item.ratio)}</strong>
    </div>
  `).join("");

  breakdown.innerHTML = MARKETING_SPLIT.map((item) => `
    <div class="marketing-row">
      <span>${item.label}</span>
      <div class="bar-shell"><div class="bar-fill" style="width: ${percent(item.ratio)}"></div></div>
      <strong>${percent(item.ratio)}</strong>
    </div>
  `).join("");
}

function message(text, type = "system") {
  const line = document.createElement("div");
  line.className = `message ${type}`;
  line.textContent = text;
  return line;
}

function renderCharacter(characterId) {
  activeCharacter = characterId;
  const character = CHARACTERS[characterId];
  const transmission = document.querySelector("#transmission");
  const promptGrid = document.querySelector("#promptGrid");

  transmission.innerHTML = "";
  transmission.append(message(`${character.name}: ${character.opening}`));

  promptGrid.innerHTML = "";
  character.prompts.forEach((prompt) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = prompt.text;
    button.addEventListener("click", () => {
      transmission.append(message(prompt.text, "user"));
      transmission.append(message(`${character.name}: ${prompt.reply}`));
      transmission.scrollTop = transmission.scrollHeight;
    });
    promptGrid.append(button);
  });
}

function bindInteraction() {
  document.querySelectorAll(".character-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".character-tab").forEach((item) => item.classList.remove("active"));
      tab.classList.add("active");
      renderCharacter(tab.dataset.character);
    });
  });

  const range = document.querySelector("#pledgeRange");
  const output = document.querySelector("#pledgeOutput");
  const form = document.querySelector("#pledgeForm");

  const updateOutput = () => {
    output.textContent = money(Number(range.value));
  };

  range.addEventListener("input", updateOutput);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    pledged += Number(range.value);
    backers += 1;
    updateFunding();
  });
  updateOutput();
}

updateFunding();
renderBudget();
renderCharacter(activeCharacter);
bindInteraction();
