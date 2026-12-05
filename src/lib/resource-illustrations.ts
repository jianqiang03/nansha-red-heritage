/** Independent cover/detail panels. Every resource has its own pair; no shared scene fallback. */
const groups = {
  "forts-east": ["dajiao-fort", "puzhou-fort", "shanghengdang-fort"],
  "forts-west": ["xiahengdang-fort", "dahu-fort", "jiaomen-fort"],
  remembrance: ["martyr-roll", "yang-caisheng-tomb", "wu-chaoke-tomb"],
  lanhe: ["xian-xinghai-memorial", "sanshenggong-site", "yangzhong-park"],
  culture: ["qinglianwan", "shuangyong-park", "fok-memorial"],
};
const captions: Record<string, [string, string]> = {
  "dajiao-fort": ["依山临江的海防阵地", "炮位、通道与弹药储存，共同构成山地防御工事"],
  "puzhou-fort": ["山梁上的炮台", "从门楼到炮巷，阅读炮台的空间组织"],
  "shanghengdang-fort": ["江中岛屿与海防", "临水的炮位，回应江面航道的防御需要"],
  "xiahengdang-fort": ["上下横档的水道关系", "后膛火炮的引入，推动虎门防御工事的近代化"],
  "dahu-fort": ["岛岸间的历史遗存", "从基础与建筑材料，寻找旧时炮台的痕迹"],
  "jiaomen-fort": ["湖畔步道上的海防记忆", "高地烽火与水道炮台，组成瞭望、联络与防御网络"],
  "martyr-roll": ["大角山上的追思", "以鲜花寄托哀思，以姓名铭记牺牲"],
  "yang-caisheng-tomb": ["乡土中的英烈纪念", "农具、补锅工具与军用挎包，串起离乡从军前后的生活"],
  "wu-chaoke-tomb": ["水乡的纪念空间", "河涌、田地与村落，是理解当地剿匪历史的地理背景"],
  "xian-xinghai-memorial": ["水乡深处的音乐记忆", "从船桨与咸水歌，追溯音乐创作的民间根源"],
  "sanshenggong-site": ["榕树与榄核涌", "汽船与双桅帆船，连接榄核农民自卫军的水路行动"],
  "yangzhong-park": ["水乡人物的抗战记忆", "乡村生产与水路交通，构成榄核抗日队伍成长的地方背景"],
  "qinglianwan": ["白鹭、青莲与湿地", "红树林中的讲学船，让自然观察与主题教育同行"],
  "shuangyong-park": ["融入游园生活的双拥文化", "沿园路读展板，在日常游览中了解双拥历史"],
  "fok-memorial": ["庭院中的家国情怀", "从航运、渡口到城市建设，阅读霍英东与南沙的联系"],
};
export function resourceIllustration(id: string, detail = false) {
  for (const [group, ids] of Object.entries(groups)) {
    const row = ids.indexOf(id);
    if (row !== -1) return {
      src: `/images/resources/unique/${group}.webp`,
      backgroundPosition: `${detail ? 100 : 0}% ${row * 50}%`,
      caption: captions[id][detail ? 1 : 0],
    };
  }
  return null;
}
