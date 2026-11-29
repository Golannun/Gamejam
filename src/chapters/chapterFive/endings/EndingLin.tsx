import type { ChapterScene, EndingDefinition } from '../chapterFiveData';
import { sharedSegments } from '../chapterFiveData';
import EndingTitle from '../components/EndingTitle';

const verdictScene: ChapterScene = {
  id: 'lin-verdict',
  phase: 'ending',
  act: '第一幕 · 最终裁定',
  background: 'sansheng-bank',
  cast: ['mengpo', 'lin', 'jin', 'gu'],
  lines: [
    {
      speaker: 'lin',
      text: '是我吗？我真的还能记得她？',
      expression: 'surprised',
      action: 'stone-highlight',
      lockMs: 2600,
    },
    { speaker: 'mengpo', text: '是。你可以带着前世的记忆转世。', expression: 'serious' },
    {
      speaker: 'lin',
      text: '太好了……我还能记得她的模样。只要我还记得，就还有机会找到她。',
      expression: 'sad',
      action: 'photo-tremble',
      lockMs: 2200,
    },
  ],
};

const soupScene: ChapterScene = {
  id: 'lin-soup',
  phase: 'soup',
  act: '第二幕 · 饮汤送别',
  background: 'sansheng-bank',
  cast: ['mengpo', 'lin', 'jin', 'gu'],
  lines: [
    sharedSegments.soupOfferStage('jin', 'gu'),
    ...sharedSegments.jinResistSequence,
    ...sharedSegments.guAcceptSequence,
  ],
};

const afterlifeSearchScene: ChapterScene = {
  id: 'lin-afterlife-search',
  phase: 'afterlife',
  act: '第三幕 · 来世片段',
  background: 'afterlife-lin-desk',
  cast: ['lin'],
  caption: '林秀 · 迟来的线索',
  sub: '带着记忆转世',
  lines: [
    { speaker: 'narrator', text: '林秀带着前世的记忆转世。她没有忘记那个走失的女儿，也没有忘记自己曾经寻找她的漫长岁月。' },
    { speaker: 'narrator', text: '这一世，她失去了前世的身份和社会关系，只能从头开始寻找。' },
    {
      speaker: 'lin',
      text: '是她……我不会认错的。',
      expression: 'surprised',
      action: 'photo-tremble',
      lockMs: 2400,
    },
    { speaker: 'narrator', text: '几十年过去，照片上的女儿早已从当年那个稚嫩的孩子，变成了一位满头白发的老人。' },
    { speaker: 'narrator', text: '可林秀还是一眼认出了她。' },
    {
      speaker: 'narrator',
      stage: true,
      text: '画面定格在林秀紧握照片的手上，渐渐淡出。',
      action: 'fade-black',
      lockMs: 2200,
    },
  ],
};

export const endingLin: EndingDefinition = {
  winner: 'lin',
  index: '结局一',
  title: '痴念未了',
  summary: '林秀获得保留记忆资格。她带着记忆寻找女儿，最终在照片中认出已经白发苍苍的女儿。',
  scenes: [verdictScene, soupScene, afterlifeSearchScene, sharedSegments.afterlifeJinCurse, sharedSegments.afterlifeGuOfficeRestart],
};

export default function EndingLin() {
  return <EndingTitle variant="branch" ending={endingLin} />;
}
