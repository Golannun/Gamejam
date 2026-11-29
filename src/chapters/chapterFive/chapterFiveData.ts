export type Winner = 'lin' | 'jin' | 'gu';
export type ChapterFivePhase =
  | 'opening'
  | 'judgement'
  | 'ending'
  | 'soup'
  | 'afterlife'
  | 'epilogue'
  | 'finished';

export interface ChapterFiveState {
  winner: Winner;
  phase: ChapterFivePhase;
  dialogueIndex: number;
  sceneIndex: number;
}

export type Speaker = 'narrator' | 'mengpo' | 'lin' | 'jin' | 'gu' | 'elder';
export type ActorId = 'mengpo' | 'lin' | 'jin' | 'gu' | 'elder';
export type PortraitId = 'mengpo' | 'lin' | 'jin' | 'gu' | 'elder';
export type Expression =
  | 'neutral'
  | 'smile'
  | 'sad'
  | 'surprised'
  | 'serious'
  | 'angry'
  | 'bitter'
  | 'fearful'
  | 'hate';

export type BackgroundId =
  | 'wangchuan-river'
  | 'sansheng-bank'
  | 'reincarnation-gate'
  | 'mengpo-pavilion'
  | 'afterlife-lin-desk'
  | 'afterlife-lin-park'
  | 'afterlife-jin-fire'
  | 'afterlife-jin-ritual'
  | 'afterlife-gu-office'
  | 'afterlife-gu-revenge'
  | 'afterlife-gu-home';

export type ActionId =
  | 'river-in'
  | 'stone-appear'
  | 'stone-highlight'
  | 'photo-tremble'
  | 'soup-offer'
  | 'soup-force-jin'
  | 'soup-drink-lin'
  | 'soup-drink-gu'
  | 'gu-hate'
  | 'flashback-blood'
  | 'door-close'
  | 'walk-to-gate'
  | 'fade-black';

export interface DialogueLine {
  speaker: Speaker;
  text: string;
  portrait?: PortraitId;
  expression?: Expression;
  background?: BackgroundId;
  action?: ActionId;
  /** ms to keep the continue button locked while the staged animation plays */
  lockMs?: number;
  /** stage-only line: rendered as a centered direction caption instead of the dialogue box */
  stage?: boolean;
}

export interface ChapterScene {
  id: string;
  phase: ChapterFivePhase;
  /** nameplate eyebrow, e.g. 第一幕 · 最终裁定 */
  act: string;
  background: BackgroundId;
  /** actors standing on the stage for this scene */
  cast: ActorId[];
  /** location caption shown when the scene enters */
  caption?: string;
  sub?: string;
  lines: DialogueLine[];
}

export interface EndingDefinition {
  winner: Winner;
  index: string;
  title: string;
  summary: string;
  scenes: ChapterScene[];
}

/* ------------------------------------------------------------------ */
/* Cast                                                                */
/* ------------------------------------------------------------------ */

export const cast: Record<Speaker, { name: string; role: string; color: string; portrait?: PortraitId }> = {
  narrator: { name: '旁白', role: '忘川河畔', color: '#b9b3b0' },
  mengpo: { name: '小孟婆', role: '新任引渡人', color: '#e3b86f', portrait: 'mengpo' },
  lin: { name: '林秀', role: '为痴所困的母亲', color: '#d3aeb2', portrait: 'lin' },
  jin: { name: '金万山', role: '为贪所困的商人', color: '#d6be83', portrait: 'jin' },
  gu: { name: '顾沉', role: '为嗔所困的亡魂', color: '#9fb7c6', portrait: 'gu' },
  elder: { name: '老人', role: '白发苍苍的故人', color: '#b0a99f', portrait: 'elder' },
};

export const winnerName: Record<Winner, string> = { lin: '林秀', jin: '金万山', gu: '顾沉' };
export const winnerVice: Record<Winner, string> = { lin: '因爱而痴', jin: '因财而贪', gu: '因仇而嗔' };

/* ------------------------------------------------------------------ */
/* Common opening — 场景一：忘川河畔 · 最终裁定                        */
/* ------------------------------------------------------------------ */

const openingScene: ChapterScene = {
  id: 'opening-river',
  phase: 'opening',
  act: '场景一 · 忘川河畔',
  background: 'wangchuan-river',
  cast: [],
  caption: '忘川尽头',
  sub: '三生石静静伫立',
  lines: [
    { speaker: 'narrator', text: '忘川尽头，三生石静静伫立。', action: 'river-in', lockMs: 2600 },
    { speaker: 'narrator', text: '亡魂渡过忘川，便将踏入轮回。前世种种，也将在此画上句点。' },
  ],
};

const judgementScene: ChapterScene = {
  id: 'judgement-stone',
  phase: 'judgement',
  act: '场景一 · 忘川河畔',
  background: 'sansheng-bank',
  cast: ['mengpo', 'lin', 'jin', 'gu'],
  lines: [
    { speaker: 'lin', text: '这里就是轮回的入口吗？', expression: 'surprised' },
    { speaker: 'jin', text: '孟婆大人，您把我们带到这里，应该已经有结果了吧？' },
    { speaker: 'gu', text: '既然已经查明了我们的过往，那就请您作出决定吧。' },
    {
      speaker: 'mengpo',
      text: '是的。经过这段时间的了解，我已经知道了你们各自的经历，也明白了你们想要保留记忆的原因。',
      expression: 'serious',
      action: 'stone-appear',
      lockMs: 3000,
    },
    {
      speaker: 'mengpo',
      text: '究竟让谁保留记忆，我已经有了判断。',
      expression: 'serious',
      action: 'stone-highlight',
      lockMs: 1800,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Shared soup sequences (doc 6.5 — reusable staging)                  */
/* ------------------------------------------------------------------ */

const linSoupSequence: DialogueLine[] = [
  { speaker: 'lin', text: '我真的……再也记不起女儿了吗？', expression: 'sad' },
  {
    speaker: 'mengpo',
    text: '饮下这碗汤，你便可以放下前尘，重新开始。',
    expression: 'serious',
  },
  {
    speaker: 'narrator',
    stage: true,
    text: '林秀轻轻抚摸旧照片，随后饮下孟婆汤，忘却女儿的模样与寻找她的经历。',
    action: 'soup-drink-lin',
    lockMs: 4200,
  },
  { speaker: 'lin', text: '我只希望……她以后能好好的。', expression: 'sad' },
];

const jinResistSequence: DialogueLine[] = [
  { speaker: 'jin', text: '不……我不能喝！', expression: 'angry' },
  {
    speaker: 'jin',
    text: '你不知道！那场交易还没有结束！我要是忘了那些仪式，下一世就再也无法继续供奉它了！',
    expression: 'angry',
  },
  {
    speaker: 'mengpo',
    text: '你应该清楚，为了维持这场交易，你已经害了多少人。',
    expression: 'serious',
  },
  {
    speaker: 'jin',
    text: '我不想永生永世受到惩罚！我只是想保住自己的命……我不想再经历一次了！',
    expression: 'fearful',
  },
  {
    speaker: 'narrator',
    stage: true,
    text: '金万山不断后退；小孟婆抬手施法，孟婆汤缓缓升起，强迫他饮下。汤碗落下，他的眼神逐渐失去神采。',
    action: 'soup-force-jin',
    lockMs: 4800,
  },
];

const guAcceptSequence: DialogueLine[] = [
  { speaker: 'gu', text: '没想到最后竟然是她赢了。', expression: 'bitter' },
  { speaker: 'mengpo', text: '裁定已经作出。你也该放下过去了。', expression: 'serious' },
  {
    speaker: 'narrator',
    stage: true,
    text: '顾沉饮下孟婆汤，忘却前世恩怨。',
    action: 'soup-drink-gu',
    lockMs: 3400,
  },
  { speaker: 'gu', text: '罢了……看来这笔账，终究是没机会再算了。' },
];

const soupOfferStage = (first: ActorId, second: ActorId): DialogueLine => ({
  speaker: 'narrator',
  stage: true,
  text: `小孟婆端起两碗孟婆汤，分别递给${cast[first].name}和${cast[second].name}。`,
  action: 'soup-offer',
  lockMs: 2600,
});

/* ------------------------------------------------------------------ */
/* Shared afterlife segments (doc 6.5)                                 */
/* ------------------------------------------------------------------ */

const afterlifeLinPark: ChapterScene = {
  id: 'afterlife-lin-park',
  phase: 'afterlife',
  act: '第三幕 · 来世片段',
  background: 'afterlife-lin-park',
  cast: ['lin'],
  caption: '林秀 · 遗忘后的新生',
  lines: [
    { speaker: 'narrator', text: '林秀忘记了前世的女儿，也忘记了那段漫长的寻亲岁月。' },
    { speaker: 'narrator', text: '这一世，她有了自己的家庭。曾经无法放下的执念，终于随着孟婆汤消散。', action: 'fade-black' },
  ],
};

const afterlifeJinCurse: ChapterScene = {
  id: 'afterlife-jin-curse',
  phase: 'afterlife',
  act: '第三幕 · 来世片段',
  background: 'afterlife-jin-fire',
  cast: ['jin'],
  caption: '金万山 · 诅咒降临',
  lines: [
    { speaker: 'narrator', text: '金万山饮下孟婆汤，忘记了藏宝地点，也忘记了与邪神之间的交易。' },
    { speaker: 'narrator', text: '他原以为自己终于能够重新开始，却不知道，那场交易并没有因为他的死亡而结束。' },
    { speaker: 'narrator', text: '由于无法记起供奉仪式，金万山再也无法履行契约。邪神的诅咒随之降临，他开始厄运缠身。' },
    { speaker: 'jin', text: '为什么……为什么倒霉的总是我？', expression: 'bitter' },
    { speaker: 'narrator', text: '他不知道自己究竟犯下了什么过错，只能在接连不断的厄运中挣扎。', action: 'fade-black' },
  ],
};

const afterlifeGuOfficeRestart: ChapterScene = {
  id: 'afterlife-gu-office-restart',
  phase: 'afterlife',
  act: '第三幕 · 来世片段',
  background: 'afterlife-gu-office',
  cast: ['gu'],
  caption: '顾沉 · 重新开始',
  lines: [
    { speaker: 'narrator', text: '顾沉忘记了前世的背叛与仇恨。这一世，他重新开始自己的生活，不再执着于寻找那个曾经杀死自己的人。', action: 'fade-black' },
  ],
};

const afterlifeGuOfficeTrust: ChapterScene = {
  id: 'afterlife-gu-office-trust',
  phase: 'afterlife',
  act: '第三幕 · 来世片段',
  background: 'afterlife-gu-office',
  cast: ['gu'],
  caption: '顾沉 · 重新建立信任',
  lines: [
    { speaker: 'narrator', text: '顾沉忘记了前世的恩怨。这一世，他再次遇到可以信任的伙伴，也开始了一段新的合作关系。', action: 'fade-black' },
  ],
};

/* ------------------------------------------------------------------ */
/* Scene three — 公共尾声                                               */
/* ------------------------------------------------------------------ */

const epilogueGateScene: ChapterScene = {
  id: 'epilogue-gate',
  phase: 'epilogue',
  act: '场景三 · 公共尾声',
  background: 'reincarnation-gate',
  cast: ['mengpo', 'lin', 'jin', 'gu'],
  caption: '轮回之门',
  sub: '三魂渐入浓雾',
  lines: [
    {
      speaker: 'narrator',
      text: '最终，只有一人得以带着记忆转世，另外两人饮下孟婆汤，忘却前尘。',
      action: 'walk-to-gate',
      lockMs: 2600,
    },
    {
      speaker: 'narrator',
      text: '有人因爱而痴，有人因财而贪，有人因仇而嗔。三个人都曾拼命想要留住过去，却未曾想过，记忆究竟是通往心愿的路，还是困住自己的枷锁。',
    },
    {
      speaker: 'narrator',
      text: '记住了，未必就能得到想要的一切；忘却了，也未必就能真正重新开始。孟婆汤能洗去前世的记忆，却未必能了结所有的执念与因果。',
    },
    {
      speaker: 'mengpo',
      text: '我替他们作出了选择，却不知道，这究竟是成全，还是另一种遗憾。',
      expression: 'sad',
    },
  ],
};

const epiloguePavilionScene: ChapterScene = {
  id: 'epilogue-pavilion',
  phase: 'epilogue',
  act: '场景三 · 公共尾声',
  background: 'mengpo-pavilion',
  cast: ['mengpo'],
  caption: '孟婆亭',
  sub: '目送之后',
  lines: [
    {
      speaker: 'mengpo',
      text: '总算结束了。也不知道下一批亡魂什么时候才会来……看来，我还得去找熬汤的原料了。',
    },
    {
      speaker: 'narrator',
      text: '有人带着执念走向来世，有人在遗忘中重新开始，也有人终究没能逃脱前世的因果。',
    },
    { speaker: 'narrator', text: '一桥争渡，三魂难舍。', action: 'fade-black', lockMs: 2200 },
  ],
};

/* ------------------------------------------------------------------ */
/* Scene assembly                                                      */
/* ------------------------------------------------------------------ */

export const commonOpeningScenes: ChapterScene[] = [openingScene, judgementScene];
export const commonEpilogueScenes: ChapterScene[] = [epilogueGateScene, epiloguePavilionScene];

export const sharedSegments = {
  linSoupSequence,
  jinResistSequence,
  guAcceptSequence,
  soupOfferStage,
  afterlifeLinPark,
  afterlifeJinCurse,
  afterlifeGuOfficeRestart,
  afterlifeGuOfficeTrust,
};

export function buildChapterScenes(ending: EndingDefinition): ChapterScene[] {
  return [...commonOpeningScenes, ...ending.scenes, ...commonEpilogueScenes];
}

export const soupActorsFor: Record<Winner, [ActorId, ActorId]> = {
  lin: ['jin', 'gu'],
  jin: ['lin', 'gu'],
  gu: ['lin', 'jin'],
};

export const backgroundImage: Record<BackgroundId, string> = {
  'wangchuan-river': './chapter-five/wangchuan-river.jpg',
  'sansheng-bank': './chapter-five/sansheng-bank.jpg',
  'reincarnation-gate': './chapter-five/reincarnation-gate.jpg',
  'mengpo-pavilion': './chapter-five/mengpo-pavilion.jpg',
  'afterlife-lin-desk': './chapter-five/afterlife-lin-desk.jpg',
  'afterlife-lin-park': './chapter-five/afterlife-lin-park.jpg',
  'afterlife-jin-fire': './chapter-five/afterlife-jin-fire.jpg',
  'afterlife-jin-ritual': './chapter-five/afterlife-jin-ritual.jpg',
  'afterlife-gu-office': './chapter-five/afterlife-gu-office.jpg',
  'afterlife-gu-revenge': './chapter-five/afterlife-gu-revenge.jpg',
  'afterlife-gu-home': './chapter-five/afterlife-gu-home.jpg',
};
