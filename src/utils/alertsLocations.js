
const ALERT_LOCATIONS = [{
  uid: 31,
  name: "м. Київ",
  type: "city",
  parent: null
}, {
  uid: 30,
  name: "м. Севастополь",
  type: "city",
  parent: null
}, {
  uid: 8,
  name: "Волинська область",
  type: "oblast",
  parent: null
}, {
  uid: 38,
  name: "Володимирський район",
  type: "raion",
  parent: 8
}, {
  uid: 40,
  name: "Ковельський район",
  type: "raion",
  parent: 8
}, {
  uid: 39,
  name: "Луцький район",
  type: "raion",
  parent: 8
}, {
  uid: 41,
  name: "Камінь-Каширський район",
  type: "raion",
  parent: 8
}, {
  uid: 4,
  name: "Вінницька область",
  type: "oblast",
  parent: null
}, {
  uid: 36,
  name: "Вінницький район",
  type: "raion",
  parent: 4
}, {
  uid: 37,
  name: "Гайсинський район",
  type: "raion",
  parent: 4
}, {
  uid: 35,
  name: "Жмеринський район",
  type: "raion",
  parent: 4
}, {
  uid: 9,
  name: "Дніпропетровська область",
  type: "oblast",
  parent: null
}, {
  uid: 56,
  name: "Дніпровський район",
  type: "raion",
  parent: 9
}, {
  uid: 57,
  name: "Кам'янський район",
  type: "raion",
  parent: 9
}, {
  uid: 58,
  name: "Криворізький район",
  type: "raion",
  parent: 9
}, {
  uid: 59,
  name: "Нікопольський район",
  type: "raion",
  parent: 9
}, {
  uid: 60,
  name: "Новомосковський район",
  type: "raion",
  parent: 9
}, {
  uid: 61,
  name: "Павлоградський район",
  type: "raion",
  parent: 9
}, {
  uid: 62,
  name: "Синельниківський район",
  type: "raion",
  parent: 9
}, {
  uid: 28,
  name: "Донецька область",
  type: "oblast",
  parent: null
}, {
  uid: 63,
  name: "Бахмутський район",
  type: "raion",
  parent: 28
}, {
  uid: 64,
  name: "Волноваський район",
  type: "raion",
  parent: 28
}, {
  uid: 65,
  name: "Горлівський район",
  type: "raion",
  parent: 28
}, {
  uid: 66,
  name: "Донецький район",
  type: "raion",
  parent: 28
}, {
  uid: 67,
  name: "Краматорський район",
  type: "raion",
  parent: 28
}, {
  uid: 68,
  name: "Маріупольський район",
  type: "raion",
  parent: 28
}, {
  uid: 69,
  name: "Покровський район",
  type: "raion",
  parent: 28
}, {
  uid: 10,
  name: "Житомирська область",
  type: "oblast",
  parent: null
}, {
  uid: 70,
  name: "Бердичівський район",
  type: "raion",
  parent: 10
}, {
  uid: 71,
  name: "Житомирський район",
  type: "raion",
  parent: 10
}, {
  uid: 72,
  name: "Звягельський район",
  type: "raion",
  parent: 10
}, {
  uid: 73,
  name: "Коростенський район",
  type: "raion",
  parent: 10
}, {
  uid: 74,
  name: "Овруцький район",
  type: "raion",
  parent: 10
}, {
  uid: 11,
  name: "Закарпатська область",
  type: "oblast",
  parent: null
}, {
  uid: 75,
  name: "Берегівський район",
  type: "raion",
  parent: 11
}, {
  uid: 76,
  name: "Мукачівський район",
  type: "raion",
  parent: 11
}, {
  uid: 77,
  name: "Рахівський район",
  type: "raion",
  parent: 11
}, {
  uid: 78,
  name: "Тячівський район",
  type: "raion",
  parent: 11
}, {
  uid: 79,
  name: "Ужгородський район",
  type: "raion",
  parent: 11
}, {
  uid: 80,
  name: "Хустський район",
  type: "raion",
  parent: 11
}, {
  uid: 12,
  name: "Запорізька область",
  type: "oblast",
  parent: null
}, {
  uid: 81,
  name: "Бердянський район",
  type: "raion",
  parent: 12
}, {
  uid: 82,
  name: "Василівський район",
  type: "raion",
  parent: 12
}, {
  uid: 83,
  name: "Запорізький район",
  type: "raion",
  parent: 12
}, {
  uid: 84,
  name: "Мелітопольський район",
  type: "raion",
  parent: 12
}, {
  uid: 85,
  name: "Пологівський район",
  type: "raion",
  parent: 12
}, {
  uid: 13,
  name: "Івано-Франківська область",
  type: "oblast",
  parent: null
}, {
  uid: 86,
  name: "Верховинський район",
  type: "raion",
  parent: 13
}, {
  uid: 87,
  name: "Городенківський район",
  type: "raion",
  parent: 13
}, {
  uid: 88,
  name: "Долинський район",
  type: "raion",
  parent: 13
}, {
  uid: 89,
  name: "Івано-Франківський район",
  type: "raion",
  parent: 13
}, {
  uid: 90,
  name: "Калуський район",
  type: "raion",
  parent: 13
}, {
  uid: 91,
  name: "Коломийський район",
  type: "raion",
  parent: 13
}, {
  uid: 92,
  name: "Косівський район",
  type: "raion",
  parent: 13
}, {
  uid: 93,
  name: "Надвірнянський район",
  type: "raion",
  parent: 13
}, {
  uid: 94,
  name: "Рогатинський район",
  type: "raion",
  parent: 13
}, {
  uid: 95,
  name: "Снятинський район",
  type: "raion",
  parent: 13
}, {
  uid: 96,
  name: "Тисменицький район",
  type: "raion",
  parent: 13
}, {
  uid: 97,
  name: "Тлумацький район",
  type: "raion",
  parent: 13
}, {
  uid: 14,
  name: "Київська область",
  type: "oblast",
  parent: null
}, {
  uid: 98,
  name: "Білоцерківський район",
  type: "raion",
  parent: 14
}, {
  uid: 99,
  name: "Бориспільський район",
  type: "raion",
  parent: 14
}, {
  uid: 100,
  name: "Броварський район",
  type: "raion",
  parent: 14
}, {
  uid: 101,
  name: "Бучанський район",
  type: "raion",
  parent: 14
}, {
  uid: 102,
  name: "Вишгородський район",
  type: "raion",
  parent: 14
}, {
  uid: 103,
  name: "Обухівський район",
  type: "raion",
  parent: 14
}, {
  uid: 104,
  name: "Фастівський район",
  type: "raion",
  parent: 14
}, {
  uid: 15,
  name: "Кіровоградська область",
  type: "oblast",
  parent: null
}, {
  uid: 105,
  name: "Голованівський район",
  type: "raion",
  parent: 15
}, {
  uid: 106,
  name: "Кропивницький район",
  type: "raion",
  parent: 15
}, {
  uid: 107,
  name: "Новоукраїнський район",
  type: "raion",
  parent: 15
}, {
  uid: 108,
  name: "Олександрійський район",
  type: "raion",
  parent: 15
}, {
  uid: 16,
  name: "Луганська область",
  type: "oblast",
  parent: null
}, {
  uid: 109,
  name: "Довжанський район",
  type: "raion",
  parent: 16
}, {
  uid: 110,
  name: "Луганський район",
  type: "raion",
  parent: 16
}, {
  uid: 111,
  name: "Ровеньківський район",
  type: "raion",
  parent: 16
}, {
  uid: 112,
  name: "Старобільський район",
  type: "raion",
  parent: 16
}, {
  uid: 113,
  name: "Сватівський район",
  type: "raion",
  parent: 16
}, {
  uid: 114,
  name: "Щастинський район",
  type: "raion",
  parent: 16
}, {
  uid: 27,
  name: "Львівська область",
  type: "oblast",
  parent: null
}, {
  uid: 115,
  name: "Дрогобицький район",
  type: "raion",
  parent: 27
}, {
  uid: 116,
  name: "Золочівський район",
  type: "raion",
  parent: 27
}, {
  uid: 117,
  name: "Львівський район",
  type: "raion",
  parent: 27
}, {
  uid: 118,
  name: "Самбірський район",
  type: "raion",
  parent: 27
}, {
  uid: 119,
  name: "Стрийський район",
  type: "raion",
  parent: 27
}, {
  uid: 120,
  name: "Червоноградський район",
  type: "raion",
  parent: 27
}, {
  uid: 121,
  name: "Яворівський район",
  type: "raion",
  parent: 27
}, {
  uid: 17,
  name: "Миколаївська область",
  type: "oblast",
  parent: null
}, {
  uid: 122,
  name: "Баштанський район",
  type: "raion",
  parent: 17
}, {
  uid: 123,
  name: "Вознесенський район",
  type: "raion",
  parent: 17
}, {
  uid: 124,
  name: "Миколаївський район",
  type: "raion",
  parent: 17
}, {
  uid: 125,
  name: "Первомайський район",
  type: "raion",
  parent: 17
}, {
  uid: 18,
  name: "Одеська область",
  type: "oblast",
  parent: null
}, {
  uid: 126,
  name: "Березівський район",
  type: "raion",
  parent: 18
}, {
  uid: 127,
  name: "Болградський район",
  type: "raion",
  parent: 18
}, {
  uid: 128,
  name: "Ізмаїльський район",
  type: "raion",
  parent: 18
}, {
  uid: 129,
  name: "Одеський район",
  type: "raion",
  parent: 18
}, {
  uid: 130,
  name: "Подільський район",
  type: "raion",
  parent: 18
}, {
  uid: 131,
  name: "Роздільнянський район",
  type: "raion",
  parent: 18
}, {
  uid: 19,
  name: "Полтавська область",
  type: "oblast",
  parent: null
}, {
  uid: 132,
  name: "Горішньоплавнівський район",
  type: "raion",
  parent: 19
}, {
  uid: 133,
  name: "Кременчуцький район",
  type: "raion",
  parent: 19
}, {
  uid: 134,
  name: "Лубенський район",
  type: "raion",
  parent: 19
}, {
  uid: 135,
  name: "Миргородський район",
  type: "raion",
  parent: 19
}, {
  uid: 136,
  name: "Полтавський район",
  type: "raion",
  parent: 19
}, {
  uid: 5,
  name: "Рівненська область",
  type: "oblast",
  parent: null
}, {
  uid: 137,
  name: "Вараський район",
  type: "raion",
  parent: 5
}, {
  uid: 138,
  name: "Дубенський район",
  type: "raion",
  parent: 5
}, {
  uid: 139,
  name: "Рівненський район",
  type: "raion",
  parent: 5
}, {
  uid: 140,
  name: "Сарненський район",
  type: "raion",
  parent: 5
}, {
  uid: 20,
  name: "Сумська область",
  type: "oblast",
  parent: null
}, {
  uid: 141,
  name: "Глухівський район",
  type: "raion",
  parent: 20
}, {
  uid: 142,
  name: "Конотопський район",
  type: "raion",
  parent: 20
}, {
  uid: 143,
  name: "Лебединський район",
  type: "raion",
  parent: 20
}, {
  uid: 144,
  name: "Охтирський район",
  type: "raion",
  parent: 20
}, {
  uid: 145,
  name: "Роменський район",
  type: "raion",
  parent: 20
}, {
  uid: 146,
  name: "Сумський район",
  type: "raion",
  parent: 20
}, {
  uid: 147,
  name: "Шосткинський район",
  type: "raion",
  parent: 20
}, {
  uid: 21,
  name: "Тернопільська область",
  type: "oblast",
  parent: null
}, {
  uid: 148,
  name: "Кременецький район",
  type: "raion",
  parent: 21
}, {
  uid: 149,
  name: "Тернопільський район",
  type: "raion",
  parent: 21
}, {
  uid: 150,
  name: "Чортківський район",
  type: "raion",
  parent: 21
}, {
  uid: 22,
  name: "Харківська область",
  type: "oblast",
  parent: null
}, {
  uid: 151,
  name: "Богодухівський район",
  type: "raion",
  parent: 22
}, {
  uid: 152,
  name: "Ізюмський район",
  type: "raion",
  parent: 22
}, {
  uid: 153,
  name: "Красноградський район",
  type: "raion",
  parent: 22
}, {
  uid: 154,
  name: "Куп'янський район",
  type: "raion",
  parent: 22
}, {
  uid: 155,
  name: "Лозівський район",
  type: "raion",
  parent: 22
}, {
  uid: 156,
  name: "Харківський район",
  type: "raion",
  parent: 22
}, {
  uid: 157,
  name: "Чугуївський район",
  type: "raion",
  parent: 22
}, {
  uid: 23,
  name: "Херсонська область",
  type: "oblast",
  parent: null
}, {
  uid: 158,
  name: "Бериславський район",
  type: "raion",
  parent: 23
}, {
  uid: 159,
  name: "Генічеський район",
  type: "raion",
  parent: 23
}, {
  uid: 160,
  name: "Каховський район",
  type: "raion",
  parent: 23
}, {
  uid: 161,
  name: "Скадовський район",
  type: "raion",
  parent: 23
}, {
  uid: 162,
  name: "Херсонський район",
  type: "raion",
  parent: 23
}, {
  uid: 3,
  name: "Хмельницька область",
  type: "oblast",
  parent: null
}, {
  uid: 163,
  name: "Кам'янець-Подільський район",
  type: "raion",
  parent: 3
}, {
  uid: 164,
  name: "Хмельницький район",
  type: "raion",
  parent: 3
}, {
  uid: 165,
  name: "Шепетівський район",
  type: "raion",
  parent: 3
}, {
  uid: 24,
  name: "Черкаська область",
  type: "oblast",
  parent: null
}, {
  uid: 166,
  name: "Звенигородський район",
  type: "raion",
  parent: 24
}, {
  uid: 167,
  name: "Золотоніський район",
  type: "raion",
  parent: 24
}, {
  uid: 168,
  name: "Уманський район",
  type: "raion",
  parent: 24
}, {
  uid: 169,
  name: "Черкаський район",
  type: "raion",
  parent: 24
}, {
  uid: 170,
  name: "Чигиринський район",
  type: "raion",
  parent: 24
}, {
  uid: 26,
  name: "Чернівецька область",
  type: "oblast",
  parent: null
}, {
  uid: 171,
  name: "Вижницький район",
  type: "raion",
  parent: 26
}, {
  uid: 172,
  name: "Дністровський район",
  type: "raion",
  parent: 26
}, {
  uid: 173,
  name: "Сторожинецький район",
  type: "raion",
  parent: 26
}, {
  uid: 174,
  name: "Чернівецький район",
  type: "raion",
  parent: 26
}, {
  uid: 25,
  name: "Чернігівська область",
  type: "oblast",
  parent: null
}, {
  uid: 175,
  name: "Корюківський район",
  type: "raion",
  parent: 25
}, {
  uid: 176,
  name: "Ніжинський район",
  type: "raion",
  parent: 25
}, {
  uid: 177,
  name: "Новгород-Сіверський район",
  type: "raion",
  parent: 25
}, {
  uid: 178,
  name: "Прилуцький район",
  type: "raion",
  parent: 25
}, {
  uid: 179,
  name: "Чернігівський район",
  type: "raion",
  parent: 25
}, {
  uid: 29,
  name: "Автономна Республіка Крим",
  type: "oblast",
  parent: null
}];

export function getOblasts() {
  return ALERT_LOCATIONS.filter(e => e.type === "oblast" || e.type === "city").sort((e, t) => e.name.localeCompare(t.name, "uk"));
}

export function getRaions(e) {
  return ALERT_LOCATIONS.filter(t => t.type === "raion" && t.parent === e).sort((t, n) => t.name.localeCompare(n.name, "uk"));
}

export function getLocationByUid(e) {
  return ALERT_LOCATIONS.find(t => t.uid === e) || null;
}

