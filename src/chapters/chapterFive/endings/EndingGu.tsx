import type { ChapterScene, EndingDefinition } from '../chapterFiveData';
import { sharedSegments } from '../chapterFiveData';
import EndingTitle from '../components/EndingTitle';

const verdictScene: ChapterScene = {
  id: 'gu-verdict',
  phase: 'ending',
  act: '第一幕 · 最终裁定',
  background: 'sansheng-bank',
  cast: ['mengpo', 'lin', 'jin', 'gu'],
  lines: [
    {
      speaker: 'gu',
      text: '看来，您最终更相信我。',
      action: 'stone-highlight',
      lockMs: 2600,
    },
    {
      speaker: 'mengpo',
      text: '我作出这个决定，并不意味着你所做的一切都可以被抹去。',
      expression: 'serious',
    },
    { speaker: 'gu', text: '我明白。可至少，我还能记住他。', expression: 'serious' },
    {
      speaker: 'lin',
      text: '你真的还要继续报仇吗？如果下一世还是被仇恨牵着走，又有什么意义呢？',
      expression: 'sad',
    },
    { speaker: 'gu', text: '有些事情，我无法当作从未发生过。', expression: 'angry' },
    { speaker: 'jin', text: '哼，带着一身仇怨去投胎，也未必是什么好事。', expression: 'bitter' },
    { speaker: 'gu', text: '那是我的事。', expression: 'serious' },
  ],
};

const soupScene: ChapterScene = {
  id: 'gu-soup',
  phase: 'soup',
  act: '第二幕 · 饮汤送别',
  background: 'sansheng-bank',
  cast: ['mengpo', 'lin', 'jin', 'gu'],
  lines: [
    sharedSegments.soupOfferStage('lin', 'jin'),
    ...sharedSegments.linSoupSequence,
    ...sharedSegments.jinResistSequence,
  ],
};

const afterlifeFilesScene: ChapterScene = {
  id: 'gu-afterlife-files',
  phase: 'afterlife',
  act: '第三幕 · 来世片段',
  background: 'afterlife-gu-revenge',
  cast: ['gu'],
  caption: '顾沉 · 复仇的延续',
  sub: '带着记忆转世',
  lines: [
    { speaker: 'narrator', text: '顾沉带着前世的记忆转世。他没有忘记朋友的面孔，也没有忘记自己死去的那一刻。' },
    { speaker: 'gu', text: '终于……让我找到你了。', expression: 'hate' },
  ],
};

const afterlifeHomeScene: ChapterScene = {
  id: 'gu-afterlife-home',
  phase: 'afterlife',
  act: '第三幕 · 来世片段',
  background: 'afterlife-gu-home',
  cast: ['gu', 'elder'],
  caption: '顾沉 · 复仇的延续',
  sub: '故人重逢',
  lines: [
    { speaker: 'narrator', text: '一处普通的住所。一名白发苍苍的老人独自生活，坐在桌前看报。敲门声响起，他起身开门，看见一个陌生年轻人。' },
    { speaker: 'elder', text: '年轻人，你找谁？', portrait: 'elder', expression: 'neutral' },
    {
      speaker: 'narrator',
      stage: true,
      text: '顾沉缓缓抬起头，眼神中透出压抑多年的恨意。',
      action: 'gu-hate',
      lockMs: 2400,
    },
    { speaker: 'gu', text: '你不记得我了？', expression: 'hate' },
    {
      speaker: 'narrator',
      stage: true,
      text: '老人望着他的眼睛，神情忽然一滞。前世顾沉倒在血泊中的画面一闪而过，再切回现实。',
      action: 'flashback-blood',
      lockMs: 3200,
    },
    { speaker: 'elder', text: '你……你是顾沉？', portrait: 'elder', expression: 'surprised' },
    {
      speaker: 'narrator',
      stage: true,
      text: '顾沉一步步走进屋内，房门缓缓关上。镜头停留在门外，随后传来一声沉闷的响动。',
      action: 'door-close',
      lockMs: 3600,
    },
    { speaker: 'narrator', text: '这一次，顾沉终于报了仇。' },
    { speaker: 'narrator', text: '可一个人的仇恨，终究要由另一个人来偿还。前世的恩怨尚未消散，新的仇恨又已种下。' },
    { speaker: 'narrator', text: '冤冤相报，何时能了？', action: 'fade-black' },
  ],
};

export const endingGu: EndingDefinition = {
  winner: 'gu',
  index: '结局三',
  title: '嗔怨未断',
  summary: '顾沉获得保留记忆资格。他终于报了仇，可前世的恩怨未散，新的仇恨又已种下。',
  scenes: [verdictScene, soupScene, afterlifeFilesScene, afterlifeHomeScene, sharedSegments.afterlifeLinPark, sharedSegments.afterlifeJinCurse],
};

export default function EndingGu() {
  return <EndingTitle variant="branch" ending={endingGu} />;
}
