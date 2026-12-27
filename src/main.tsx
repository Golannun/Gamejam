import { LanguageContext, translateUi, type Language, useUiText } from "./language";
import { asset, initializeAssetUrls, isRemoteAssets } from './assetUrls';
import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import JinChapter from './JinChapter';
import LinMemoryChapter from './LinMemoryChapter';
import GuMemoryChapter from './GuMemoryChapter';
import GuMemoryPrestoryScene from './GuMemoryPrestoryScene';
import ChapterFour from './chapters/chapterFour/ChapterFour';
import LinEndingChapter from './chapters/chapterFive/LinEndingChapter';
import JinEndingChapter from './chapters/chapterFive/JinEndingChapter';
import GuEndingChapter from './chapters/chapterFive/GuEndingChapter';
import EpilogueSequence from './chapters/chapterFive/EpilogueSequence';
import { configureMengpoWalkAudio, resetMengpoWalkAudio, setMengpoWalking, stopMengpoWalking } from './mengpoWalkAudio';
import SoupRefusalCutscene from './cutscenes/SoupRefusalCutscene';
import EndSeal from './components/EndSeal';
import DialogueAdvanceLayer from './components/DialogueAdvanceLayer';
import TaskGuide, { ChapterSettingsContext, ChapterSettingsDock } from './components/TaskGuide';
import { DISPLAY_MODES, DISPLAY_RESOLUTIONS, loadDisplaySettings, saveDisplaySettings, type DisplayMode, type DisplayResolution } from './displaySettings';
import chapterEndingBackdropAsset from './assets/chapter-one/diary-backdrop.webp';
import './style.css';
import './title-screen.css';
import './dialogue-ui.css';
import './components/task-guide.css';
import './english-ui.css';

const chapterEntries = [
  ['diary', '第一章', '争渡'],
  ['soupRefusal', '第二章', '执念'],
  ['linMemory', '第三章', '爱之重量'],
  ['jinChapter', '第三章', '性命何价'],
  ['guMemory', '第三章', '本性之罪'],
  ['chapterThreeQuestioning', '第三章', '质问'],
  ['chapterFour', '第四章', '审判'],
  ['chapterFive', '第五章', '轮回'],
] as const;
const chapterFiveChoices = [
  { id: 'lin', name: '林秀', note: '执念尽头' },
  { id: 'jin', name: '金万山', note: '厄孽续章' },
  { id: 'gu', name: '顾沉', note: '所谓仇恨' },
] as const;

type ChapterEntry = typeof chapterEntries[number][0];
const checkpointKey = 'wangchuan.lastChapter';

type GhostId = 'lin' | 'jin' | 'gu';
type Phase = 'menu' | 'settings' | 'epilogue' | 'chapterOneOpening' | 'prologue' | 'explore' | 'argument' | 'ending' | 'chapterTwo' | 'chapterTwoEnding' | 'soupRefusal' | 'jinChapter' | 'memoryCorridor' | 'linMemory' | 'guMemory' | 'guMemoryPrestory' | 'chapterThreeQuestioning' | 'chapterThreeEnding' | 'chapterFour' | 'linEnding' | 'jinEnding' | 'guEnding';
type Config = {
  _asset_urls?: Record<string, string>;
  ui_background?: { value: string };
  ui_panel?: { value: string };
  ui_accent?: { value: string };
  ui_text?: { value: string };
  move_speed?: { value: number };
  gu_vibration_enabled?: { value: boolean };
  gu_shake_enabled?: { value: boolean };
  gu_early_shake_interval?: { value: number };
  gu_early_shake_strength?: { value: number };
  lin_chase_speed?: { value: number };
  chapter_four_walk_speed?: { value: number };
  audio_music_enabled?: { value: boolean };
  audio_sfx_enabled?: { value: boolean };
  bgm_volume?: { value: number };
  sfx_volume?: { value: number };
  bgm_main?: { value: string };
  bgm_chapter_one?: { value: string };
  bgm_chapter_two?: { value: string };
  bgm_chapter_four?: { value: string };
  bgm_lin_memory?: { value: string };
  bgm_jin_memory_home?: { value: string };
  bgm_jin_memory_cave?: { value: string };
  bgm_chapter_three_questioning?: { value: string };
  sfx_mengpo_walk?: { value: string };
  image_diary_backdrop?: { value: string };
};
type DialogueLine = { speaker: 'mengpo' | 'npc' | 'narrator'; text: string };
type Person = { id: GhostId; name: string; role: string; dialogue: DialogueLine[] };
type VoiceId = 'mengpo' | 'narrator' | GhostId;
type StoryLine = { speaker: VoiceId; text: string; openingFade?: boolean; closingFade?: boolean };
type QuestionId = 'A' | 'B';
type InterviewQuestion = { text: string; lines: StoryLine[] };
type InterviewScript = { opening: StoryLine[]; questions: Record<QuestionId, InterviewQuestion>; closing: StoryLine[] };
type ChapterTwoStage = 'sceneReveal' | 'intro' | 'transition' | 'walk' | 'opening' | 'choice' | 'branch' | 'closing' | 'betweenInterviews' | 'summaryTransition' | 'summary';
const chapterOnePhases = new Set<Phase>(['prologue', 'explore', 'argument', 'ending']);
const CHAPTER_ONE_CLOUD_OPENING_MS = 18300;
const CHAPTER_ONE_CLOUD_REVEAL_END_MS = 3600;

const defaultChapterEndingBackdrop = chapterEndingBackdropAsset;
const firstChapterVisualSources = [
  defaultChapterEndingBackdrop,
  './art-test/bridge-upper.jpg',
  './art-test/bridge-lower.jpg',
  './gu-memory/cloud-opening/cloud-opening-pure-1920x3400.png',
  './gu-memory/cloud-opening/chapter-one-night-sky-1920x3400.png',
  './art-test/mengpo-steps.png',
  './art-test/mengpo-portrait.png',
  './art-test/lin-standing.png',
  './art-test/lin-portrait.png',
  './art-test/jin-standing.png',
  './art-test/jin-portrait.png',
  './art-test/gu-standing.png',
  './art-test/gu-portrait.png',
];
const preloadedImages = new Map<string, Promise<void>>();

function preloadImage(src: string) {
  const cached = preloadedImages.get(src);
  if (cached) return cached;
  const promise = new Promise<void>((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      void image.decode().then(resolve).catch(() => resolve());
    };
    image.onerror = () => reject(new Error(`Failed to preload ${src}`));
    image.src = src;
    if (image.complete && image.naturalWidth > 0) {
      void image.decode().then(resolve).catch(resolve);
    }
  }).catch((error) => {
    preloadedImages.delete(src);
    throw error;
  });
  preloadedImages.set(src, promise);
  return promise;
}

function preloadFirstChapter() {
  const sources = new Set(firstChapterVisualSources.map(asset));
  return Promise.all([...sources].map(preloadImage));
}

const prologueLines: StoryLine[] = [
  { speaker: 'narrator', text: '奈何桥边，孟婆世代负责接引亡魂，让他们喝下孟婆汤，忘却前尘，踏上转世之路。' },
  { speaker: 'narrator', text: '如今轮到一位刚刚上任的小孟婆接手这份差事，奈何桥上正走来今日的最后三位亡魂。' },
  { speaker: 'lin', text: '请问，这里就是奈何桥吗？' },
  { speaker: 'mengpo', text: '正是。三位是来投胎的亡魂吧？请随我来。' },
  { speaker: 'mengpo', text: '三位稍等，我这就为你们准备孟婆汤。' },
  { speaker: 'narrator', text: '小孟婆拿起汤勺，从锅中舀出孟婆汤，依次盛入碗中。打到第三碗时，汤锅已经见底。桌上只摆着两碗孟婆汤。' },
  { speaker: 'mengpo', text: '咦？怎么只剩两碗了？' },
  { speaker: 'jin', text: '两碗？你没弄错吧？我们可是三个人！这要怎么分？' },
  { speaker: 'lin', text: '那……是不是有一个人就没法喝汤了？！' },
  { speaker: 'gu', text: '先别急。孟婆大人，照规矩来说，少一碗汤会有什么后果？' },
  { speaker: 'mengpo', text: '有人将无法抹去执念再入轮回。孟婆汤需要特殊材料熬制，现有材料已经用完，短时间内无法重新熬制。' },
  { speaker: 'mengpo', text: '亡魂又不能长时间滞留孟婆亭，必须尽快完成引渡，否则你们的魂魄将会残损，即使重入轮回也无法修补。' },
  { speaker: 'gu', text: '所以，有一个人可以不用喝汤？' },
  { speaker: 'jin', text: '这……这真是……' },
  { speaker: 'mengpo', text: '是的。三位之中，两人需要喝下孟婆汤，忘却前世；有一人能够保留记忆，带着记忆转世。' },
  { speaker: 'lin', text: '那我不喝！我还要找我的女儿！' },
  { speaker: 'jin', text: '我也不想喝汤！我辛辛苦苦攒下的家业，怎么能说忘就忘？' },
  { speaker: 'gu', text: '看来，我们三个都不打算让步。' },
  { speaker: 'mengpo', text: '（内心）这三人前世似乎都有未尽的执念，任由他们如此也不是办法，先简单进行询问吧。', closingFade: true },
];

const argumentLines: StoryLine[] = [
  { speaker: 'narrator', text: '原本一直忍耐着的金万山，半天不见一人愿意让步，终于忍不住开口。', openingFade: true },
  { speaker: 'jin', text: '你们两个能不能想想清楚？人死都死了，还惦记着那些前尘恩怨有什么用？' },
  { speaker: 'lin', text: '那是我的亲生女儿！谁都可以忘了她，只有我不能！' },
  { speaker: 'gu', text: '你倒是很放得下，一个财欲熏心的家伙，又有什么资格说我？' },
  { speaker: 'jin', text: '财富是我一辈子的心血，我放不下又有什么错？' },
  { speaker: 'gu', text: '谁的财富不是毕生心血，难道人人都该保留记忆继承自己上辈子的财富？' },
  { speaker: 'gu', text: '我不一样，我是实打实被自己信任的人害死了，有仇报仇难道不是理所应当的吗？' },
  { speaker: 'lin', text: '你们一个惦记钱，一个惦记仇，活了一辈子难道就没有比这些更重要的东西吗？' },
  { speaker: 'jin', text: '那你倒是说说，凭什么你就比我们更值得保留记忆？' },
  { speaker: 'mengpo', text: '无需吵闹，既然你们争执不下，不如用最公平的办法，每个人选出一位应当保留记忆的人，得票最多者获得保留记忆的资格。', closingFade: true },
  { speaker: 'narrator', text: '提起投票，三人互相对视一眼，都不说话了。', openingFade: true },
  { speaker: 'jin', text: '（内心）这还用说？我当然选我自己。' },
  { speaker: 'lin', text: '（内心）我不能忘记我的女儿。' },
  { speaker: 'gu', text: '（内心）我没有理由把这个机会让给别人。' },
  { speaker: 'mengpo', text: '请三位依次上前，告知我你们想要投票的对象。' },
  { speaker: 'narrator', text: '三人分别上前附耳。' },
  { speaker: 'mengpo', text: '……果然，你们都将票投给了自己。' },
  { speaker: 'mengpo', text: '僵持不下的话，就由我来决定吧。还请三位请暂时留在这里。在作出裁定之前，我需要详细了解你们的过往。', closingFade: true },
];

const chapterThreeQuestioningLines: StoryLine[] = [
  { speaker: 'mengpo', text: '林秀，如果能够记得这一切，你真的能够分清爱与执念吗？' },
  { speaker: 'lin', text: '（攥紧照片，泣不成声）' },
  { speaker: 'jin', text: '要我看，什么爱不爱的，反正都是目的不纯。' },
  { speaker: 'gu', text: '爱，果然还是不如恨来的简单。', closingFade: true },
];

const chapterThreeLinResponses: Record<'comfort' | 'question', StoryLine[]> = {
  comfort: [
    { speaker: 'mengpo', text: '不管有多少复杂的感情，爱就是爱。你现在所做的，何尝不是对你而言的勇敢。' },
    { speaker: 'lin', text: '是啊……只要还能记得她，只要还有机会找到她，我就不想放弃。' },
    { speaker: 'lin', text: '哪怕转世之后一切都要重新开始，哪怕要用两生背负这份沉重，我也想当面问她一次：‘如果有下辈子，你还愿意做我的女儿吗。’', closingFade: true },
  ],
  question: [
    { speaker: 'mengpo', text: '你并不是个坚强的人，如果执意记得，对你也好、你的女儿也好，留下的只会是痛苦。' },
    { speaker: 'lin', text: '我当然愿意！可是……这些年一直有人帮我打听消息，也有人愿意听我讲女儿的事。要是没有了这些帮助，光靠我一个人，又怎么找得到她呢？' },
    { speaker: 'lin', text: '可是……可是，如果不能见到她，如果我连记得她的资格都没有，我又算是什么？我这一生又在执着什么？', closingFade: true },
  ],
};

const chapterThreeFollowupLines: StoryLine[] = [
  { speaker: 'mengpo', text: '（看向金万山）你当真草菅人命，贪心不足，此生已尽，你连来生也要贪图吗？' },
  { speaker: 'jin', text: '我也是没有办法！我若是违约，下一世就会遭受惩罚！' },
  { speaker: 'lin', text: '哪怕是如此，你……你怎么狠得下心杀那么多人啊！' },
  { speaker: 'gu', text: '我就说么，前面那么一口咬定是为了荣华富贵，结果只是个怕死鬼。', closingFade: true },
];

const chapterThreeJinResponses: Record<'question' | 'understand', StoryLine[]> = {
  question: [
    { speaker: 'mengpo', text: '被你献祭的，又有多少无辜之人，为你的性命令无数无辜之人牺牲，你恐怕也难以心安理得吧。' },
    { speaker: 'jin', text: '（咬紧牙关，闭上了眼睛）事已至此，说这些又有什么用？现在停下，那我之前付出的代价算什么，又有谁会帮助来生失去记忆的我？', closingFade: true },
  ],
  understand: [
    { speaker: 'mengpo', text: '恐惧死亡和厄运确是人之常情，但你的恐惧也好，他人的恐惧也罢，本质并无高下之分。我虽理解你，却无法认为你可怜。' },
    { speaker: 'jin', text: '我……我只是不想死，第一次用邪术是这样，后来也是这样，谁能从一开始就意识到最后会变成这种不幸？', closingFade: true },
  ],
};

const chapterThreeGuFollowupLines: StoryLine[] = [
  { speaker: 'mengpo', text: '至于你，顾沉。你意欲行凶而被识破，最终导致悲剧，这或许并不会让你那样恨他。' },
  { speaker: 'gu', text: '你可以尽管这样去想，但你不能否认我被他杀害的事实，我是不仁，他对我更是不义！' },
  { speaker: 'jin', text: '啧啧，指责我的时候说得硬气，到了自己怎么又换了副嘴脸？' },
  { speaker: 'lin', text: '（感觉是他人的私事，遂不愿多言）' },
];

const chapterThreeGuResponses: Record<'accuse' | 'acknowledge', StoryLine[]> = {
  accuse: [
    { speaker: 'mengpo', text: '你先侵吞财产，又想杀人灭口，你的不甘，不过是因为不曾得逞。' },
    { speaker: 'gu', text: '人不为己天诛地灭，你以为他就是什么好货色，善人是做不了成功的商人的。', closingFade: true },
  ],
  acknowledge: [
    { speaker: 'mengpo', text: '你们之间也并非简单的道德问题。或许你们二人的恩怨，确实应当交由你们二人解决。' },
    { speaker: 'gu', text: '的确，我和他之间的仇怨，从来就无人有资格横加干涉，想要报仇，我必须亲手去做。', closingFade: true },
  ],
};

const voiceMeta: Record<VoiceId, { name: string; role: string; portrait?: string }> = {
  narrator: { name: '旁白', role: '' },
  mengpo: { name: '小孟婆', role: '新任引渡人', portrait: 'mengpo' },
  lin: { name: '林秀', role: '寻女的母亲', portrait: 'lin' },
  jin: { name: '金万山', role: '藏财的商人', portrait: 'jin' },
  gu: { name: '顾沉', role: '死于背叛的人', portrait: 'gu' },
};

const people: Person[] = [
  { id: 'lin', name: '林秀', role: '寻女的母亲', dialogue: [
    { speaker: 'npc', text: '孟婆大人，我求求您，让我保留记忆吧。我有一个女儿，她很小的时候就走失了。这些年来，我一直在找她，可始终没有消息。' },
    { speaker: 'mengpo', text: '这么多年过去，你还没有放弃吗？' },
    { speaker: 'npc', text: '怎么能放弃呢？她是我的女儿啊。我怕自己喝下孟婆汤，就再也记不起她的模样了。如果能带着记忆转世，至少我还能继续找她。' },
    { speaker: 'narrator', text: '林秀拿出一张旧照片。' },
    { speaker: 'npc', text: '您看，这是她小时候的样子。我一直带着这张照片，从来没有弄丢过。' },
  ] },
  { id: 'jin', name: '金万山', role: '藏财的商人', dialogue: [
    { speaker: 'npc', text: '孟婆大人，我这一生最放不下的，就是我辛辛苦苦攒下的家业。' },
    { speaker: 'mengpo', text: '你舍不得生前的财富？' },
    { speaker: 'npc', text: '您怎么知道我曾经吃过多少苦，付出了多少代价，才攒下这些家当。' },
    { speaker: 'npc', text: '我的财富绝不能落入他人之手，所以临死之前，我把大部分财宝藏在了一个极其隐秘的地方，至今没人知道在哪里。' },
    { speaker: 'mengpo', text: '你想保留记忆，下一世再把财宝找回来？' },
    { speaker: 'npc', text: '正是！只要我还记得藏宝地点，那些金银财宝才依旧是属于我的！' },
  ] },
  { id: 'gu', name: '顾沉', role: '死于背叛的人', dialogue: [
    { speaker: 'npc', text: '孟婆大人，我有一个仇人。若是喝了这碗汤，我就再也记不起他了。' },
    { speaker: 'mengpo', text: '你与他有何仇怨？' },
    { speaker: 'npc', text: '他曾是我最信任的朋友。我们一起经营事业，我把他当作兄弟，他却背叛了我，夺走了我的事业和财产，最后还害死了我。' },
    { speaker: 'mengpo', text: '你想保留记忆，是为了找到他？' },
    { speaker: 'npc', text: '不错。我绝不能就这样算了。有些账，活着的时候没能算清，死了也不能就此作罢。' },
  ] },
];

const chapterTwoIntro: StoryLine[] = [
  { speaker: 'mengpo', text: '我想分别了解一下你们的情况。' },
  { speaker: 'jin', text: '要一个一个问？有什么话不能当着大家的面说？' },
  { speaker: 'mengpo', text: '如果你愿意在所有人面前谈起你的宝藏的话，一起问询也没有问题。' },
  { speaker: 'jin', text: '（噤声）' },
  { speaker: 'mengpo', text: '没有异议的话，按照来到奈何桥的顺序开始吧。' },
  { speaker: 'narrator', text: '小孟婆示意林秀先跟随自己来到引魂廊，另外两位留在孟婆亭等候。', closingFade: true },
];

const interviews: Record<GhostId, InterviewScript> = {
  lin: {
    opening: [
      { speaker: 'mengpo', text: '林秀，我想再了解一些你和女儿的事情。' },
      { speaker: 'lin', text: '孟婆大人想知道什么？' },
    ],
    questions: {
      A: { text: '你在寻找女儿的过程中负担了很多吧。', lines: [
        { speaker: 'mengpo', text: '你找了女儿这么多年，经济和精神上的负担应当不小吧。' },
        { speaker: 'lin', text: '中间有几年确实不堪重负。最初家里人对找孩子的事情也还算配合，但找了几个月之后渐渐也都有些灰心了，只剩我还一直坚持。' },
        { speaker: 'lin', text: '为此我和丈夫还有父母吵了不少架，最后闹得离了婚。我在家和父母住不下去，找工作又没有起色，一直发寻亲启事也几乎没有得到过什么回应，那个时候几乎就要放弃了。' },
        { speaker: 'mengpo', text: '后来遇到了转机？' },
        { speaker: 'lin', text: '是的，有一档寻亲节目看到了我发的寻人启事，主动提出邀请我上节目，还负担了我的勤务费用，甚至无偿帮我募捐。' },
        { speaker: 'lin', text: '也是多亏这份善举，我才撑过了经济困难期，得以有心力供养父母、负担自己的食宿、继续寻找女儿。' },
        { speaker: 'mengpo', text: '你已经十分困难，却依旧要养活全家人吗？' },
        { speaker: 'lin', text: '是的……我父母都是农村人，老了腿脚不好收入也近乎于无，所以我很感谢第一个找到我的那档寻亲节目。' },
        { speaker: 'lin', text: '多亏他们的宣传，我才得以被许多好心人看见、结识了许多无偿协助寻人的公益组织。' },
  { speaker: 'lin', text: '而且自从我得到了资助，我父母和我的争吵也减少了，我身上还负担着为他们养老的责任，大概是他们不希望我一生都被这一件事拖累吧。' },
        { speaker: 'mengpo', text: '（内心）她明明遭遇了种种阻碍，却还是始终不愿放弃吗，支撑着她的究竟是？' },
      ] },
      B: { text: '你花了很长时间寻找女儿吧。', lines: [
        { speaker: 'mengpo', text: '你花了多长时间找你的女儿呢？' },
        { speaker: 'lin', text: '从她7岁那年算起，至今应该有五十余年了。' },
        { speaker: 'mengpo', text: '你似乎一直带着那张照片，这么多年，应该有不少人看过这张照片吧？' },
        { speaker: 'lin', text: '是啊，这样也方便我随时向人问起我女儿。不过数十年的时光，她的容颜怎么可能没有改变，我想，我更多是想要自己别忘了她吧。' },
        { speaker: 'mengpo', text: '你如此执着，难道还会忘记吗？' },
        { speaker: 'lin', text: '我……我肯定不愿意忘了她，可好像除了我，就没有人记得她了……我必须、必须要记得她！' },
        { speaker: 'mengpo', text: '（内心）她的坚持里，似乎有某种超越思念的执念。' },
      ] },
    },
    closing: [
      { speaker: 'lin', text: '孟婆大人，我真的不能忘记她。只要还有机会，我就想再找找看。' },
      { speaker: 'mengpo', text: '我明白了。请你先回去吧。' },
      { speaker: 'narrator', text: '林秀离去后，金万山很快来到了引魂廊。', closingFade: true },
    ],
  },
  jin: {
    opening: [
      { speaker: 'mengpo', text: '金万山，你说自己藏起了大部分财宝，还想在下一世重新找回来。我有些事情想问问你。' },
      { speaker: 'jin', text: '我可以回答，不过，我可得先说好，藏宝的具体地点，我是绝不会告诉任何人的。' },
      { speaker: 'mengpo', text: '我并不是想问你藏宝的地点。' },
    ],
    questions: {
      A: { text: '你看起来似乎相当抗拒失去记忆进入轮回。', lines: [
        { speaker: 'mengpo', text: '讨论谁可以带着记忆重入轮回的时候，你似乎是最激动的。' },
        { speaker: 'jin', text: '能有办法享受上辈子没能享受的家财，不管是谁都会激动的吧？' },
        { speaker: 'mengpo', text: '真的只是这么简单？' },
        { speaker: 'jin', text: '我看不出我的想法有什么问题，属于我的东西，我当然有权取回来，难道还应该大方地拱手让人吗？您是神仙，当然不懂，有的东西理所应当就该掌握在自己手里。' },
        { speaker: 'mengpo', text: '（内心）这听起来可不是财宝那么简单，他似乎话里有话。' },
      ] },
      B: { text: '你看起来似乎相当在意自己留下的财富。', lines: [
        { speaker: 'mengpo', text: '你似乎把自己藏起来的财宝看得很重要。' },
        { speaker: 'jin', text: '这是当然的，我年轻的时候曾穷困潦倒，那个时候一件干净的衣服、一顿饱饭都是奢侈的妄想。' },
        { speaker: 'jin', text: '也是我命不好，从前倒霉欠了不该欠的钱，我生不如死的时候，逼着我去死的人却过得丰衣足食、尽享安乐，这叫我如何能甘心？' },
        { speaker: 'jin', text: '我把财宝藏起来时，抱的不过是不愿便宜了别人的想法，我苦了那么多年，牺牲了那么多才得到的东西，怎么能让别人坐享其成？' },
        { speaker: 'mengpo', text: '牺牲？' },
        { speaker: 'jin', text: '我、我那都是靠自己赚来的，体力上的牺牲就不叫牺牲吗？总之那都是我的心血，我绝对不会松口的！' },
        { speaker: 'mengpo', text: '（内心）他似乎隐瞒了什么，难道钱财的来源有蹊跷？' },
      ] },
    },
    closing: [
      { speaker: 'jin', text: '您可千万别把我的财宝当成身外之物，那可是我一辈子的心血！' },
      { speaker: 'narrator', text: '金万山似乎还想再为自己争取一番，小孟婆制止了他欲言又止的话头，命他回去。不久后，顾沉便最后一个走进来。', closingFade: true },
    ],
  },
  gu: {
    opening: [
      { speaker: 'mengpo', text: '顾沉，你说自己要复仇，我想再了解一些你和你的仇人之间的事情。' },
      { speaker: 'gu', text: '孟婆大人想问什么？' },
    ],
    questions: {
      A: { text: '杀害你的人和你曾是亲密的朋友？', lines: [
        { speaker: 'mengpo', text: '你说把他当作信任的兄弟，你们以前关系很好吗？' },
        { speaker: 'gu', text: '当然。我们一起经营事业，经历过不少事情。那时候，我很信任他，很多事情都愿意和他商量。' },
        { speaker: 'mengpo', text: '既然如此，你们理应不会走入当下这个结局吧？' },
        { speaker: 'gu', text: '您不知道，他是个交游很广的人，当初我们这个企业成立时，各方资源也多是他协调的。' },
        { speaker: 'gu', text: '从大学时起我就认识他了，他这个人一直都是这样，在人群里是风云人物，虽然善于交际，却总是不够谨慎，盲信他人。' },
        { speaker: 'gu', text: '除了在我的企业做股东，他在外也有许多投资项目，他杀害我的时候，我刚好打听到他手里的好几个项目都砸了，但我真的没想到……' },
        { speaker: 'mengpo', text: '看来你对他会痛下杀手这件事完全没有预料。' },
        { speaker: 'gu', text: '这是肯定的吧，他凭什么、怎么敢对我下手！' },
        { speaker: 'gu', text: '（他的情绪骤然激动，许久才重新平复）' },
        { speaker: 'gu', text: '……抱歉，我失态了。其实他手里砸的那几个项目，还不至于让他完全翻不了身，拿得到足够的流动资金的话，还是有机会盘活的。' },
        { speaker: 'gu', text: '他为什么就非要因为自己一时的失败拉着我陪葬？' },
        { speaker: 'mengpo', text: '（内心）他在出事前打听了对方的经济状况，是巧合吗？' },
      ] },
      B: { text: '杀害你的人有表现出为什么要杀你吗？', lines: [
        { speaker: 'mengpo', text: '你们明明是一起经营事业的伙伴，你死了，对公司的经营应该没有好处。' },
        { speaker: 'gu', text: '别说您了，我对此也很不解。但我之前隐约听到一点风声……' },
        { speaker: 'mengpo', text: '什么风声？' },
        { speaker: 'gu', text: '他在外的资金链似乎出了问题，背上了大笔债务。' },
        { speaker: 'mengpo', text: '这似乎与你没有关系？' },
        { speaker: 'gu', text: '大概是因为我是他最亲近的朋友吧，他本来是来找我商借资金的，还为此和我就公司的资金流动问题大吵一架，我拒绝借钱，他一怒之下就对我动了手……' },
        { speaker: 'gu', text: '到现在我也无法接受这件事，我们是那么多年的朋友了，有什么事情不能先找我商量，就要把我往死路上逼……' },
        { speaker: 'gu', text: '（似乎意识到自己说错了话，顾沉面上不显，却避开小孟婆的目光。）' },
        { speaker: 'mengpo', text: '（内心）他似乎隐瞒了一些实情，看来此事并不简单。' },
      ] },
    },
    closing: [
      { speaker: 'gu', text: '孟婆大人，有些事情不是一句背叛就能说清的。但无论如何，我都不会就这样放过他。' },
      { speaker: 'mengpo', text: '我已知晓。请你先跟我一同回到孟婆亭吧。', closingFade: true },
    ],
  },
};

const chapterTwoSummary: StoryLine[] = [
  { speaker: 'mengpo', text: '（内心）林秀对女儿的思念是真的，但她身边的环境导致她对寻亲的态度变得很复杂，这会对她有所影响吗？', openingFade: true },
  { speaker: 'mengpo', text: '金万山对财宝的执着远超寻常，话里话外又暗藏玄机，他真的只藏起了财宝吗？' },
  { speaker: 'mengpo', text: '顾沉始终强调自己的无辜，却又避开了谈起行凶当晚的事，他所说的背叛恐怕有隐情。' },
  { speaker: 'mengpo', text: '他们说的似乎都有道理，可我总觉得，他们并没有说出全部实情。' },
  { speaker: 'mengpo', text: '仅凭这些只言片语，我还无法判断他们究竟隐瞒了什么。虽然这样会辛苦很多，但我必须亲自看看他们的记忆了。' },
  { speaker: 'narrator', text: '小孟婆施展法术，悄无声息在三人的记忆中走了一遭。', closingFade: true },
];

type MemoryCorridorTarget = 'jin' | 'gu' | 'chapterFour';
const judgmentEntranceX = 930;
const memoryCorridorLines: Record<MemoryCorridorTarget, string> = {
  jin: '这就是林秀最终的答案了，接下来应当去看金万山还隐藏了什么秘密。',
  gu: '也许多说也无益。最后还剩下顾沉身上的谜团未曾解开……',
  chapterFour: '问询都已结束，各人的执念也昭然若揭，该做出最终的决定了。',
};
const memoryCorridorDestinations = { jin: 'jinChapter', gu: 'guMemory', chapterFour: 'chapterFour' } as const;

function BridgeWorld({ speed, backgroundColor, heardCount, blocked, npcsSpread, onTalk, chapterTwo = false, interviewPerson = null, availablePeople, playerResetSignal = 0, onlyPerson = null, memoryTarget = null, onJudgment, instantGhostLayout = false }:  { speed: number; backgroundColor: string; heardCount: number; blocked: boolean; npcsSpread: boolean; onTalk: (id: GhostId) => void; chapterTwo?: boolean; interviewPerson?: GhostId | null; availablePeople?: GhostId[]; playerResetSignal?: number; onlyPerson?: GhostId | null; memoryTarget?: MemoryCorridorTarget | null; onJudgment?: () => void; instantGhostLayout?: boolean }) {
  const t = useUiText();
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const direction = useRef(0);
  const position = useRef(chapterTwo ? 430 : 890);
  const facing = useRef<'left' | 'right'>('left');
  const nearbyRef = useRef<GhostId | null>(null);
  const nearJudgment = useRef(false);
  const [canEnterMemory, setCanEnterMemory] = useState(false);
  const speedRef = useRef(speed);
  const blockedRef = useRef(blocked);
  const callbacks = useRef({ onTalk, onJudgment });
  const bridgeScale = useRef(1);
  speedRef.current = speed;
  blockedRef.current = blocked;
  callbacks.current = { onTalk, onJudgment };
  const ghostX: Record<GhostId, number> = memoryTarget === 'chapterFour' ? { lin: 1000, jin: 1095, gu: 1190 } : memoryTarget ? { lin: 310, jin: memoryTarget === 'jin' ? 735 : 310, gu: 735 } : chapterTwo
    ? interviewPerson === 'lin' ? { lin: 310, jin: 1080, gu: 1290 }
      : interviewPerson === 'jin' ? { lin: 310, jin: 310, gu: 1290 }
        : interviewPerson === 'gu' ? { lin: 90, jin: 300, gu: 310 }
          : heardCount === 0 ? { lin: 310, jin: 1080, gu: 1290 }
            : { lin: 110, jin: 720, gu: 1250 }
    : npcsSpread ? { lin: 760, jin: 610, gu: 460 } : { lin: 755, jin: 620, gu: 480 };
  const allowedPeople = availablePeople ?? ['lin', 'jin', 'gu'];
  const ghostPositions = useRef(ghostX);
  const allowedPeopleRef = useRef(allowedPeople);
  ghostPositions.current = ghostX;
  allowedPeopleRef.current = allowedPeople;

  useEffect(() => {
    const hostNode = host.current;
    if (!hostNode) return;
    const observer = new ResizeObserver(([entry]) => {
      bridgeScale.current = entry.contentRect.width / 1280;
    });
    observer.observe(hostNode);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playerResetSignal) return;
    const initialPosition = chapterTwo ? 430 : 890;
    position.current = initialPosition;
    facing.current = 'left';
    direction.current = 0;
    if (player.current) {
      player.current.style.left = `${initialPosition}px`;
      player.current.style.transform = 'translateX(-50%) scaleX(-1)';
      player.current.classList.remove('walking');
    }
  }, [playerResetSignal]);

  useEffect(() => {
    if (!chapterTwo) return;
    position.current = 430;
    facing.current = 'left';
    direction.current = 0;
    if (player.current) {
      player.current.style.left = '430px';
      player.current.style.transform = 'translateX(-50%) scaleX(-1)';
      player.current.classList.remove('walking');
    }
  }, [chapterTwo]);

  useEffect(() => {
    const pressed = new Set<string>();
    const leftKeys = new Set(['a', 'arrowleft']);
    const rightKeys = new Set(['d', 'arrowright']);
    const updateDirection = () => {
      const left = [...pressed].some((key) => leftKeys.has(key));
      const right = [...pressed].some((key) => rightKeys.has(key));
      direction.current = blockedRef.current || left === right ? 0 : left ? -1 : 1;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (leftKeys.has(key) || rightKeys.has(key)) {
        pressed.add(key);
        updateDirection();
        event.preventDefault();
      } else if (!event.repeat && !blockedRef.current && (key === 'f' || key === ' ')) {
        const target = nearbyRef.current;
        if (nearJudgment.current) callbacks.current.onJudgment?.();
        else if (target) callbacks.current.onTalk(target);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      pressed.delete(event.key.toLowerCase());
      updateDirection();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let frame = 0;
    let previousTime = 0;
    let wasWalking = false;
    const animate = (time: number) => {
      const elapsed = previousTime === 0 ? 0 : Math.min(48, time - previousTime);
      previousTime = time;
      if (player.current && world.current && host.current) {
        if (blockedRef.current) direction.current = 0;
        const previousPosition = position.current;
        position.current = Math.max(38, Math.min(1362, position.current + direction.current * speedRef.current * elapsed / 1000));
        const walking = Math.abs(position.current - previousPosition) > 0.001;
        if (walking !== wasWalking) {
          wasWalking = walking;
          setMengpoWalking('bridge', walking);
        }
        const viewportWidth = 1280;
        const cameraX = Math.max(0, Math.min(1400 - viewportWidth, position.current - viewportWidth * 0.35));
        player.current.style.left = `${position.current}px`;
        if (direction.current !== 0) facing.current = direction.current < 0 ? 'left' : 'right';
        player.current.style.transform = `translateX(-50%) scaleX(${facing.current === 'left' ? -1 : 1})`;
        player.current.classList.toggle('walking', walking);
        world.current.style.transform = `scale(${bridgeScale.current}) translate3d(${-cameraX}px,0,0)`;
        const nearest = (Object.entries(ghostPositions.current) as Array<[GhostId, number]>)
          .filter(([id]) => allowedPeopleRef.current.includes(id))
          .map(([id, x]) => ({ id, distance: Math.abs(x - position.current) }))
          .filter((ghost) => ghost.distance < 92)
          .sort((a, b) => a.distance - b.distance)[0]?.id ?? null;
        if (memoryTarget === 'chapterFour') {
          const inRange = Math.abs(position.current - judgmentEntranceX) < 92;
          if (nearJudgment.current !== inRange) {
            nearJudgment.current = inRange;
            setCanEnterMemory(inRange);
          }
        }
        if (nearest !== nearbyRef.current) {
          nearbyRef.current = nearest;
          if (memoryTarget && memoryTarget !== 'chapterFour') setCanEnterMemory(nearest === memoryTarget);
        }
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      stopMengpoWalking('bridge');
    };
  }, []);

  return <>
    <div className="world-viewport" ref={host} aria-label="奈何桥横版场景">
      <div className={`world-layer${chapterTwo ? ' world-layer-corridor' : ''}${onlyPerson ? ' world-layer-corridor-initial' : ''}${instantGhostLayout ? ' world-layer-instant-layout' : ''}`} ref={world} style={{ width: 1400, backgroundColor }}>
        {chapterTwo ? <div className="bridge-corridor" /> : <>
          <div className="bridge-upper" />
          <div className="bridge-lower" />
        </>}
        {people.filter((entry) => memoryTarget === 'chapterFour' || (memoryTarget ? entry.id === memoryTarget || entry.id === (memoryTarget === 'jin' ? 'lin' : 'jin') : !onlyPerson || entry.id === onlyPerson)).map((entry) => <div className={`world-ghost ghost-${entry.id} ${npcsSpread ? 'npc-settled' : 'npc-gathered'}`} key={entry.id} style={{ left: ghostX[entry.id] }}>
          <img className="ghost-sprite" src={asset(`./art-test/${entry.id}-standing.png`)} alt="" draggable={false}/>
          {entry.id === memoryTarget && canEnterMemory && !blocked && <button type="button" className="memory-corridor-enter" onClick={() => onTalk(entry.id)}>{t(`F · 进入${entry.name}的记忆`)}</button>}
        </div>)}
        {memoryTarget === 'chapterFour' && canEnterMemory && !blocked && <button type="button" className="memory-corridor-enter memory-corridor-judgment" style={{ left: judgmentEntranceX }} onClick={onJudgment}>{t("F · 开始审判")}</button>}
        <div className="world-player" ref={player}>
          <i className="player-sprite"/>
        </div>
      </div>
    </div>
    {memoryTarget && !blocked && <div className="memory-corridor-movement">
      {([-1, 1] as const).map((step) => <button type="button" key={step} aria-label={step < 0 ? '向左移动' : '向右移动'} onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        direction.current = step;
      }} onLostPointerCapture={() => { direction.current = 0; }}>{step < 0 ? '←' : '→'}</button>)}
    </div>}
  </>;
}

function VisualNovelDialogue({ line, onAdvance, eyebrow = '奈何桥', narratorEyebrow = '孟婆亭', showPortrait = true, showCharacterRoles = true, openingFade = false, closingFade = false }: { line: StoryLine; onAdvance: () => void; eyebrow?: string; narratorEyebrow?: string; showPortrait?: boolean; showCharacterRoles?: boolean; openingFade?: boolean; closingFade?: boolean }) {
  const t = useUiText();
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const voice = voiceMeta[line.speaker];
  const isNarrator = line.speaker === 'narrator';
  const isGhost = line.speaker === 'lin' || line.speaker === 'jin' || line.speaker === 'gu';
  const dialogueText = t(line.text);
  const textDensity = dialogueText.length > 180 ? ' very-long' : dialogueText.length > 100 ? ' long' : '';
  useEffect(() => () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
  }, []);
  const advance = () => {
    if (isClosing) return;
    if (!closingFade) {
      onAdvance();
      return;
    }
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onAdvance();
    }, 900);
  };
  return <>
    <DialogueAdvanceLayer onAdvance={advance} locked={isClosing} hint={isClosing ? '' : '点击继续'}/>
    <div className={`vn-dialogue voice-${line.speaker}${isNarrator ? ' is-narrator' : ''}${!showPortrait && !isNarrator ? ' is-no-portrait' : ''}${openingFade ? ' is-opening-line' : ''}${isClosing ? ' is-closing-fade' : ''}`}>
    {showPortrait && !isNarrator && voice.portrait && <img className="vn-bust" src={asset(`./art-test/${voice.portrait}-portrait.png`)} alt="" draggable={false}/>}
    <div className="vn-box">
      <div className="vn-nameplate"><span className="eyebrow">{t(isNarrator ? narratorEyebrow : eyebrow)}</span><strong>{t(voice.name)}</strong>{!isNarrator && (!isGhost || showCharacterRoles) && <small>{t(voice.role)}</small>}</div>
      <p className={`vn-text${textDensity}`}>{dialogueText}</p>
    </div>
    </div>
  </>;
}

function InterviewQuestionPanel({ personId, onSelect }: { personId: GhostId; onSelect: (id: QuestionId) => void }) {
  const t = useUiText();
  const person = voiceMeta[personId];
  const questions = interviews[personId].questions;
  return <section className="interview-choice-panel" aria-label={`${person.name}的问题选择`}>
    <header className="interview-choice-heading">
      <h2>{t("你想了解什么？")}</h2>
    </header>
    <div className="interview-choice-duo">
      {(['A', 'B'] as QuestionId[]).map((id) => <button key={id} onClick={() => onSelect(id)}>
        <b>{id}</b><span>{t(questions[id].text)}</span>
      </button>)}
    </div>
  </section>;
}

function readVolumeSetting(key: string, fallback: number) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return Math.min(1, Math.max(0, fallback));
    const saved = Number(raw);
    if (Number.isFinite(saved) && saved >= 0 && saved <= 1) return saved;
  } catch { /* storage is unavailable */ }
  return Math.min(1, Math.max(0, fallback));
}

function App({ initialConfig }: { initialConfig: Config }) {
  const [language, setLanguage] = useState<Language>('zh-CN');
  const t = (value: string) => translateUi(language, value);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const [config] = useState<Config>(initialConfig);
  const [musicVolume, setMusicVolume] = useState(() => readVolumeSetting('wangchuan.musicVolume', initialConfig.bgm_volume?.value ?? .45));
  const [sfxVolume, setSfxVolume] = useState(() => readVolumeSetting('wangchuan.sfxVolume', initialConfig.sfx_volume?.value ?? .55));
  const [displaySettings, setDisplaySettings] = useState(loadDisplaySettings);
  const [phase, setPhase] = useState<Phase>('menu');
  const [menuPanel, setMenuPanel] = useState<'title' | 'chapters' | 'exit'>('title');
  const [lastChapter, setLastChapter] = useState<ChapterEntry | null>(() => {
    try {
      const saved = localStorage.getItem(checkpointKey);
      return chapterEntries.find(([entry]) => entry === saved && entry !== 'chapterFive')?.[0] ?? null;
    } catch {
      return null;
    }
  });
  const [speed, setSpeed] = useState(230);
  const [speaker, setSpeaker] = useState<GhostId | null>(null);
  const [dialoguePage, setDialoguePage] = useState(0);
  const [heard, setHeard] = useState<GhostId[]>([]);
  const [prologueIndex, setPrologueIndex] = useState(0);
  const [argumentIndex, setArgumentIndex] = useState(0);
  const [argumentFinished, setArgumentFinished] = useState(false);
  const [questioningIndex, setQuestioningIndex] = useState(0);
  const [questioningStage, setQuestioningStage] = useState<'opening' | 'linChoice' | 'linResponse' | 'followup' | 'jinChoice' | 'jinResponse' | 'guFollowup' | 'guChoice' | 'guResponse'>('opening');
  const [questioningChoice, setQuestioningChoice] = useState<'comfort' | 'question' | 'understand' | 'accuse' | 'acknowledge' | null>(null);
  const [memoryTarget, setMemoryTarget] = useState<MemoryCorridorTarget>('jin');
  const [memoryCorridorDialogue, setMemoryCorridorDialogue] = useState(true);
  const [sceneFade, setSceneFade] = useState<'idle' | 'out' | 'in'>('idle');
  const [fadeTarget, setFadeTarget] = useState<'prologue' | 'argument' | 'ending' | 'chapterTwoOpening' | 'chapterTwoIntro' | 'chapterTwoWitness' | 'chapterTwo' | 'chapterTwoSummary' | 'chapterTwoEnding' | 'linMemory' | 'memoryCorridor' | 'jinChapter' | 'guMemory' | 'guMemoryPrestory' | 'chapterThreeQuestioning' | 'chapterThreeEnding' | 'chapterFour' | 'menu'>('prologue');
  const [chapterOnePlayerReset, setChapterOnePlayerReset] = useState(0);
  const [chapterOneLaunchState, setChapterOneLaunchState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [chapterOneCloudRevealed, setChapterOneCloudRevealed] = useState(false);
  const soupRefusalPlayed = useRef(false);
  const [npcsSpread, setNpcsSpread] = useState(false);
  const [chapterTwoStage, setChapterTwoStage] = useState<ChapterTwoStage>('intro');
  const [chapterTwoPerson, setChapterTwoPerson] = useState<GhostId | null>(null);
  const [chapterTwoLines, setChapterTwoLines] = useState<StoryLine[]>([]);
  const [chapterTwoIndex, setChapterTwoIndex] = useState(0);
  const [interviewed, setInterviewed] = useState<GhostId[]>([]);
  const [interviewChoices, setInterviewChoices] = useState<Partial<Record<GhostId, QuestionId>>>({});
  const chapterOneBgmRef = useRef<HTMLAudioElement>(null);
  const chapterTwoBgmRef = useRef<HTMLAudioElement>(null);
  const chapterFourBgmRef = useRef<HTMLAudioElement>(null);
  const questioningBgmRef = useRef<HTMLAudioElement>(null);
  const menuBgmRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (phase !== 'chapterOneOpening') return;
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : CHAPTER_ONE_CLOUD_OPENING_MS;
    const timer = window.setTimeout(() => {
      setFadeTarget('prologue');
      setPrologueIndex(0);
      setSceneFade('idle');
      setPhase('prologue');
    }, duration);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'chapterOneOpening') {
      setChapterOneCloudRevealed(false);
      return;
    }
    setChapterOneCloudRevealed(false);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setChapterOneCloudRevealed(true), reducedMotion ? 0 : CHAPTER_ONE_CLOUD_REVEAL_END_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);
  const menuBgmSrc = asset(config.bgm_main?.value ?? './audio/main-menu-loop.mp3');
  const chapterOneBgmSrc = asset(config.bgm_chapter_one?.value ?? './audio/wangchuan-chapter-one.mp3');
  const chapterTwoBgmSrc = asset(config.bgm_chapter_two?.value ?? './audio/wangchuan-variation-chapter-two.mp3');
  const chapterFourBgmSrc = asset(config.bgm_chapter_four?.value ?? './audio/wangchuan-chapter-four.mp3');
  const linMemoryBgmSrc = asset(config.bgm_lin_memory?.value ?? './audio/lin-memory-loop.mp3');
  const chapterEndingBackdropSrc = isRemoteAssets
    ? asset(config.image_diary_backdrop?.value || './assets/chapter-one/diary-backdrop.webp')
    : defaultChapterEndingBackdrop;
  const jinMemoryHomeBgmSrc = asset(config.bgm_jin_memory_home?.value ?? './audio/jin-memory-home.mp3');
  const jinMemoryCaveBgmSrc = asset(config.bgm_jin_memory_cave?.value ?? './audio/jin-memory-cave.mp3');
  const questioningBgmSrc = asset(config.bgm_chapter_three_questioning?.value ?? './audio/wangchuan-questioning.mp3');
  const mengpoWalkSfxSrc = asset(config.sfx_mengpo_walk?.value ?? './audio/mengpo-walk.m4a');

  useEffect(() => {
    void preloadFirstChapter().catch((error) => {
      console.warn('[preload] chapter one assets failed', error);
    });
  }, []);

  useEffect(() => {
    const checkpoint = chapterEntries.find(([entry]) => entry === phase)?.[0];
    if (!checkpoint) return;
    setLastChapter(checkpoint);
    try { localStorage.setItem(checkpointKey, checkpoint); } catch { /* storage is unavailable */ }
  }, [phase]);

  useEffect(() => {
    window.desktopSettings?.setDisplaySettings(displaySettings);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('wangchuan.moveSpeed');
    setSpeed(saved ? Number(saved) : initialConfig.move_speed?.value ?? 230);
  }, [initialConfig]);

  useEffect(() => {
    const audio = menuBgmRef.current;
    if (!audio) return;
    const active = (phase === 'menu' || phase === 'settings') && sceneFade === 'idle' && (config.audio_music_enabled?.value ?? true);

    if (!active) {
      audio.pause();
      return;
    }

    audio.volume = Math.min(1, Math.max(0, musicVolume));
    const play = () => {
      if (audio.readyState === 0) audio.load();
      void audio.play().catch((error) => console.warn('[BGM] menu playback failed', error));
    };
    play();

    const unlock = () => play();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [menuBgmSrc, config.audio_music_enabled?.value, musicVolume, phase, sceneFade]);

  const resumeMenuMusic = () => {
    if ((phase !== 'menu' && phase !== 'settings') || sceneFade !== 'idle' || !(config.audio_music_enabled?.value ?? true)) return;
    const audio = menuBgmRef.current;
    if (!audio) return;
    if (audio.readyState === 0) audio.load();
    void audio.play().catch((error) => console.warn('[BGM] menu playback failed', error));
  };

  const returnToMainMenu = () => {
    setMenuPanel('title');
    const audio = menuBgmRef.current;
    if (audio && (config.audio_music_enabled?.value ?? true)) {
      audio.pause();
      audio.currentTime = 0;
      if (audio.readyState === 0) audio.load();
      void audio.play().catch((error) => console.warn('[BGM] menu playback failed', error));
    }
    setPhase('menu');
  };

  useEffect(() => {
    const audio = chapterOneBgmRef.current;
    if (!audio) return;
    const active = chapterOnePhases.has(phase) || phase === 'chapterOneOpening' && chapterOneCloudRevealed;

    if (!active || !(config.audio_music_enabled?.value ?? true)) {
      audio.pause();
      if (!active) audio.currentTime = 0;
      return;
    }

    const volume = Math.min(1, Math.max(0, musicVolume));
    audio.volume = volume;
    if (audio.paused) {
      void audio.play().catch((error) => console.warn('[BGM] chapter one playback failed', error));
    }
  }, [chapterOneBgmSrc, chapterOneCloudRevealed, config.audio_music_enabled?.value, musicVolume, phase]);

  useEffect(() => {
    const audio = chapterTwoBgmRef.current;
    if (!audio) return;
    const active = (phase === 'chapterTwo' || phase === 'chapterTwoEnding' || phase === 'memoryCorridor') && (config.audio_music_enabled?.value ?? true);

    if (!active) {
      audio.pause();
      if (phase !== 'chapterTwo' && phase !== 'chapterTwoEnding') audio.currentTime = 0;
      return;
    }

    const volume = Math.min(1, Math.max(0, musicVolume));
    audio.volume = phase === 'memoryCorridor' ? 0 : volume;
    if (audio.paused) {
      void audio.play().catch((error) => console.warn('[BGM] chapter two playback failed', error));
    }
    if (phase !== 'memoryCorridor') return;
    const started = performance.now();
    let frame = 0;
    const fadeIn = (now: number) => {
      const progress = Math.min(1, (now - started) / 700);
      audio.volume = volume * progress;
      if (progress < 1) frame = requestAnimationFrame(fadeIn);
    };
    frame = requestAnimationFrame(fadeIn);
    return () => cancelAnimationFrame(frame);
  }, [chapterTwoBgmSrc, config.audio_music_enabled?.value, musicVolume, phase]);

  useEffect(() => {
    const audio = chapterFourBgmRef.current;
    if (!audio) return;
    const chapterFourLike = phase === 'chapterFour' || phase === 'linEnding' || phase === 'jinEnding' || phase === 'guEnding';
    const active = chapterFourLike && (config.audio_music_enabled?.value ?? true);

    if (!active) {
      audio.pause();
      if (!chapterFourLike) audio.currentTime = 0;
      return;
    }

    audio.volume = Math.min(1, Math.max(0, musicVolume));
    if (audio.readyState === 0) audio.load();
    if (audio.paused) {
      void audio.play().catch((error) => console.warn('[BGM] chapter four playback failed', error));
    }
  }, [chapterFourBgmSrc, config.audio_music_enabled?.value, musicVolume, phase]);

  useEffect(() => {
    const audio = questioningBgmRef.current;
    if (!audio) return;
    const active = phase === 'chapterThreeQuestioning' && (config.audio_music_enabled?.value ?? true);
    if (!active) {
      audio.pause();
      if (phase !== 'chapterThreeQuestioning') audio.currentTime = 0;
      return;
    }
    audio.volume = Math.min(1, Math.max(0, musicVolume));
    if (audio.readyState === 0) audio.load();
    if (audio.paused) {
      void audio.play().catch((error) => console.warn('[BGM] questioning playback failed', error));
    }
  }, [questioningBgmSrc, config.audio_music_enabled?.value, musicVolume, phase]);

  useEffect(() => {
    configureMengpoWalkAudio(
      mengpoWalkSfxSrc,
      config.audio_sfx_enabled?.value ?? true,
      sfxVolume,
    );
  }, [mengpoWalkSfxSrc, config.audio_sfx_enabled?.value, sfxVolume]);

  useEffect(() => resetMengpoWalkAudio, []);

  useEffect(() => {
    if (phase !== 'explore' || heard.length !== 3 || speaker || sceneFade !== 'idle') return;
    const timer = window.setTimeout(() => {
      setFadeTarget('argument');
      setSceneFade('out');
    }, 450);
    return () => window.clearTimeout(timer);
  }, [heard.length, phase, sceneFade, speaker]);

  const palette = {
    '--bg': config.ui_background?.value ?? '#17161d',
    '--panel': config.ui_panel?.value ?? '#24232c',
    '--accent': config.ui_accent?.value ?? '#e3b86f',
    '--ink': config.ui_text?.value ?? '#f3eee5',
    '--diary-backdrop-image': `url("${chapterEndingBackdropSrc}")`,
  } as React.CSSProperties;
  const currentPerson = people.find((person) => person.id === speaker);
  const dialogueLines = currentPerson?.dialogue ?? [];
  const interviewLine = dialogueLines[dialoguePage];
  const chapterTwoLine = chapterTwoLines[chapterTwoIndex];
  const questioningLines = questioningStage === 'linResponse' && (questioningChoice === 'comfort' || questioningChoice === 'question')
    ? chapterThreeLinResponses[questioningChoice]
    : questioningStage === 'jinResponse' && (questioningChoice === 'question' || questioningChoice === 'understand')
      ? chapterThreeJinResponses[questioningChoice]
      : questioningStage === 'guResponse' && (questioningChoice === 'accuse' || questioningChoice === 'acknowledge')
        ? chapterThreeGuResponses[questioningChoice]
        : questioningStage === 'followup'
          ? chapterThreeFollowupLines
          : questioningStage === 'guFollowup'
            ? chapterThreeGuFollowupLines
            : chapterThreeQuestioningLines;
  const questioningLine = phase === 'chapterThreeQuestioning' && questioningStage !== 'linChoice' && questioningStage !== 'jinChoice' && questioningStage !== 'guChoice'
    ? questioningLines[questioningIndex]
    : undefined;
  const activeLine: StoryLine | undefined = phase === 'prologue'
    ? prologueLines[prologueIndex]
    : phase === 'argument'
      ? argumentLines[argumentIndex]
      : phase === 'explore' && interviewLine
        ? {
            speaker: interviewLine.speaker === 'npc' ? speaker! : interviewLine.speaker,
            text: interviewLine.text,
            closingFade: dialoguePage === dialogueLines.length - 1,
          }
        : phase === 'chapterTwo' && chapterTwoStage !== 'sceneReveal' && chapterTwoStage !== 'transition' && chapterTwoStage !== 'walk' && chapterTwoStage !== 'choice'
          ? chapterTwoLine
          : undefined;

  const beginGame = async () => {
    if (chapterOneLaunchState === 'loading') return;
    setMenuPanel('title');
    setChapterOneLaunchState('loading');
    try {
      await preloadFirstChapter();
    } catch (error) {
      console.error('[preload] unable to start chapter one', error);
      setChapterOneLaunchState('error');
      return;
    }
    soupRefusalPlayed.current = false;
    setPrologueIndex(0);
    setArgumentIndex(0);
    setArgumentFinished(false);
    setHeard([]);
    setSpeaker(null);
    setNpcsSpread(true);
    setFadeTarget('prologue');
    setSceneFade('idle');
    setChapterOneLaunchState('idle');
    setPhase('chapterOneOpening');
  };

  const openChapter = (entry: ChapterEntry) => {
    setMenuPanel('title');
    if (entry === 'chapterFive') return;
    if (entry === 'diary') {
      void beginGame();
      return;
    }
    if (entry === 'chapterFour' && (config.audio_music_enabled?.value ?? true)) {
      const audio = chapterFourBgmRef.current;
      if (audio) {
        audio.volume = Math.min(1, Math.max(0, musicVolume));
        if (audio.readyState === 0) audio.load();
        void audio.play().catch((error) => console.warn('[BGM] chapter four playback failed', error));
      }
    }
    if (entry === 'chapterThreeQuestioning') {
      setQuestioningIndex(0);
      setQuestioningStage('opening');
      setQuestioningChoice(null);
    }
    if (entry === 'jinChapter' || entry === 'linMemory' || entry === 'guMemory' || entry === 'chapterThreeQuestioning' || entry === 'chapterFour') {
      setFadeTarget(entry);
      setSceneFade('in');
    }
    setPhase(entry);
  };

  const openGuMemoryPrestory = () => {
    setMenuPanel('title');
    setFadeTarget('guMemoryPrestory');
    setSceneFade('in');
    setPhase('guMemoryPrestory');
  };

  const beginChapterTwo = () => {
    setSpeaker(null);
    setNpcsSpread(true);
    setChapterTwoPerson(null);
    setChapterTwoLines(chapterTwoIntro);
    setChapterTwoIndex(0);
    setChapterTwoStage('sceneReveal');
    setInterviewed([]);
    setInterviewChoices({});
    setPhase('chapterTwo');
    setSceneFade('in');
  };

  const continueToChapterTwo = () => {
    if (soupRefusalPlayed.current) beginChapterTwo();
    else {
      setFadeTarget('chapterTwoOpening');
      setSceneFade('out');
    }
  };

  const finishSoupRefusal = () => {
    soupRefusalPlayed.current = true;
    setFadeTarget('chapterTwoIntro');
    setSceneFade('out');
  };

  useEffect(() => {
    if (phase !== 'ending') return;
    const transitionTimer = window.setTimeout(continueToChapterTwo, 3000);
    return () => window.clearTimeout(transitionTimer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'chapterTwoEnding') return;
    const transitionTimer = window.setTimeout(() => {
      setFadeTarget('linMemory');
      setSceneFade('out');
    }, 3000);
    return () => window.clearTimeout(transitionTimer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'chapterThreeEnding') return;
    const transitionTimer = window.setTimeout(() => {
      setFadeTarget('chapterFour');
      setSceneFade('out');
    }, 3000);
    return () => window.clearTimeout(transitionTimer);
  }, [phase]);

  const startInterview = (id: GhostId) => {
    if (phase !== 'chapterTwo' || chapterTwoStage !== 'walk' || interviewed.includes(id)) return;
    if (id !== chapterTwoAvailablePeople[0]) return;
    setChapterTwoPerson(id);
    setChapterTwoLines(interviews[id].opening);
    setChapterTwoIndex(0);
    setChapterTwoStage('opening');
  };

  const chooseInterviewQuestion = (questionId: QuestionId) => {
    if (!chapterTwoPerson || chapterTwoStage !== 'choice') return;
    const question = interviews[chapterTwoPerson].questions[questionId];
    setInterviewChoices((current) => ({ ...current, [chapterTwoPerson]: questionId }));
    setChapterTwoLines(question.lines);
    setChapterTwoIndex(0);
    setChapterTwoStage('branch');
  };

  const advanceChapterTwo = () => {
    if (chapterTwoIndex < chapterTwoLines.length - 1) {
      setChapterTwoIndex((index) => index + 1);
      return;
    }
    if (chapterTwoStage === 'intro') {
      setChapterTwoLines([]);
      setChapterTwoStage('transition');
      setFadeTarget('chapterTwo');
      setSceneFade('out');
    } else if (chapterTwoStage === 'opening') {
      setChapterTwoLines([]);
      setChapterTwoStage('choice');
    } else if (chapterTwoStage === 'branch' && chapterTwoPerson) {
      setChapterTwoLines(interviews[chapterTwoPerson].closing);
      setChapterTwoIndex(0);
      setChapterTwoStage('closing');
    } else if (chapterTwoStage === 'closing' && chapterTwoPerson) {
      const done = [...interviewed, chapterTwoPerson];
      setInterviewed(done);
      setChapterTwoIndex(0);
      if (done.length === 3) {
        setChapterTwoLines([]);
        setChapterTwoStage('summaryTransition');
        setFadeTarget('chapterTwoSummary');
        setSceneFade('out');
      } else {
        setChapterTwoLines([]);
        setChapterTwoStage('betweenInterviews');
        setFadeTarget('chapterTwoWitness');
        setSceneFade('out');
      }
    } else if (chapterTwoStage === 'summary') {
      setFadeTarget('chapterTwoEnding');
      setSceneFade('out');
    }
  };

  const startConversation = (id: GhostId) => {
    setSpeaker(id);
    setDialoguePage(0);
  };
  const advanceConversation = () => {
    if (!speaker || !currentPerson) return;
    if (dialoguePage < currentPerson.dialogue.length - 1) { setDialoguePage((page) => page + 1); return; }
    if (speaker && !heard.includes(speaker)) setHeard((previous) => [...previous, speaker]);
    setSpeaker(null);
    setDialoguePage(0);
  };
  const advanceStory = () => {
    if (phase === 'prologue') {
      if (prologueIndex < prologueLines.length - 1) setPrologueIndex((index) => index + 1);
      else setPhase('explore');
    } else if (phase === 'argument') {
      if (argumentIndex < argumentLines.length - 1) setArgumentIndex((index) => index + 1);
      else {
        setArgumentFinished(true);
        setFadeTarget('ending');
        setSceneFade('out');
      }
    } else if (phase === 'chapterTwo') advanceChapterTwo();
    else advanceConversation();
  };
  const advanceQuestioning = () => {
    if (questioningStage === 'linChoice' || questioningStage === 'jinChoice' || questioningStage === 'guChoice') return;
    if (questioningIndex < questioningLines.length - 1) {
      setQuestioningIndex((index) => index + 1);
      return;
    }
    if (questioningStage === 'opening') {
      setQuestioningStage('linChoice');
      return;
    }
    if (questioningStage === 'linResponse') {
      setQuestioningIndex(0);
      setQuestioningChoice(null);
      setQuestioningStage('followup');
      return;
    }
    if (questioningStage === 'followup') {
      setQuestioningStage('jinChoice');
      return;
    }
    if (questioningStage === 'jinResponse') {
      setQuestioningIndex(0);
      setQuestioningChoice(null);
      setQuestioningStage('guFollowup');
      return;
    }
    if (questioningStage === 'guFollowup') {
      setQuestioningStage('guChoice');
      return;
    }
    if (sceneFade !== 'idle') return;
    setFadeTarget('chapterThreeEnding');
    setSceneFade('out');
  };
  const chooseLinResponse = (choice: 'comfort' | 'question') => {
    setQuestioningChoice(choice);
    setQuestioningIndex(0);
    setQuestioningStage('linResponse');
  };
  const chooseJinResponse = (choice: 'question' | 'understand') => {
    setQuestioningChoice(choice);
    setQuestioningIndex(0);
    setQuestioningStage('jinResponse');
  };
  const chooseGuResponse = (choice: 'accuse' | 'acknowledge') => {
    setQuestioningChoice(choice);
    setQuestioningIndex(0);
    setQuestioningStage('guResponse');
  };
  const updateMusicVolume = (value: number) => {
    const next = Math.min(1, Math.max(0, value));
    setMusicVolume(next);
    try { localStorage.setItem('wangchuan.musicVolume', String(next)); } catch { /* storage is unavailable */ }
  };
  const updateSfxVolume = (value: number) => {
    const next = Math.min(1, Math.max(0, value));
    setSfxVolume(next);
    try { localStorage.setItem('wangchuan.sfxVolume', String(next)); } catch { /* storage is unavailable */ }
  };
  const updateDisplayMode = (mode: DisplayMode) => {
    if (mode === displaySettings.mode) return;
    const next = { ...displaySettings, mode };
    setDisplaySettings(next);
    saveDisplaySettings(next);
  };
  const updateDisplayResolution = (resolution: DisplayResolution) => {
    if (resolution === displaySettings.resolution) return;
    const next = { ...displaySettings, resolution };
    setDisplaySettings(next);
    saveDisplaySettings(next);
  };
  const returnFromMemory = (target: MemoryCorridorTarget) => {
    if (sceneFade !== 'idle') return;
    if (target === 'chapterFour') {
      setQuestioningIndex(0);
      setQuestioningStage('opening');
      setQuestioningChoice(null);
      setFadeTarget('chapterThreeQuestioning');
      setSceneFade('out');
      return;
    }
    setMemoryTarget(target);
    setMemoryCorridorDialogue(true);
    setFadeTarget('memoryCorridor');
    setSceneFade('out');
  };

  const continueFromMemoryCorridor = () => {
    if (sceneFade !== 'idle' || memoryCorridorDialogue) return;
    setFadeTarget(memoryCorridorDestinations[memoryTarget]);
    setSceneFade('out');
  };

  const continueToGuMemory = () => {
    if (sceneFade !== 'idle') return;
    setMemoryTarget('gu');
    setFadeTarget('guMemory');
    setSceneFade('out');
  };

  const continueToJinChapter = () => {
    if (sceneFade !== 'idle') return;
    setMemoryTarget('jin');
    setFadeTarget('jinChapter');
    setSceneFade('out');
  };

  const finishChapterFive = () => {
    if (sceneFade !== 'idle') return;
    const audio = menuBgmRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setFadeTarget('menu');
    setSceneFade('out');
  };

  const completeSceneMask = () => {
    if (sceneFade === 'out') {
      if (fadeTarget === 'menu') {
        setMenuPanel('title');
        setPhase('menu');
        setSceneFade('in');
      } else if (fadeTarget === 'ending') {
        setPhase('ending');
        setSceneFade('idle');
      } else if (fadeTarget === 'chapterTwoOpening') {
        setPhase('soupRefusal');
        setSceneFade('in');
      } else if (fadeTarget === 'chapterTwoIntro') {
        beginChapterTwo();
      } else if (fadeTarget === 'chapterTwoWitness') {
        const nextInterviewee = (['lin', 'jin', 'gu'] as GhostId[]).find((id) => !interviewed.includes(id)) ?? null;
        setChapterTwoPerson(nextInterviewee);
        setChapterTwoStage('walk');
        setChapterOnePlayerReset((value) => value + 1);
        setSceneFade('in');
      } else if (fadeTarget === 'chapterTwo') {
        setChapterTwoStage('walk');
        setSceneFade('in');
      } else if (fadeTarget === 'chapterTwoSummary') {
        setChapterTwoPerson(null);
        setChapterTwoLines(chapterTwoSummary);
        setChapterTwoIndex(0);
        setChapterTwoStage('summary');
        setChapterOnePlayerReset((value) => value + 1);
        setSceneFade('in');
      } else if (fadeTarget === 'chapterTwoEnding') {
        setPhase('chapterTwoEnding');
        setSceneFade('idle');
      } else if (fadeTarget === 'chapterThreeEnding') {
        setPhase('chapterThreeEnding');
        setSceneFade('idle');
      } else if (fadeTarget === 'linMemory') {
        setPhase('linMemory');
        setSceneFade('in');
      } else if (fadeTarget === 'memoryCorridor' || fadeTarget === 'jinChapter' || fadeTarget === 'guMemory' || fadeTarget === 'guMemoryPrestory' || fadeTarget === 'chapterThreeQuestioning' || fadeTarget === 'chapterFour') {
        setPhase(fadeTarget);
      } else if (fadeTarget === 'argument') {
        setArgumentIndex(0);
        setChapterOnePlayerReset((value) => value + 1);
        setPhase('argument');
      } else {
        setPrologueIndex(0);
        setPhase('prologue');
      }
      if (fadeTarget !== 'menu' && fadeTarget !== 'ending' && fadeTarget !== 'chapterTwoOpening' && fadeTarget !== 'chapterTwoWitness' && fadeTarget !== 'chapterTwo' && fadeTarget !== 'chapterTwoIntro' && fadeTarget !== 'chapterTwoSummary' && fadeTarget !== 'chapterTwoEnding' && fadeTarget !== 'chapterThreeEnding' && fadeTarget !== 'linMemory') setSceneFade('in');
    } else if (sceneFade === 'in') {
      if (phase === 'chapterTwo' && chapterTwoStage === 'sceneReveal') setChapterTwoStage('intro');
      setSceneFade('idle');
    }
  };
  const chapterTwoAvailablePeople: GhostId[] = (['lin', 'jin', 'gu'] as GhostId[]).filter((id) => !interviewed.includes(id));
  const chapterTwoVisiblePerson = chapterTwoPerson ?? chapterTwoAvailablePeople[0] ?? null;
  const chapterOneGuideOrder: GhostId[] = ['lin', 'jin', 'gu'];
  const chapterTwoInFirstScene = phase === 'chapterTwo' && (chapterTwoStage === 'sceneReveal' || chapterTwoStage === 'intro' || chapterTwoStage === 'transition' || chapterTwoStage === 'summary');

  return <LanguageContext.Provider value={language}><ChapterSettingsContext.Provider value={{ returnToMainMenu }}><main className={`app display-mode-${displaySettings.mode}`} lang={language} style={palette} onPointerDownCapture={resumeMenuMusic} onKeyDownCapture={resumeMenuMusic}>
    <audio ref={menuBgmRef} src={menuBgmSrc} loop preload="auto" hidden />
    <audio ref={chapterOneBgmRef} src={chapterOneBgmSrc} loop preload="auto" hidden />
    <audio ref={chapterTwoBgmRef} src={chapterTwoBgmSrc} loop preload="auto" hidden />
    <audio ref={chapterFourBgmRef} src={chapterFourBgmSrc} loop preload="auto" hidden />
    <audio ref={questioningBgmRef} src={questioningBgmSrc} loop preload="auto" hidden />
    {phase === 'menu' && <section className="title-screen" aria-labelledby="game-title">
      <div className="title-art" aria-hidden="true"/>
      <div className="title-heading">
        <h1 id="game-title">{language === 'en' ? 'The Last Crossing' : <>{t("忘川")}<span>·</span>争渡</>}</h1>
      </div>
      {language === 'zh-CN' && <p className="title-inscription" aria-hidden="true"><span>两碗汤，</span><span>三段未了之念</span></p>}
      {language === 'en' && <p className="title-inscription-en" aria-hidden="true">Two bowls<br/>Three souls</p>}
      <button type="button" className="title-language" lang={language === 'en' ? 'zh-CN' : 'en'} aria-label={language === 'en' ? '切换为中文' : 'Switch to English'} onClick={() => setLanguage(language === 'en' ? 'zh-CN' : 'en')}>
        {language === 'en' ? '中文' : 'English'}
      </button>
      {menuPanel === 'title' && <nav className="title-nav" aria-label={t("主菜单")}>
        <button className="title-item" onClick={() => { void beginGame(); }}>{t("开始游戏")}</button>
        <button className="title-item" disabled={!lastChapter} title={t(lastChapter ? '从上次进入的章节开头继续' : '尚无章节记录')} onClick={() => { if (lastChapter) openChapter(lastChapter); }}>{t("继续游戏")}</button>
        <button className="title-item title-item-test" onClick={openGuMemoryPrestory}>{t("新场景一 · 测试")}</button>
        <button className="title-item" onClick={() => setPhase('epilogue')}>{t("尾声回顾")}</button>
        <button className="title-item" onClick={() => setMenuPanel('chapters')}>{t("章节回顾")}</button>
        <button className="title-item" onClick={() => setPhase('settings')}>{t("设置")}</button>
        <button className="title-item" onClick={() => { setMenuPanel('exit'); window.close(); }}>{t("退出")}</button>
      </nav>}
      {menuPanel === 'chapters' && <section className="title-panel" aria-label={t("章节回顾")}>
        <h2>{t("章节回顾")}</h2>
        <div className="title-chapters">
          {chapterEntries.map(([entry, chapter, name]) => entry === 'chapterFive'
            ? <div className="title-chapter-hover" key={entry}>
                <button
                  type="button"
                  className="title-chapter-hover-trigger"
                  aria-haspopup="true"
                  aria-label={t("第五章轮回，悬停查看人物入口")}
                  onClick={(event) => event.preventDefault()}
                >
                  <small>{t(chapter)}</small>{t(name)}
                </button>
                <div className="title-chapter-submenu" role="group" aria-label={t("第五章人物入口")}>
                  {chapterFiveChoices.map((choice) => <button
                    type="button"
                    key={choice.id}
                    onClick={() => {
                      setMenuPanel('title');
                      setPhase(choice.id === 'lin' ? 'linEnding' : choice.id === 'jin' ? 'jinEnding' : 'guEnding');
                    }}
                  >
                    <span>{t(choice.note)}</span>
                  </button>)}
                </div>
              </div>
            : <button key={entry} onClick={() => openChapter(entry)}><small>{t(chapter)}</small>{t(name)}</button>)}
        </div>
        <button className="title-back" onClick={() => setMenuPanel('title')}>{t("返回主菜单")}</button>
      </section>}
      {menuPanel === 'exit' && <section className="title-panel" aria-label={t("退出游戏")}>
        <h2>{t("退出游戏")}</h2>
        <p>{t("可关闭当前窗口结束游戏。")}</p>
        <button className="title-back" onClick={() => setMenuPanel('title')}>{t("返回主菜单")}</button>
      </section>}
      {chapterOneLaunchState !== 'idle' && <section className={`chapter-one-loader is-${chapterOneLaunchState}`} role="status" aria-live="polite">
        <span className="chapter-one-loader-mark" aria-hidden="true"/>
        <strong>{t(chapterOneLaunchState === 'error' ? '第一章载入失败' : '正在展开第一幕')}</strong>
        <p>{t(chapterOneLaunchState === 'error' ? '第一章资源未能完成加载。' : '正在加载第一幕场景与人物。')}</p>
        {chapterOneLaunchState === 'error' && <button onClick={() => { void beginGame(); }}>{t("重新加载")}</button>}
      </section>}
    </section>}

    {phase === 'settings' && <section className="subpage settings-page">
      <div className="eyebrow">{t("设置 / SETTINGS")}</div>
      <h2>{t("游玩设置")}</h2>
      <div className="settings-panel">
        <div className="settings-group">
          <div className="settings-label"><strong>{t("显示模式")}</strong><small>{t("选择游戏窗口的呈现方式")}</small></div>
          <div className="settings-options" role="group" aria-label={t("显示模式")}>
            {DISPLAY_MODES.map((option) => <button type="button" key={option.value} className={displaySettings.mode === option.value ? 'is-selected' : ''} aria-pressed={displaySettings.mode === option.value} onClick={() => updateDisplayMode(option.value)}>{t(option.label)}</button>)}
          </div>
        </div>
        <div className="settings-group">
          <div className="settings-label"><strong>{t("分辨率")}</strong><small>{t("设置窗口与无边框窗口的显示尺寸")}</small></div>
          <div className="settings-options" role="group" aria-label={t("分辨率")}>
            {DISPLAY_RESOLUTIONS.map((option) => <button type="button" key={option} className={displaySettings.resolution === option ? 'is-selected' : ''} aria-pressed={displaySettings.resolution === option} onClick={() => updateDisplayResolution(option)}>{option.replace('x', ' × ')}</button>)}
          </div>
        </div>
        <div className="settings-group settings-volume">
          <div className="settings-label"><strong>{t("音乐音量")}</strong><small>{t("调整背景音乐音量")}</small></div>
          <div className="settings-slider">
            <input aria-label={t("音乐音量")} aria-valuetext={`${Math.round(musicVolume * 100)}%`} type="range" min="0" max="1" step="0.01" value={musicVolume} style={{ '--setting-level': `${musicVolume * 100}%` } as React.CSSProperties} onChange={(event) => updateMusicVolume(Number(event.target.value))}/>
            <output>{Math.round(musicVolume * 100)}%</output>
          </div>
        </div>
        <div className="settings-group settings-volume">
          <div className="settings-label"><strong>{t("音效音量")}</strong><small>{t("调整角色脚步等音效音量")}</small></div>
          <div className="settings-slider">
            <input aria-label={t("音效音量")} aria-valuetext={`${Math.round(sfxVolume * 100)}%`} type="range" min="0" max="1" step="0.01" value={sfxVolume} style={{ '--setting-level': `${sfxVolume * 100}%` } as React.CSSProperties} onChange={(event) => updateSfxVolume(Number(event.target.value))}/>
            <output>{Math.round(sfxVolume * 100)}%</output>
          </div>
        </div>
      </div>
      <button className="secondary-button settings-return" onClick={() => setPhase('menu')}>{t("返回主页面")}</button>
    </section>}

    {(['chapterOneOpening', 'prologue', 'explore', 'argument', 'chapterTwo'] as Phase[]).includes(phase) && <section className={`explore-screen${chapterTwoInFirstScene || phase !== 'chapterTwo' ? ' chapter-one-screen' : ''}`}>
      <div className={`chapter-one-opening-track${phase === 'chapterOneOpening' ? ' is-opening' : ''}`}>
        <div className="chapter-one-opening-scene">
          <BridgeWorld
            speed={speed}
            backgroundColor={config.ui_background?.value ?? '#17161d'}
            heardCount={phase === 'chapterTwo' ? interviewed.length : phase === 'chapterOneOpening' ? 0 : heard.length}
            blocked={phase === 'chapterOneOpening' || (phase === 'chapterTwo' ? chapterTwoStage !== 'walk' : phase !== 'explore' || Boolean(speaker) || heard.length === 3 || sceneFade !== 'idle')}
            npcsSpread={phase === 'chapterTwo' ? true : npcsSpread}
            onTalk={phase === 'chapterOneOpening' ? () => {} : phase === 'chapterTwo' ? startInterview : startConversation}
            chapterTwo={phase === 'chapterTwo' && !chapterTwoInFirstScene}
            interviewPerson={chapterTwoPerson}
            availablePeople={phase === 'chapterTwo' ? chapterTwoStage === 'walk' ? chapterTwoAvailablePeople : [] : undefined}
            playerResetSignal={chapterOnePlayerReset}
            onlyPerson={phase === 'chapterTwo' && !chapterTwoInFirstScene ? chapterTwoVisiblePerson : null}
            instantGhostLayout={phase === 'chapterOneOpening' || sceneFade !== 'idle'}
          />
        </div>
        {phase === 'chapterOneOpening' && <>
          <img className="chapter-one-night-sky-layer" src={asset('./gu-memory/cloud-opening/chapter-one-night-sky-1920x3400.png')} alt="" draggable={false}/>
          <img className="chapter-one-cloud-layer" src={asset('./gu-memory/cloud-opening/cloud-opening-pure-1920x3400.png')} alt="" draggable={false}/>
          <div className="chapter-one-opening-sky-tail" aria-hidden="true"/>
        </>}
      </div>
      {phase === 'chapterOneOpening' && <p className="chapter-one-opening-quote">{t("忘川之畔，孟婆以汤渡魂，一饮而忘前尘。")}</p>}
      {phase !== 'chapterOneOpening' && phase !== 'chapterTwo' && <TaskGuide variant="chapter-one" ready={phase === 'explore' && !speaker && sceneFade === 'idle'} key="chapter-one" eyebrow="本章目标" title="聆听逝者的过往" description="请与三位亡魂分别交谈，知悉他们的经历与诉求" hint="使用“A”“D”键控制小孟婆行走，靠近人物后按“F”键开始交谈" items={chapterOneGuideOrder.map((id) => people.find((person) => person.id === id)!).map((person) => ({
        id: person.id,
        label: person.name,
        complete: heard.includes(person.id),
        detail: heard.includes(person.id) ? '已了解' : '待交谈',
      }))}/>}
      {phase === 'chapterTwo' && <TaskGuide variant="chapter-one" ready={!activeLine && (chapterTwoStage === 'walk' || chapterTwoStage === 'choice')} key="chapter-two" eyebrow="本章目标" title="探索逝者的执念" description="向三位亡魂深入了解他们放不下的原因，每次只能提出一个问题。" hint="使用“A”“D”键控制小孟婆行走，靠近人物后按“F”键开始交谈" items={people.map((person) => {
        const selected = interviewChoices[person.id];
        return {
          id: person.id,
          label: person.name,
          complete: interviewed.includes(person.id),
          detail: selected ? `问题 ${selected}` : interviewed.includes(person.id) ? '已询问' : '待询问',
        };
      })}/>}
      {phase === 'chapterTwo' && chapterTwoStage === 'choice' && chapterTwoPerson && <InterviewQuestionPanel personId={chapterTwoPerson} onSelect={chooseInterviewQuestion}/>}
      {phase === 'prologue' && activeLine && (prologueIndex > 0 || sceneFade === 'idle') && <VisualNovelDialogue key={`prologue-${prologueIndex}`} line={activeLine} onAdvance={advanceStory} eyebrow="孟婆亭" narratorEyebrow="孟婆亭" showCharacterRoles={false} openingFade={prologueIndex === 0} closingFade={activeLine.closingFade}/>}
      {phase === 'explore' && speaker && currentPerson && activeLine && <VisualNovelDialogue key={`explore-${speaker}-${dialoguePage}`} line={activeLine} onAdvance={advanceStory} eyebrow="孟婆亭" narratorEyebrow="孟婆亭" showCharacterRoles={false} openingFade={activeLine.openingFade} closingFade={activeLine.closingFade}/>}
      {phase === 'argument' && !argumentFinished && activeLine && sceneFade === 'idle' && <VisualNovelDialogue key={`argument-${argumentIndex}`} line={activeLine} onAdvance={advanceStory} eyebrow="孟婆亭" narratorEyebrow="孟婆亭" openingFade={activeLine.openingFade} closingFade={activeLine.closingFade}/>}
      {phase === 'chapterTwo' && activeLine && (chapterTwoStage !== 'summary' || sceneFade === 'idle') && <VisualNovelDialogue line={activeLine} onAdvance={advanceChapterTwo} openingFade={activeLine.openingFade || chapterTwoStage === 'intro' && chapterTwoIndex === 0} closingFade={activeLine.closingFade} eyebrow={chapterTwoInFirstScene ? '孟婆亭' : '引魂廊'} narratorEyebrow={chapterTwoInFirstScene ? '孟婆亭' : '引魂廊'}/>}
    </section>}

    {phase === 'chapterThreeQuestioning' && <section className="explore-screen chapter-one-screen chapter-three-questioning" aria-label={t("第三章 · 质问")}>
      <BridgeWorld
        speed={speed}
        backgroundColor={config.ui_background?.value ?? '#17161d'}
        heardCount={3}
        blocked
        npcsSpread
        onTalk={() => {}}
      />
      <ChapterSettingsDock/>
      {questioningLine && (questioningIndex > 0 || questioningStage !== 'opening' || sceneFade === 'idle') && <VisualNovelDialogue
        key={`questioning-${questioningIndex}`}
        line={questioningLine}
        onAdvance={advanceQuestioning}
        eyebrow="孟婆亭"
        narratorEyebrow="孟婆亭"
        showCharacterRoles={false}
        openingFade={questioningIndex === 0}
        closingFade={questioningLine.closingFade}
      />}
      {questioningStage === 'linChoice' && <section className="interview-choice-panel chapter-three-response-choice" aria-label={t("选择如何回应林秀")}>
        <header className="interview-choice-heading">
          <h2>{t("你选择：")}</h2>
        </header>
        <div className="interview-choice-duo">
          <button onClick={() => chooseLinResponse('comfort')}>
            <b>{t("选项一、安慰她。")}</b><span>{t("执念可以与爱共存。")}</span>
          </button>
          <button onClick={() => chooseLinResponse('question')}>
            <b>{t("选项二、质问她。")}</b><span>{t("执念对爱而言是无法忽视的阻碍。")}</span>
          </button>
        </div>
      </section>}
      {questioningStage === 'jinChoice' && <section className="interview-choice-panel chapter-three-response-choice" aria-label={t("选择如何回应金万山")}>
        <header className="interview-choice-heading">
          <h2>{t("你选择：")}</h2>
        </header>
        <div className="interview-choice-duo">
          <button onClick={() => chooseJinResponse('question')}>
            <b>{t("选项一、质问他。")}</b><span>{t("对于人命，你尚未麻木。")}</span>
          </button>
          <button onClick={() => chooseJinResponse('understand')}>
            <b>{t("选项二、理解他。")}</b><span>{t("忧惧确是避无可避。")}</span>
          </button>
        </div>
      </section>}
      {questioningStage === 'guChoice' && <section className="interview-choice-panel chapter-three-response-choice" aria-label={t("选择如何回应顾沉")}>
        <header className="interview-choice-heading">
          <h2>{t("你选择：")}</h2>
        </header>
        <div className="interview-choice-duo">
          <button onClick={() => chooseGuResponse('accuse')}>
            <b>{t("选项一、指出他的过错。")}</b><span>{t("你的怨愤并非仇恨。")}</span>
          </button>
          <button onClick={() => chooseGuResponse('acknowledge')}>
            <b>{t("选项二、承认他受到的伤害。")}</b><span>{t("对与错，的确不能简单分辨。")}</span>
          </button>
        </div>
      </section>}
    </section>}

    {phase === 'chapterThreeEnding' && <section className="chapter-end chapter-three-ending">
      <EndSeal/>
      <h2>{t("第三章终了")}</h2>
      <span className="end-rule"/>
      <p className="chapter-one-ending-note">{t("当一切真相袒露，唯有短命而无知的人类，仍会选择坚持自己的执念。")}</p>
    </section>}

    {phase === 'ending' && <section className="chapter-end chapter-one-ending">
      <EndSeal/>
      <h2>{t("第一章终了")}</h2>
      <span className="end-rule"/>
      <p className="chapter-one-ending-note chapter-one-ending-note--single-line">{t("不甘离去的魂灵，对于常年游走于生死与遗忘之间的孟婆而言，实在是常见之物。")}</p>
    </section>}
    {phase === 'chapterTwoEnding' && <section className="chapter-end chapter-two-ending">
      <EndSeal/>
      <h2>{t("第二章终了")}</h2>
      <span className="end-rule"/>
      <p className="chapter-one-ending-note">{t("记忆是很奇妙的东西，当记忆被摊开，它骗得了自己，却骗不了别人。")}</p>
    </section>}
    {phase === 'soupRefusal' && <SoupRefusalCutscene active={sceneFade === 'idle'} onFinish={finishSoupRefusal} renderDialogue={(line, index, _total, onAdvance) => <VisualNovelDialogue key={`soup-refusal-${index}`} line={line} onAdvance={onAdvance} eyebrow="孟婆亭" showPortrait={false} openingFade={line.openingFade} closingFade={line.closingFade}/>}/>}
    {phase === 'chapterFour' && <ChapterFour
      onContinue={(winner) => setPhase(winner === 'lin' ? 'linEnding' : winner === 'jin' ? 'jinEnding' : 'guEnding')}
      sceneRevealComplete={sceneFade === 'idle'}
      walkSpeed={config.chapter_four_walk_speed?.value ?? 100}
    />}
    {phase === 'linEnding' && <LinEndingChapter onComplete={finishChapterFive}/>}
    {phase === 'jinEnding' && <JinEndingChapter onComplete={finishChapterFive}/>}
    {phase === 'guEnding' && <GuEndingChapter onComplete={finishChapterFive}/>}
    {phase === 'epilogue' && <EpilogueSequence onComplete={finishChapterFive}/>}
    {phase === 'memoryCorridor' && <section className="explore-screen memory-corridor" aria-label="引魂廊 · 记忆之间">
      <BridgeWorld speed={speed} backgroundColor={config.ui_background?.value ?? '#17161d'} heardCount={0} blocked={memoryCorridorDialogue || sceneFade !== 'idle'} npcsSpread chapterTwo memoryTarget={memoryTarget} availablePeople={memoryTarget === 'chapterFour' ? [] : [memoryTarget]} onTalk={continueFromMemoryCorridor} onJudgment={continueFromMemoryCorridor}/>
      {memoryCorridorDialogue && sceneFade === 'idle' && <VisualNovelDialogue eyebrow="引魂廊" openingFade line={{ speaker: 'mengpo', text: t(memoryCorridorLines[memoryTarget]) }} onAdvance={() => setMemoryCorridorDialogue(false)}/>}
    </section>}
    {phase === 'jinChapter' && <JinChapter
      onExit={() => setPhase('menu')}
      onMemoryComplete={continueToGuMemory}
      homeMusicSrc={jinMemoryHomeBgmSrc}
      caveMusicSrc={jinMemoryCaveBgmSrc}
      musicEnabled={config.audio_music_enabled?.value ?? true}
      bgmVolume={musicVolume}
      sceneRevealComplete={sceneFade === 'idle'}
    />}
    {phase === 'linMemory' && <LinMemoryChapter
      onExit={() => setPhase('menu')}
      onMemoryComplete={continueToJinChapter}
      chaseSpeed={config.lin_chase_speed?.value ?? 90}
      bgmSrc={linMemoryBgmSrc}
      musicEnabled={config.audio_music_enabled?.value ?? true}
      bgmVolume={musicVolume}
      sceneRevealComplete={sceneFade === 'idle'}
    />}
    {phase === 'guMemory' && <GuMemoryChapter onExit={() => setPhase('menu')} onMemoryComplete={() => returnFromMemory('chapterFour')} sceneRevealComplete={sceneFade === 'idle'} settings={{
      hapticEnabled: config.gu_vibration_enabled?.value ?? true,
      screenShakeEnabled: config.gu_shake_enabled?.value ?? true,
      earlyInterval: config.gu_early_shake_interval?.value ?? 2.5,
      earlyStrength: config.gu_early_shake_strength?.value ?? 12,
    }}/>}
    {phase === 'guMemoryPrestory' && <GuMemoryPrestoryScene onExit={returnToMainMenu} sceneRevealComplete={sceneFade === 'idle'} />}
    {sceneFade !== 'idle' && <div className={`scene-mask scene-mask-${sceneFade} scene-mask-target-${fadeTarget}`} aria-hidden="true" onAnimationEnd={completeSceneMask}/>}
  </main></ChapterSettingsContext.Provider></LanguageContext.Provider>;
}

async function bootstrap() {
  let initialConfig: Config = {};
  try {
    const response = await fetch('./config.json');
    if (!response.ok) throw new Error(`config.json returned ${response.status}`);
    initialConfig = await response.json() as Config;
  } catch (error) {
    console.warn('[config] failed to load runtime configuration', error);
  }
  initializeAssetUrls(initialConfig);
  createRoot(document.getElementById('root')!).render(<App initialConfig={initialConfig} />);
}

void bootstrap();
