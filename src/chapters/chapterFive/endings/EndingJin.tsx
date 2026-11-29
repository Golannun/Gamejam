import type { ChapterScene, EndingDefinition } from '../chapterFiveData';
import { sharedSegments } from '../chapterFiveData';
import EndingTitle from '../components/EndingTitle';

const verdictScene: ChapterScene = {
  id: 'jin-verdict',
  phase: 'ending',
  act: '第一幕 · 最终裁定',
  background: 'sansheng-bank',
  cast: ['mengpo', 'lin', 'jin', 'gu'],
  lines: [
    {
      speaker: 'jin',
      text: '哈哈！果然还是我！只要我还记得藏宝的地方，就有机会重新开始！',
      expression: 'smile',
      action: 'stone-highlight',
      lockMs: 2600,
    },
    {
      speaker: 'gu',
      text: '为了财富连别人的性命都能牺牲，没想到最后还是让你得了这个机会。',
      expression: 'angry',
    },
    { speaker: 'jin', text: '过去的事就不必再提了。我只要能记住该记住的东西就够了。' },
    {
      speaker: 'mengpo',
      text: '你可以带着记忆转世，但前世的因果，并不会因为换了一世就消失。',
      expression: 'serious',
    },
    { speaker: 'jin', text: '我知道了。' },
  ],
};

const soupScene: ChapterScene = {
  id: 'jin-soup',
  phase: 'soup',
  act: '第二幕 · 饮汤送别',
  background: 'sansheng-bank',
  cast: ['mengpo', 'lin', 'jin', 'gu'],
  lines: [
    sharedSegments.soupOfferStage('lin', 'gu'),
    ...sharedSegments.linSoupSequence,
    { speaker: 'gu', text: '没想到最后竟然是他赢了。', expression: 'bitter' },
    { speaker: 'mengpo', text: '裁定已经作出。你也该放下过去了。', expression: 'serious' },
    {
      speaker: 'narrator',
      stage: true,
      text: '顾沉饮下孟婆汤，忘却前世恩怨。',
      action: 'soup-drink-gu',
      lockMs: 3400,
    },
    { speaker: 'gu', text: '罢了。看来这笔账，终究是没机会再算了。' },
  ],
};

const afterlifeRitualScene: ChapterScene = {
  id: 'jin-afterlife-ritual',
  phase: 'afterlife',
  act: '第三幕 · 来世片段',
  background: 'afterlife-jin-ritual',
  cast: ['jin'],
  caption: '金万山 · 交易的延续',
  sub: '带着记忆转世',
  lines: [
    { speaker: 'narrator', text: '金万山带着前世的记忆转世。他很快找到了藏宝地点，也重新取回了那些祭祀器物和仪式记录。' },
    { speaker: 'jin', text: '只要继续供奉，就能保住这一世的财富和性命。', expression: 'smile' },
    { speaker: 'narrator', text: '他再次走上了以他人性命换取财富的道路，他将永生永世不得从这条路上超脱。', action: 'fade-black' },
  ],
};

export const endingJin: EndingDefinition = {
  winner: 'jin',
  index: '结局二',
  title: '贪念不息',
  summary: '金万山获得保留记忆资格。他继续供奉邪神、以他人性命换取财富，永生不得超脱。',
  scenes: [verdictScene, soupScene, afterlifeRitualScene, sharedSegments.afterlifeLinPark, sharedSegments.afterlifeGuOfficeTrust],
};

export default function EndingJin() {
  return <EndingTitle variant="branch" ending={endingJin} />;
}
