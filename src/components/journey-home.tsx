import Link from "next/link";
import { Phrases } from "@/components/inscription";

const intro =
  "沿珠江口海防遗址，了解南沙近代海防历史。蒲洲炮台、广州市海防教育基地与霍英东纪念馆，分别展示海防遗产与人物事迹。";

const stops = [
  {
    id: "dajiao-fort",
    href: "/resources/dajiao-fort",
    className: "stop-base",
    nameLines: ["广州市", "海防教育基地"],
    line: "以大角山炮台遗址为主体，展示珠江口近代海防历史。",

  },
  {
    id: "puzhou-fort",
    href: "/resources/puzhou-fort",
    className: "stop-puzhou",
    nameLines: ["蒲洲炮台"],
    line: "与大角山炮台相望，是虎门海防第一道防线的重要炮台。",

  },
  {
    id: "fok-memorial",
    href: "/resources/fok-memorial",
    className: "stop-fok",
    nameLines: ["霍英东纪念馆"],
    line: "以实物、文字和影像介绍霍英东生平事迹，位于南沙天后宫西北角。",

  },
];

export function JourneyHome() {
  return (
    <section className="journey journey-scroll" aria-label="南沙海防红色文化之旅">
      <header className="journey-head">
        <h1 className="journey-title">
          <span>南沙海防</span><span>红色文化之旅</span>
        </h1>
        <p className="journey-subtitle">蒲洲炮台 <span aria-hidden="true"> / </span> 广州市海防教育基地 <span aria-hidden="true"> / </span> 霍英东纪念馆</p>
        <p className="journey-intro">
          <Phrases text={intro} />
        </p>

      </header>

      <nav className="journey-board" aria-label="三个点位">
        <svg className="heritage-route" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
          <path d="M440 45 C350 140 890 170 800 345 S190 330 275 570 S860 630 740 900" fill="none" stroke="#efb68b" strokeWidth="24" />
          <path d="M440 45 C350 140 890 170 800 345 S190 330 275 570 S860 630 740 900" fill="none" stroke="#bf3b28" strokeWidth="15" />
          <g fill="#bf3b28" stroke="#f6d7b1" strokeWidth="4"><circle cx="440" cy="45" r="15"/><circle cx="275" cy="570" r="15"/><circle cx="740" cy="900" r="15"/></g>
        </svg>
        {stops.map((stop) => (
          <Link key={stop.id} href={stop.href} className={`stop-link ${stop.className}`}>
            <span className="stop-art" aria-hidden="true">
              <span className="heritage-art" />
            </span>
            <span className="stop-copy">
              <span className="stop-name">
                {stop.nameLines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </span>
              <span className="stop-line">
                <Phrases text={stop.line} />
              </span>
              <span className="stop-explore">阅读记述与出处</span>
            </span>
          </Link>
        ))}
      </nav>
      <footer className="journey-end">
        <p className="journey-motto">重走海防路线，读懂南沙记忆</p>
        <div className="journey-actions">
          <Link href="/resources" className="primary-link">探索资源名录</Link>
          <Link href="/map" className="secondary-link">在地图上查看</Link>
        </div>
        <p className="illustration-note">插画为艺术示意，不代表建筑实景；点位关系为阅读编排，请以地图位置为准。</p>
      </footer>
    </section>
  );
}
