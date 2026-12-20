const dungeonData={
  "dungeons": [
    {
      "id": "forest",
      "name": "森",
      "title": "木漏れ日の森",
      "rounds": 3,
      "level": 2,
      "prereq": null,
      "normal": [
        0,
        1,
        2
      ],
      "rare": [
        6
      ],
      "bosses": [
        9
      ],
      "text": "獣道の奥に、山へ続く古い道を守る巨樹が立っている。",
      "rareRate": 0.25
    },
    {
      "id": "cave",
      "name": "洞窟",
      "title": "晶石の洞窟",
      "rounds": 5,
      "level": 5,
      "prereq": "forest",
      "normal": [
        3,
        5,
        10,
        11
      ],
      "rare": [
        19
      ],
      "bosses": [
        7,
        12
      ],
      "text": "森の先の旧採掘場。晶石が残る坑道の奥から、今も石を運ぶ音が響く。",
      "rareRate": 0.22
    },
    {
      "id": "underworld",
      "name": "冥界",
      "title": "灯りのない冥界",
      "rounds": 10,
      "level": 8,
      "prereq": "cave",
      "normal": [
        4,
        13,
        14,
        15,
        16
      ],
      "rare": [
        20
      ],
      "bosses": [
        8,
        17,
        18
      ],
      "text": "亡者の渡し場には、ときおり生きた人の荷が流れ着く。",
      "rareRate": 0.18
    }
  ],
  "additions": [
    [
      {
        "name": "森哭きの巨樹",
        "symbol": "樹",
        "hp": 20,
        "style": "枝がきしむと大振り",
        "script": [
          "wall",
          "heavy",
          "jab",
          "wall",
          "jab"
        ],
        "xp": 6,
        "rank": "boss"
      },
      "weeping-tree",
      [
        "巨樹の心材",
        "hp",
        4,
        "最大HP＋4"
      ]
    ],
    [
      {
        "name": "晶翼コウモリ",
        "symbol": "晶",
        "hp": 17,
        "style": "速い連続攻撃",
        "script": [
          "jab",
          "jab",
          "wall",
          "jab"
        ],
        "xp": 4,
        "rank": "common"
      },
      "crystal-bat",
      [
        "晶翼の欠片",
        "start",
        1,
        "開始時の気力＋1"
      ]
    ],
    [
      {
        "name": "鉱箱ミミック",
        "symbol": "箱",
        "hp": 21,
        "style": "守りから大振り",
        "script": [
          "wall",
          "heavy",
          "wall",
          "jab"
        ],
        "xp": 4,
        "rank": "uncommon"
      },
      "ore-mimic",
      [
        "鉱箱の金具",
        "def",
        1,
        "受けるダメージ−1"
      ]
    ],
    [
      {
        "name": "晶洞の大百足",
        "symbol": "晶",
        "hp": 29,
        "style": "毎ターン行動を抽選",
        "randomMoves": true,
        "script": [
          "jab"
        ],
        "xp": 8,
        "rank": "boss"
      },
      "crystal-centipede",
      [
        "大百足の鎧片",
        "atk",
        2,
        "通常攻撃＋2"
      ]
    ],
    [
      {
        "name": "骸骨衛兵",
        "symbol": "骨",
        "hp": 20,
        "style": "構えと小技を交互に",
        "script": [
          "wall",
          "jab",
          "wall",
          "jab"
        ],
        "xp": 5,
        "rank": "common"
      },
      "skeletal-sentry",
      [
        "骸骨の肋骨",
        "guard",
        1,
        "まもり時の被ダメージ−1"
      ]
    ],
    [
      {
        "name": "骨羽の鴉",
        "symbol": "羽",
        "hp": 17,
        "style": "素早い連続攻撃",
        "script": [
          "jab",
          "wall",
          "jab",
          "jab"
        ],
        "xp": 4,
        "rank": "common"
      },
      "bone-raven",
      [
        "骨羽",
        "risk",
        1,
        "ため中の追加ダメージ−1"
      ]
    ],
    [
      {
        "name": "火車の亡霊",
        "symbol": "火",
        "hp": 22,
        "style": "大振りと予告不能",
        "masked": true,
        "script": [
          "heavy",
          "jab",
          "wall",
          "jab",
          "wall"
        ],
        "xp": 5,
        "rank": "uncommon"
      },
      "spectral-wheels",
      [
        "冥火の煤",
        "spell",
        2,
        "必殺ダメージ＋2"
      ]
    ],
    [
      {
        "name": "墓守の冥犬",
        "symbol": "牙",
        "hp": 23,
        "style": "大振りのあとは息を整える",
        "script": [
          "heavy",
          "wall",
          "jab",
          "wall"
        ],
        "xp": 5,
        "rank": "uncommon"
      },
      "grave-hound",
      [
        "冥犬の黒牙",
        "heal",
        2,
        "必殺時にHPを2回復"
      ]
    ],
    [
      {
        "name": "冥府の渡し守",
        "symbol": "渡",
        "hp": 32,
        "style": "ためを連続すると反撃",
        "reactive": true,
        "script": [
          "wall",
          "jab",
          "wall",
          "heavy"
        ],
        "xp": 9,
        "rank": "boss"
      },
      "ferryman",
      [
        "渡し守の古銭",
        "guardKi",
        1,
        "まもりで気力＋1"
      ]
    ],
    [
      {
        "name": "骸冠の竜",
        "symbol": "竜",
        "hp": 36,
        "style": "ときどき予告不能",
        "masked": true,
        "script": [
          "jab",
          "wall",
          "heavy",
          "jab",
          "wall"
        ],
        "xp": 10,
        "rank": "boss"
      },
      "bone-crown-dragon",
      [
        "骸冠竜の角",
        "spell",
        4,
        "必殺ダメージ＋4"
      ]
    ],
    [
      {
        "name": "晶角モグラ",
        "symbol": "晶",
        "hp": 31,
        "style": "ためを連続すると掘り返して反撃",
        "script": [
          "jab",
          "wall",
          "heavy",
          "jab",
          "heavy"
        ],
        "reactive": true,
        "loot": "b9",
        "lootRate": 0.28,
        "jabBonus": 1,
        "heavyBonus": 2,
        "pressure": 10,
        "xp": 10,
        "rank": "rare"
      },
      "prism-mole",
      [
        "晶角の原石",
        "risk",
        2,
        "ため中の追加ダメージ−2"
      ]
    ],
    [
      {
        "name": "虚ろ灯",
        "symbol": "灯",
        "hp": 41,
        "style": "ときどき予告不能",
        "script": [
          "wall",
          "heavy",
          "jab",
          "jab",
          "heavy"
        ],
        "masked": true,
        "loot": "a14",
        "lootRate": 0.25,
        "jabBonus": 2,
        "heavyBonus": 4,
        "pressure": 8,
        "xp": 15,
        "rank": "rare"
      },
      "hollow-lantern",
      [
        "虚ろ灯の残り火",
        "heal",
        3,
        "必殺時にHPを3回復"
      ]
    ]
  ],
  "recipes": {
    "b": [
      [
        "巨樹の枝剣",
        2,
        10,
        3,
        [
          [
            17,
            2
          ],
          [
            8,
            2
          ]
        ]
      ],
      [
        "晶洞の穿槍",
        4,
        13,
        4,
        [
          [
            20,
            2
          ],
          [
            18,
            3
          ]
        ]
      ],
      [
        "骸冠の大剣",
        6,
        16,
        5,
        [
          [
            26,
            2
          ],
          [
            23,
            3
          ]
        ]
      ]
    ],
    "a": [
      [
        "森守の外套",
        3,
        1,
        2,
        [
          [
            17,
            2
          ],
          [
            10,
            2
          ]
        ]
      ],
      [
        "晶殻の鎧",
        6,
        1,
        2,
        [
          [
            20,
            2
          ],
          [
            19,
            3
          ]
        ]
      ],
      [
        "冥府の祭衣",
        8,
        2,
        1,
        [
          [
            25,
            2
          ],
          [
            24,
            3
          ]
        ]
      ]
    ]
  }
};

// Dedicated snow encounters; append-only trail and codex IDs.
const frostRoster=[
 [{name:'雪跳び兎',omens:{jab:['雪跳び','雪面を蹴って飛び込む。'],wall:['雪に伏せる','攻撃は来ない。普通の斬撃はかわされやすい。']},rank:'common',symbol:'兎',hp:24,style:'小さく跳んで続けて打ち込み、いったん止まる',script:['jab','jab','wall'],jabBonus:1,xp:4},'frost-hare',['雪兎の冬毛','risk']],
 [{name:'霜牙狼',omens:{jab:['牙の踏み込み','ため続けると踏み込んでくる。'],heavy:['霜牙の跳びかかり','牙を剥いて強く飛びかかる。'],wall:['間合いを取る','攻撃は来ない。普通の斬撃は届きにくい。']},rank:'uncommon',symbol:'牙',hp:28,style:'ためを続けると踏み込む。強い攻撃のあとは隙がある',script:['jab','heavy','wall','jab'],reactive:true,jabBonus:2,heavyBonus:3,xp:5},'frost-wolf',['霜牙','atk']],
 [{name:'吹雪梟',omens:{jab:['鉤爪かすめ','地面すれすれに爪を伸ばす。'],heavy:['急降下','翼を畳んで真上から突っ込む。'],wall:['風に乗る','攻撃は来ない。翼を広げ、急降下の機会をうかがう。']},rank:'uncommon',symbol:'梟',hp:24,style:'翼を広げて構え、次に急降下する',script:['wall','heavy','jab','wall'],jabBonus:1,heavyBonus:4,xp:5},'frost-owl',['吹雪梟の風切羽','heavyGuardKi']],
 [{name:'霧角鹿',omens:{jab:['角払い','霧の中から角を振る。'],heavy:['霧割り','積もった雪を蹴って角で突く。'],wall:['霧に隠れる','攻撃は来ない。普通の斬撃は当たりにくい。']},rank:'rare',symbol:'鹿',hp:37,style:'霧の中で身構えてから、霧を割って角で突く',script:['wall','heavy','jab','heavy','wall'],jabBonus:2,heavyBonus:5,xp:8},'frost-stag',['霧角の枝角','rareFind']],
 [{name:'雪崩の大猪',omens:{jab:['牙の横薙ぎ','雪を巻き上げながら牙を振る。'],heavy:['雪崩突進','雪の塊ごと突っ込んでくる。'],wall:['斜面を踏み固める','攻撃は来ない。大きく踏み込み、突進を狙う。']},rank:'boss',symbol:'猪',hp:47,style:'斜面を踏み固めてから突進。HPが半分を切ると大振りが増える',script:['wall','heavy','jab','wall','heavy'],jabBonus:3,heavyBonus:6,frostBoss:true,xp:9},'frost-boar',['雪崩猪の大牙','guard']],
 [{name:'氷殻の山熊',omens:{jab:['爪の払い','短い間合いからの一撃。'],heavy:['雪壁払い','雪を巻き上げながら爪を振る。'],bearBrace:['氷殻を構える','攻撃なし。通常攻撃を軽減する。次は「氷床砕き」が来る。'],bearSlam:['氷床砕き','振り上げた前脚を叩きつける。まもりで軽減できる。'],bearRecover:['前脚を引き抜く','攻撃なし。体勢が崩れ、通常攻撃を軽減しない。']},rank:'boss',symbol:'熊',hp:52,style:'氷殻で斬撃を防いだあと、前脚を叩きつける。次の手は殻が開く',script:['bearBrace','bearSlam','bearRecover','jab'],jabBonus:3,heavyBonus:6,frostBear:true,xp:10},'frost-bear',['氷殻熊の厚皮','def']],
 [{name:'雪角ヤギ',omens:{jab:['崖からの跳び込み','岩棚から飛び降り、素早く間合いを詰める。'],heavy:['踏み切り角','前脚で岩を蹴り、弧を描いて角から飛び込む。'],wall:['岩棚へ退く','攻撃なし。足場の高いところへ身をかわす。']},rank:'common',symbol:'角',hp:25,style:'崖際から飛び込み、身をかわす前にもう一手打つ',script:['jab','heavy','jab','wall'],jabBonus:1,heavyBonus:3,xp:4},'frost-ibex',['雪角ヤギの冬毛','reward']],
 [{name:'氷甲トカゲ',omens:{jab:['尾の切り返し','構えを解いて足元へ尾を振る。'],heavy:['氷甲の体当たり','岩のような背を向けて横から押し込む。'],wall:['氷甲で伏せる','攻撃なし。頭を下げ、硬い背を盾にする。']},rank:'uncommon',symbol:'甲',hp:29,style:'氷甲で守り、構えを解いた直後に尾で切り返す',script:['wall','jab','wall','heavy'],jabBonus:1,heavyBonus:3,xp:5},'frost-skink',['氷甲の鱗','firstHeavy']]
];

// New non-frost rows live after all frost IDs; never insert them into dungeonData.additions.
const lateUnderworldRoster=[
 [{name:'鎖引きの亡者',omens:{jab:['枷の引き戻し','たるんだ鎖を引いて、足元を払う。'],heavy:['鎖の振り抜き','枷を引きずるふりから、鎖をいっぱいまで伸ばして叩きつける。'],wall:['鎖をたぐる','攻撃なし。鎖を胸の前に束ねている。']},rank:'uncommon',symbol:'鎖',hp:26,style:'枷をたぐって様子を見たあと、振り抜く間合いを変える',script:['wall','jab','heavy','wall','heavy'],jabBonus:1,heavyBonus:3,pressure:9,xp:6},'chain-haunt',['亡者の鎖片','wallCharge']]
];
