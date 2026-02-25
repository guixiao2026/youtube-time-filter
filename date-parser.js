const YTF_DateParser = (() => {
  const UNITS = [
    {
      days: 365,
      patterns: [
        /year/i, /年/, /año/i, /an[ns]?ée?s?/i,
        /jahr/i, /год|лет/i, /anno|anni/i,
        /ano/i, /년/
      ]
    },
    {
      days: 30,
      patterns: [
        /month/i, /個月/, /个月/, /か月/, /개월/,
        /mes/i, /mois/i, /monat/i,
        /месяц/i, /mes[ei]/i
      ]
    },
    {
      days: 7,
      patterns: [
        /week/i, /週/, /周/, /주/,
        /semana/i, /semaine/i, /woche/i,
        /недел/i, /settiman/i
      ]
    },
    {
      days: 1,
      patterns: [
        /day/i, /天/, /日前/, /일/,
        /d[ií]a/i, /jour/i, /tag/i,
        /дн|день|дней/i, /giorn/i
      ]
    },
    {
      days: 1 / 24,
      patterns: [
        /hour/i, /小時/, /小时/, /時間前/, /시간/,
        /hora/i, /heure/i, /stunde/i,
        /час/i, /or[ae]/i
      ]
    },
    {
      days: 1 / 1440,
      patterns: [
        /minute/i, /分鐘/, /分钟/, /分前/, /분/,
        /minuto/i, /минут/i, /minut/i
      ]
    },
    {
      days: 0,
      patterns: [
        /second/i, /秒/, /秒前/, /초/,
        /segundo/i, /seconde/i, /sekunde/i,
        /секунд/i
      ]
    }
  ];

  function parse(text) {
    if (!text || typeof text !== "string") return -1;
    const cleaned = text.trim().toLowerCase();
    if (!cleaned) return -1;

    const numMatch = cleaned.match(/(\d+)/);
    const num = numMatch ? parseInt(numMatch[1], 10) : 1;

    for (const unit of UNITS) {
      for (const pattern of unit.patterns) {
        if (pattern.test(cleaned)) {
          return Math.ceil(num * unit.days);
        }
      }
    }

    return -1;
  }

  return { parse };
})();
