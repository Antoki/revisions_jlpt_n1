import { describe, expect, it } from "vitest";
import {
  assembledSentence,
  getSentenceBuild,
  starPieceIndex,
} from "./sentence-build";

const expected = [
  {
    answer: 1,
    sentence:
      "どんなに高かろうがどうしても手に入れたいと思わせるほどのすばらしい作品だった。",
  },
  { answer: 1, sentence: "本日はお礼かたがたこちらに伺った次第です。" },
  { answer: 3, sentence: "犯人は人質とひきかえに大金を要求した。" },
  { answer: 1, sentence: "空が暗くなるや大粒の雨が降り出した。" },
  {
    answer: 3,
    sentence: "この島は隔離された環境であるがゆえに、動植物が独自の進化を遂げた。",
  },
  {
    answer: 2,
    sentence: "パスポートをいったいどこにしまったのやら、まったく思い出せない。",
  },
  {
    answer: 3,
    sentence: "少子高齢化に悩んでいるのは我が国に限ったことではない。",
  },
  {
    answer: 1,
    sentence: "年をとったせいか聞いたそばから忘れてしまうので困っている。",
  },
  {
    answer: 2,
    sentence:
      "平日ですら行列ができる人気店とあって連休ともなると500人からの客が来るという。",
  },
  {
    answer: 4,
    sentence:
      "彼のレポートは何度も検討を重ねただけあって他の学生のとは比べものにならないほど濃い内容のものだった。",
  },
  {
    answer: 2,
    sentence: "前もって予約しておいたおかげで長い時間並ばずにすんだ。",
  },
  {
    answer: 1,
    sentence: "どんなに大変でも、必ずやると言った手前やらないわけにはいかない。",
  },
  {
    answer: 2,
    sentence: "独立の機会は今をおいてほかにないと思い思い切って店長に打ち明けた。",
  },
  {
    answer: 1,
    sentence:
      "数えればきりがないほど失敗を繰り返してきたがそれでもあきらめなかったからこそ、今の地位があるのだと思う。",
  },
  {
    answer: 4,
    sentence:
      "あまりに疲れていたので、うちへ帰っても食事はおろか着替えすらせずに、そのままベッドに倒れこんだ。",
  },
  {
    answer: 2,
    sentence:
      "終業のベルが鳴るが早いか生徒たちは運動場へ飛び出していった。",
  },
  {
    answer: 1,
    sentence:
      "この映画は脚本の完成度はもちろんのことわずかな効果音に至るまで徹底的に計算されている。",
  },
  {
    answer: 2,
    sentence:
      "長年の努力が報われなかった彼の胸中を思うと同情の涙を禁じ得ない。",
  },
  {
    answer: 3,
    sentence: "突然の知らせに彼がどれほど驚いたかは想像にかたくない。",
  },
  {
    answer: 1,
    sentence:
      "この料理は素材の良さが熟練の技と相まって見事な味わいを生み出している。",
  },
  {
    answer: 1,
    sentence: "両親の切実な心配をよそに単身で海外へ旅立ってしまった。",
  },
  {
    answer: 1,
    sentence:
      "今回の契約内容に問題がないか、現行の法律に照らして確認する必要がある。",
  },
  {
    answer: 2,
    sentence: "彼は自らの無実を証明せんがために有力な証人を求めて奔走した。",
  },
  {
    answer: 2,
    sentence:
      "国の政治を担う議員たるもの国民の信頼を裏切るような行為は許されない。",
  },
  {
    answer: 2,
    sentence:
      "経験豊富な医師ともあろうものが基本的な確認を怠るとは信じがたい。",
  },
  {
    answer: 1,
    sentence:
      "在学中に留学したいと思っていたが、費用のめどが立たないまま行けずじまいだった。",
  },
  {
    answer: 1,
    sentence:
      "無事に運転免許を取得したとはいうものの交通量の多い道路を走るのは怖い。",
  },
  {
    answer: 1,
    sentence:
      "健康のために毎朝走るようになってからというもの風邪ひとつ引かなくなった。",
  },
  {
    answer: 3,
    sentence: "決断の早い姉にひきかえ妹は何を選ぶにも時間がかかる。",
  },
  {
    answer: 3,
    sentence:
      "地域の皆様が一日も早く平穏な日常を取り戻されることを願ってやみません。",
  },
];

describe("sentence build", () => {
  const items = getSentenceBuild();

  it("covers all thirty drill items in order", () => {
    expect(items.map((item) => item.id)).toEqual(
      expected.map((_, index) => index + 1),
    );
  });

  it("places each star on the answer-key piece", () => {
    items.forEach((item, index) => {
      expect(item.pieces).toHaveLength(4);
      expect(new Set(item.pieces).size).toBe(4);
      expect(item.order).toHaveLength(4);
      expect(new Set(item.order)).toEqual(new Set([0, 1, 2, 3]));
      expect(starPieceIndex(item) + 1).toBe(expected[index].answer);
      expect(assembledSentence(item)).toBe(expected[index].sentence);
      expect(item.explanation.length).toBeGreaterThan(0);
      expect(item.meaning.length).toBeGreaterThan(0);
    });
  });
});
