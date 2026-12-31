// کلمه‌هایی که در جمله‌های هر درس آمده‌اند ولی هنوز کارت جدا نداشتند (یا دیرتر از اولین استفاده آموزش داده می‌شدند).
// «کلمه» یعنی از قبل در برنامه هست و به این درس منتقل می‌شود؛ [en, fa] یعنی کلمه‌ی تازه. مثال را data.js از جمله‌های همان درس برمی‌دارد.
// مثال دستی برای کلمه‌هایی که در جمله‌های درسشان جمله‌ی مناسب ندارند: { کلمه: [جمله، ترجمه] }
const EXOV = { sugar: ['Sugar, please.', 'شکر، لطفاً.'], kind: ['You are kind.', 'تو مهربونی.'], later: ['Thanks! Later.', 'ممنون! بعداً.'], mashhad: ['I am from Mashhad.', 'من اهل مشهدم.'], hot: ['The coffee is hot.', 'قهوه داغ است.'], open: ['Can you open it?', 'می‌تونی بازش کنی؟'], drive: ['I can drive.', 'من می‌تونم رانندگی کنم.'], sit: ['Can I sit?', 'می‌تونم بشینم؟'], well: ['I cook well.', 'من خوب آشپزی می‌کنم.'], really: ['I really like coffee.', 'من واقعاً قهوه دوست دارم.'], by: ['It is by me.', 'پیش من است.'], other: ['I like the other one.', 'آن یکی را دوست دارم.'],
  is: ['It is good.', 'خوب است.'], no: ['No, I’m good.', 'نه، خوبم.'],
  one: ['One, two, three!', 'یک، دو، سه!'], two: ['Two and five.', 'دو و پنج.'], three: ['Three and four.', 'سه و چهار.'], four: ['Four and two.', 'چهار و دو.'], five: ['Five and one.', 'پنج و یک.'],
  the: ['The coffee is good.', 'قهوه خوب است.'], give: ['Give me water, please.', 'لطفاً به من آب بده.'], do: ['What do you do?', 'تو چه کار می‌کنی؟'], not: ['I am not good.', 'من خوب نیستم.'],
  six: ['I go to work at six.', 'من ساعت شش سر کار می‌رم.'], seven: ['I go to work at seven.', 'من ساعت هفت سر کار می‌رم.'], ten: ['Five and five is ten.', 'پنج و پنج می‌شود ده.'],
  drink: ['I drink coffee at work.', 'من سر کار قهوه می‌خورم.'], man: ['He is a man.', 'او یک مرد است.'], woman: ['She is a woman.', 'او یک زن است.'],
  who: ['Who is she?', 'او کیست؟'], why: ['Why do you live in Tehran?', 'چرا تهران زندگی می‌کنی؟'], many: ['How many books?', 'چند تا کتاب؟'], city: ['Tehran is a city.', 'تهران یک شهر است.'],
  love: ['I love music.', 'من موسیقی را خیلی دوست دارم.'], bread: ['I want bread.', 'من نان می‌خوام.'], child: ['I have one child.', 'من یک بچه دارم.'],
  blue: ['The water is blue.', 'آب آبی است.'], white: ['The milk is white.', 'شیر سفید است.'], write: ['I write at night.', 'من شب‌ها می‌نویسم.'], eye: ['My eye is tired.', 'چشمم خسته است.'],
  bad: ['It was a bad day.', 'روز بدی بود.'], see: ['I see my friend.', 'من دوستم را می‌بینم.'], of: ['One of my friends.', 'یکی از دوستانم.'],
};
const FILL = {
 "1": [
  [
   "how",
   "چطور",
   "Hi! How are you?",
   "سلام! حالت چطوره؟"
  ],
  [
   "I",
   "من",
   "I’m good, thanks.",
   "خوبم، ممنون."
  ],
  [
   "hey",
   "سلام (خودمانی)",
   "Hey, how’s it going?",
   "اوضاع چطوره؟"
  ],
  [
   "it",
   "آن (برای چیز یا حیوان)",
   "Hey, how’s it going?",
   "اوضاع چطوره؟"
  ],
  [
   "go",
   "رفتن",
   "Hey, how’s it going?",
   "اوضاع چطوره؟"
  ],
  [
   "and",
   "و",
   "I’m good, thanks. And you?",
   "خوبم، ممنون. تو چطوری؟"
  ],
  [
   "too",
   "هم، همچنین؛ بیش از حد",
   "I’m good too.",
   "منم خوبم."
  ],
  [
   "fine",
   "خوب، سالم",
   "I am fine.",
   "من خوبم."
  ],
  [
   "ok",
   "باشه، خوب",
   "I’m OK, thanks.",
   "خوبم، ممنون."
  ],
  [
   "hello",
   "سلام",
   "Hello! How are you?",
   "سلام! حالت چطوره؟"
  ],
  [
   "hungry",
   "گرسنه",
   "I’m hungry.",
   "گرسنه‌ام."
  ],
  [
   "right",
   "درست؛ راست",
   "You’re right.",
   "حق با توست."
  ],
  [
   "ready",
   "آماده",
   "I am ready.",
   "من آماده‌ام."
  ],
  [
   "kind",
   "مهربان",
   "You are very kind.",
   "تو خیلی مهربونی."
  ],
  [
   "later",
   "بعداً",
   "Thanks! See you later.",
   "ممنون! بعداً می‌بینمت."
  ],
  [
   "thank",
   "تشکر کردن",
   "No, thank you.",
   "نه، ممنون."
  ]
 ],
 "2": [
  [
   "what",
   "چه، چی",
   "What’s your name?",
   "اسمت چیه؟"
  ],
  [
   "to",
   "به",
   "Nice to meet you.",
   "از آشنایی باهات خوشحالم."
  ],
  [
   "meet",
   "ملاقات کردن، آشنا شدن",
   "Nice to meet you.",
   "از آشنایی باهات خوشحالم."
  ]
 ],
 "3": [
  [
   "canada",
   "کانادا",
   "I’m from Canada. Are you from Tehran?",
   "من اهل کانادام. اهل تهرانی؟"
  ],
  [
   "isfahan",
   "اصفهان",
   "Are you from Isfahan?",
   "اهل اصفهانی؟"
  ],
  [
   "tabriz",
   "تبریز",
   "I live in Tabriz.",
   "من تبریز زندگی می‌کنم."
  ],
  [
   "mashhad",
   "مشهد",
   "He is from Mashhad.",
   "او اهل مشهده."
  ],
  [
   "o'clock",
   "ساعت (سر ساعت)",
   "It is four o'clock.",
   "ساعت چهار است."
  ]
 ],
 "4": [
  [
   "could",
   "می‌توانستم؛ ممکن است (مؤدبانه)",
   "Could I get a coffee, please?",
   "ممکنه یک قهوه بهم بدین، لطفاً؟"
  ],
  [
   "sure",
   "حتماً، البته",
   "Sure.",
   "حتماً."
  ],
  [
   "dollar",
   "دلار",
   "It’s five dollars.",
   "پنج دلار می‌شه."
  ],
  [
   "egg",
   "تخم‌مرغ",
   "an egg",
   "یک تخم‌مرغ"
  ],
  [
   "would",
   "می‌خواستم (حالت مؤدبانه، مثل I’d like)",
   "I’d like an egg.",
   "یک تخم‌مرغ می‌خوام."
  ],
  [
   "like",
   "دوست داشتن، خوش آمدن از",
   "I’d like an egg.",
   "یک تخم‌مرغ می‌خوام."
  ],
  [
   "apple",
   "سیب",
   "I’d like an apple.",
   "یک سیب می‌خوام."
  ],
  [
   "milk",
   "شیر",
   "I’d like some milk.",
   "یکم شیر می‌خوام."
  ],
  [
   "orange",
   "پرتقال",
   "Could I get an orange?",
   "ممکنه یک پرتقال بهم بدین؟"
  ],
  [
   "pen",
   "خودکار",
   "Could I get a pen?",
   "ممکنه یک خودکار بهم بدین؟"
  ],
  [
   "ice",
   "یخ",
   "Could I get an ice cream?",
   "ممکنه یک بستنی بهم بدین؟"
  ],
  [
   "cream",
   "خامه",
   "Could I get an ice cream?",
   "ممکنه یک بستنی بهم بدین؟"
  ],
  [
   "sugar",
   "شکر",
   "Can I have some sugar?",
   "می‌تونم یکم شکر داشته باشم؟"
  ],
  [
   "banana",
   "موز",
   "An apple and a banana, please.",
   "یک سیب و یک موز، لطفاً."
  ],
  [
   "bill",
   "صورتحساب",
   "Could I get the bill, please?",
   "ممکنه صورتحساب رو بیارین، لطفاً؟"
  ],
  [
   "hot",
   "داغ، گرم",
   "The tea is hot.",
   "چای داغ است."
  ]
 ],
 "5": [
  [
   "excuse",
   "ببخشید (Excuse me)",
   "Excuse me, where’s the restroom?",
   "ببخشید، سرویس بهداشتی کجاست؟"
  ],
  [
   "over",
   "آن‌طرف، بالای",
   "It’s over there.",
   "اون‌جاست."
  ],
  [
   "there",
   "آنجا",
   "It’s over there.",
   "اون‌جاست."
  ],
  [
   "do",
   "انجام دادن",
   "Sorry, I don’t understand.",
   "ببخشید، متوجه نمی‌شم."
  ],
  [
   "not",
   "نه، نیست (برای منفی کردن)",
   "Sorry, I don’t understand.",
   "ببخشید، متوجه نمی‌شم."
  ],
  [
   "on",
   "روی",
   "There. On the left.",
   "اون‌جا. سمت چپ."
  ],
  [
   "left",
   "چپ",
   "There. On the left.",
   "اون‌جا. سمت چپ."
  ],
  [
   "oh",
   "اوه",
   "Oh, thank you!",
   "آهان، ممنون!"
  ],
  [
   "speak",
   "صحبت کردن",
   "I can speak English.",
   "می‌تونم انگلیسی حرف بزنم."
  ],
  [
   "open",
   "باز کردن",
   "Can you open the door?",
   "می‌تونی در رو باز کنی؟"
  ],
  [
   "swim",
   "شنا کردن",
   "I can swim.",
   "می‌تونم شنا کنم."
  ],
  [
   "drive",
   "رانندگی کردن",
   "He can’t drive.",
   "او نمی‌تونه رانندگی کنه."
  ],
  [
   "sit",
   "نشستن",
   "Can I sit here?",
   "می‌تونم اینجا بشینم؟"
  ],
  [
   "hear",
   "شنیدن",
   "I can’t hear you.",
   "صداتو نمی‌شنوم."
  ],
  [
   "wait",
   "صبر کردن",
   "Can you wait, please?",
   "می‌تونی صبر کنی، لطفاً؟"
  ]
 ],
 "6": [
  [
   "at",
   "در (برای مکان یا ساعت)",
   "I go to work at eight.",
   "من ساعت هشت سر کار می‌رم."
  ],
  [
   "up",
   "بالا",
   "I get up at six.",
   "ساعت شش بیدار می‌شوم."
  ],
  [
   "start",
   "شروع کردن",
   "What time do you start?",
   "کی شروع می‌کنی؟"
  ],
  [
   "hour",
   "ساعت (مدت زمان)",
   "I work eight hours.",
   "هشت ساعت کار می‌کنم."
  ]
 ],
 "7": [
  [
   "breakfast",
   "صبحانه",
   "I eat breakfast at seven.",
   "من ساعت هفت صبحانه می‌خورم."
  ],
  [
   "every",
   "هر",
   "We study English every day.",
   "ما هر روز انگلیسی می‌خونیم."
  ],
  [
   "day",
   "روز",
   "We study English every day.",
   "ما هر روز انگلیسی می‌خونیم."
  ],
  [
   "football",
   "فوتبال",
   "They play football on Friday.",
   "اون‌ها جمعه فوتبال بازی می‌کنن."
  ],
  [
   "morning",
   "صبح",
   "I work in the morning. I study English at night.",
   "صبح کار می‌کنم. شب‌ها انگلیسی می‌خونم."
  ],
  [
   "night",
   "شب",
   "I work in the morning. I study English at night.",
   "صبح کار می‌کنم. شب‌ها انگلیسی می‌خونم."
  ],
  [
   "dinner",
   "شام",
   "Do you cook dinner?",
   "شام درست می‌کنی؟"
  ],
  [
   "after",
   "بعد از",
   "What do you do after dinner?",
   "بعد از شام چه کار می‌کنی؟"
  ],
  [
   "tv",
   "تلویزیون",
   "We watch TV. I read a book too.",
   "تلویزیون نگاه می‌کنیم. من کتاب هم می‌خونم."
  ],
  [
   "well",
   "خوب (قید)",
   "You cook very well.",
   "تو خیلی خوب آشپزی می‌کنی."
  ]
 ],
 "8": [
  [
   "bank",
   "بانک",
   "My brother works in a bank.",
   "برادرم تو بانک کار می‌کنه."
  ],
  [
   "teach",
   "درس دادن",
   "My sister teaches English.",
   "خواهرم انگلیسی درس می‌ده."
  ],
  [
   "tell",
   "گفتن به کسی",
   "Tell me about your brother.",
   "از برادرت برام بگو."
  ],
  [
   "about",
   "درباره‌ی",
   "Tell me about your brother.",
   "از برادرت برام بگو."
  ]
 ],
 "9": [
  [
   "for",
   "برای",
   "What do you eat for lunch?",
   "برای ناهار چی می‌خوری؟"
  ],
  [
   "bread",
   "نان",
   "Yes, I do. I eat bread and drink tea.",
   "آره. نون می‌خورم و چای می‌نوشم."
  ],
  [
   "tea",
   "چای",
   "Yes, I do. I eat bread and drink tea.",
   "آره. نون می‌خورم و چای می‌نوشم."
  ],
  [
   "music",
   "موسیقی",
   "Yes, I do. I listen to music.",
   "آره. موسیقی گوش می‌دم."
  ]
 ],
 "10": [
  [
   "but",
   "ولی",
   "I don’t drink juice, but I drink tea.",
   "آبمیوه نمی‌نوشم، ولی چای می‌نوشم."
  ]
 ],
 "11": [
  [
   "stay",
   "ماندن",
   "I stay in Tehran. I cook in the kitchen.",
   "تهران می‌مونم. تو آشپزخونه آشپزی می‌کنم."
  ],
  [
   "phone",
   "تلفن، گوشی",
   "Where is my phone?",
   "گوشی من کجاست؟"
  ],
  [
   "home",
   "خانه (جایی که زندگی می‌کنی)",
   "at eight / at home",
   "ساعت هشت / خونه"
  ],
  [
   "evening",
   "عصر، غروب",
   "I read a book in the evening.",
   "من عصرها کتاب می‌خونم."
  ]
 ],
 "12": [
  [
   "any",
   "هیچ؛ مقداری (در سؤال و منفی)",
   "Are there any shops on your street?",
   "تو خیابانتون مغازه هست؟"
  ],
  [
   "near",
   "نزدیک",
   "There is a shop near my house.",
   "نزدیک خونه‌م یک مغازه هست."
  ],
  [
   "close",
   "بستن",
   "Close the door, please.",
   "لطفاً در را ببند."
  ]
 ],
 "13": [
  [
   "see",
   "دیدن",
   "Do you want to see a movie?",
   "می‌خوای فیلم ببینی؟"
  ],
  [
   "really",
   "واقعاً",
   "I really like this music.",
   "این موسیقی رو خیلی دوست دارم."
  ],
  [
   "or",
   "یا",
   "Do you like pizza or tea?",
   "پیتزا دوست داری یا چای؟"
  ]
 ],
 "14": [
  [
   "big",
   "بزرگ",
   "Do you have a big family?",
   "خانواده‌ی بزرگی داری؟"
  ],
  [
   "job",
   "شغل",
   "Does your sister have a job?",
   "خواهرت کار داره؟"
  ]
 ],
 "15": [
  [
   "these",
   "این‌ها",
   "How much are these shoes?",
   "این کفش‌ها چنده؟"
  ],
  [
   "those",
   "آن‌ها (دور)",
   "And how much are those shoes?",
   "و اون کفش‌ها چنده؟"
  ],
  [
   "very",
   "خیلی",
   "They’re very expensive.",
   "خیلی گرونن."
  ],
  [
   "old",
   "قدیمی، پیر",
   "These shoes are old.",
   "این کفش‌ها کهنه‌ان."
  ],
  [
   "new",
   "جدید، نو",
   "This shirt is new.",
   "این پیراهن نوئه."
  ],
  [
   "sky",
   "آسمان",
   "The sky is blue.",
   "آسمان آبی است."
  ]
 ],
 "16": [
  [
   "letter",
   "نامه",
   "He is writing a letter.",
   "او داره نامه می‌نویسه."
  ],
  [
   "baby",
   "نوزاد",
   "The baby is sleeping.",
   "بچه خوابه."
  ],
  [
   "hurt",
   "درد کردن",
   "My left eye hurts.",
   "چشم چپم درد می‌کند."
  ]
 ],
 "17": [
  [
   "were",
   "بود (گذشته‌ی are)",
   "Where were you yesterday?",
   "دیروز کجا بودی؟"
  ],
  [
   "was",
   "بود (گذشته‌ی am و is)",
   "I was at home.",
   "خونه بودم."
  ]
 ],
 "18": [
  [
   "last",
   "گذشته، پیش",
   "And last night?",
   "و دیشب؟"
  ],
  [
   "great",
   "عالی",
   "Great! I didn’t study.",
   "عالیه! من درس نخوندم."
  ]
 ],
 "19": [
  [
   "cinema",
   "سینما",
   "I went to the cinema.",
   "رفتم سینما."
  ],
  [
   "anything",
   "هر چیزی، چیزی",
   "Did you buy anything?",
   "چیزی هم خریدی؟"
  ],
  [
   "small",
   "کوچک",
   "Yes, I bought a small book.",
   "آره، یه کتاب کوچیک خریدم."
  ],
  [
   "ticket",
   "بلیت",
   "She bought a ticket.",
   "او یه بلیت خرید."
  ],
  [
   "early",
   "زود",
   "I went home early yesterday.",
   "دیروز زود رفتم خونه."
  ],
  [
   "ago",
   "پیش (two days ago)",
   "She bought a ticket two days ago.",
   "دو روز پیش یه بلیت خرید."
  ],
  [
   "month",
   "ماه",
   "My father went on a trip last month.",
   "پدرم ماه پیش رفت سفر."
  ],
  [
   "by",
   "با (وسیله)",
   "I went to work by car yesterday.",
   "دیروز با ماشین رفتم سر کار."
  ]
 ],
 "20": [
  [
   "out",
   "بیرون",
   "Did you go out last night?",
   "دیشب رفتی بیرون؟"
  ]
 ],
 "21": [
  [
   "weather",
   "آب‌وهوا",
   "Nice! Is the weather going to be good?",
   "چه خوب! هوا خوب می‌شه؟"
  ],
  [
   "be",
   "بودن",
   "Nice! Is the weather going to be good?",
   "چه خوب! هوا خوب می‌شه؟"
  ],
  [
   "next",
   "بعدی",
   "She is going to travel next week.",
   "او هفته‌ی بعد می‌خواد سفر کنه."
  ],
  [
   "tonight",
   "امشب",
   "He is going to call you tonight.",
   "امشب بهت زنگ می‌زنه."
  ],
  [
   "learn",
   "یاد گرفتن",
   "I’m going to learn English.",
   "می‌خوام انگلیسی یاد بگیرم."
  ]
 ],
 "22": [
  [
   "than",
   "از (در مقایسه)",
   "This one is cheaper than that one.",
   "این از اون ارزون‌تره."
  ],
  [
   "more",
   "بیشتر",
   "It’s more expensive.",
   "گران‌تره."
  ],
  [
   "look",
   "نگاه کردن",
   "Look at these two phones.",
   "به این دو تا گوشی نگاه کن."
  ],
  [
   "then",
   "بعد، پس",
   "Then I’ll take the cheaper one.",
   "پس من ارزون‌ترش رو می‌گیرم."
  ],
  [
   "will",
   "خواهم (آینده)",
   "Then I’ll take the cheaper one.",
   "پس من ارزون‌ترش رو می‌گیرم."
  ],
  [
   "take",
   "برداشتن، بردن",
   "Then I’ll take the cheaper one.",
   "پس من ارزون‌ترش رو می‌گیرم."
  ],
  [
   "car",
   "ماشین",
   "That car is more expensive than my car.",
   "اون ماشین از ماشین من گران‌تره."
  ],
  [
   "bus",
   "اتوبوس",
   "This bus is better than the taxi.",
   "این اتوبوس از تاکسی بهتره."
  ],
  [
   "taxi",
   "تاکسی",
   "This bus is better than the taxi.",
   "این اتوبوس از تاکسی بهتره."
  ],
  [
   "interesting",
   "جالب",
   "This book is more interesting than that book.",
   "این کتاب از اون کتاب جالب‌تره."
  ],
  [
   "which",
   "کدام",
   "Which is better?",
   "کدوم بهتره؟"
  ],
  [
   "road",
   "جاده",
   "This road is faster than that road.",
   "این جاده از اون جاده سریع‌تره."
  ],
  [
   "other",
   "دیگر",
   "This hotel is cheaper than the other one.",
   "این هتل از اون یکی ارزون‌تره."
  ],
  [
   "think",
   "فکر کردن",
   "It’s slower than I thought.",
   "کندتر از اونیه که فکر می‌کردم."
  ],
  [
   "cup",
   "فنجان",
   "a cup of tea",
   "یک فنجان چای"
  ]
 ],
 "23": [
  [
   "let",
   "بگذار (Let’s)",
   "Let’s go to the movies.",
   "بیا بریم سینما."
  ],
  [
   "should",
   "باید (توصیه)",
   "Good idea! Where should we go?",
   "فکر خوبیه! کجا بریم؟"
  ],
  [
   "minute",
   "دقیقه",
   "Let’s rest for ten minutes.",
   "بیا ده دقیقه استراحت کنیم."
  ],
  [
   "ask",
   "پرسیدن",
   "Let’s ask the teacher.",
   "بیا از معلم بپرسیم."
  ]
 ],
 "24": [
  [
   "pay",
   "پرداخت کردن",
   "Sure. You have to pay today.",
   "حتماً. باید امروز پرداخت کنید."
  ],
  [
   "also",
   "همچنین",
   "OK. Also, I need a taxi to the airport.",
   "باشه. ضمناً برای فرودگاه تاکسی لازم دارم."
  ],
  [
   "find",
   "پیدا کردن",
   "I need to find a taxi.",
   "باید یه تاکسی پیدا کنم."
  ],
  [
   "leave",
   "ترک کردن",
   "We have to leave now.",
   "باید الان بریم."
  ],
  [
   "second",
   "دوم",
   "My room is on the second floor.",
   "اتاق من طبقه‌ی دومه."
  ],
  [
   "floor",
   "طبقه",
   "My room is on the second floor.",
   "اتاق من طبقه‌ی دومه."
  ]
 ]
};

