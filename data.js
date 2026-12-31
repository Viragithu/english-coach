// محتوای درس‌ها. هر کارت یک شناسه‌ی ثابت دارد تا پیشرفت ذخیره‌شده خراب نشود.
'use strict';

const LETTERS = [
  ['A','ay','apple','سیب'],['B','bee','book','کتاب'],['C','see','cat','گربه'],['D','dee','door','در'],
  ['E','ee','egg','تخم‌مرغ'],['F','ef','fish','ماهی'],['G','jee','girl','دختر'],['H','aitch','hat','کلاه'],
  ['I','eye','ice','یخ'],['J','jay','juice','آبمیوه'],['K','kay','key','کلید'],['L','el','lamp','چراغ'],
  ['M','em','milk','شیر'],['N','en','nose','بینی'],['O','oh','orange','پرتقال'],['P','pee','pen','خودکار'],
  ['Q','cue','queen','ملکه'],['R','ar','rain','باران'],['S','ess','sun','خورشید'],['T','tee','tree','درخت'],
  ['U','you','umbrella','چتر'],['V','vee','van','وَن (ماشین)'],['W','double you','window','پنجره'],['X','ex','box','جعبه'],
  ['Y','why','yellow','زرد'],['Z','zee','zoo','باغ‌وحش'],
];

const letterCard = ([l, say, ex, exFa]) => ({ id: 'L_' + l, type: 'letter', l, say, ex, exFa });

const PAIRS = [
  ['ship','کشتی','sheep','گوسفند','صدای «ای» کوتاه در برابر «ای» کشیده'],
  ['live','زندگی کردن','leave','ترک کردن','«ای» کوتاه در برابر کشیده'],
  ['vest','جلیقه','west','غرب','V با دندان روی لب، W با غنچه کردن لب‌ها'],
  ['vet','دامپزشک','wet','خیس','V در برابر W'],
  ['think','فکر کردن','sink','سینک ظرفشویی','th: نوک زبان بین دندان‌ها'],
  ['three','سه','tree','درخت','th در برابر t'],
  ['full','پُر','fool','احمق','«او» کوتاه در برابر کشیده'],
  ['bad','بد','bed','تخت خواب','«اَ» باز در برابر «اِ»'],
  ['cat','گربه','cut','بریدن','«اَ» در برابر «آ» کوتاه'],
];
const pairCard = ([a, aFa, b, bFa, tip]) => ({ id: 'P_' + a + '_' + b, type: 'pair', a, aFa, b, bFa, tip });

// [انگلیسی، معنی، جمله‌ی نمونه، ترجمه‌ی جمله]
const BANDS = [
  { title: 'جمله‌ی ساده و ضمیرها', goal: 'درباره‌ی آدم‌ها و چیزهای آشنا یک جمله‌ی کوتاه بسازی.', note: 'I am برای «من هستم» است؛ he و she برای او، و it برای چیز یا حیوان. در گفتار، I am معمولاً I’m می‌شود.', words: [
    ['I','من','I am happy.','من خوشحالم.'],
    ['you','تو، شما','You are my friend.','تو دوست من هستی.'],
    ['he','او (مرد)','He is my father.','او پدر من است.'],
    ['she','او (زن)','She is my mother.','او مادر من است.'],
    ['it','آن (برای چیز یا حیوان)','It is a book.','آن یک کتاب است.'],
    ['we','ما','We are a family.','ما یک خانواده هستیم.'],
    ['they','آن‌ها','They are at home.','آن‌ها خانه هستند.'],
    ['am','هستم (فقط با I)','I am tired.','من خسته‌ام.'],
    ['is','است','This is my car.','این ماشین من است.'],
    ['are','هستی، هستیم، هستند','We are friends.','ما دوستیم.'],
    ['this','این','This is water.','این آب است.'],
    ['that','آن (اشاره به دور)','That is my house.','آن خانه‌ی من است.'],
    ['yes','بله','Yes, I am.','بله، هستم.'],
    ['no','نه، خیر','No, thank you.','نه، ممنون.'],
    ['a','یک (قبل از اسم)','I have a car.','من یک ماشین دارم.'],
    ['the','حرف تعریف (همان ... مشخص)','The tea is hot.','چای داغ است.'],
    ['and','و','You and I.','تو و من.'],
    ['not','نه، نیست (برای منفی کردن)','I am not tired.','من خسته نیستم.'],
    ['my','مال من (ـَم)','This is my book.','این کتاب من است.'],
    ['your','مال تو (ـَت)','What is your name?','اسمت چیست؟'],
  ]},
  { title: 'کارهای روزمره و خواسته‌ها', goal: 'بگویی چه کار می‌کنی، چه می‌خواهی یا چه چیزی را دوست داری.', note: 'بعد از I/you/we/they فعل معمولاً ساده می‌آید: I work, we eat. برای درخواست، جمله‌های کامل را با صدا تمرین کن.', words: [
    ['have','داشتن','I have two children.','من دو بچه دارم.'],
    ['go','رفتن','I go to school.','من به مدرسه می‌روم.'],
    ['come','آمدن','Come here, please.','لطفاً بیا اینجا.'],
    ['want','خواستن','I want water.','من آب می‌خواهم.'],
    ['like','دوست داشتن، خوش آمدن از','I like tea.','من چای دوست دارم.'],
    ['eat','خوردن (غذا)','We eat bread.','ما نان می‌خوریم.'],
    ['drink','نوشیدن','I drink tea in the morning.','من صبح‌ها چای می‌نوشم.'],
    ['see','دیدن','I see a car.','من یک ماشین می‌بینم.'],
    ['know','دانستن، شناختن','I know your name.','من اسمت را می‌دانم.'],
    ['do','انجام دادن','What do you want?','چه می‌خواهی؟'],
    ['make','درست کردن، ساختن','I make tea.','من چای درست می‌کنم.'],
    ['say','گفتن','What did you say?','چه گفتی؟'],
    ['get','گرفتن، به دست آوردن','Can I get a tea?','می‌توانم یک چای بگیرم؟'],
    ['give','دادن','Give me the book.','کتاب را به من بده.'],
    ['take','برداشتن، بردن','Take the money.','پول را بردار.'],
    ['live','زندگی کردن','I live in Tehran.','من در تهران زندگی می‌کنم.'],
    ['work','کار کردن','I work in a shop.','من در یک مغازه کار می‌کنم.'],
    ['love','عاشق بودن، خیلی دوست داشتن','I love my family.','من خانواده‌ام را خیلی دوست دارم.'],
    ['need','نیاز داشتن','I need help.','من به کمک نیاز دارم.'],
    ['can','توانستن','I can see you.','من می‌توانم تو را ببینم.'],
  ]},
  { title: 'آدم‌ها، خانه و خوراکی‌ها', goal: 'چیزها و آدم‌های اطرافت را توصیف کنی.', note: 'اسم‌ها را در جمله یاد بگیر. a معمولاً پیش از یک چیزِ قابل‌شمارش می‌آید؛ water معمولاً بدون a گفته می‌شود.', words: [
    ['man','مرد','That man is my father.','آن مرد پدر من است.'],
    ['woman','زن','The woman is happy.','آن زن خوشحال است.'],
    ['child','بچه','The child is tired.','بچه خسته است.'],
    ['friend','دوست','She is my friend.','او دوست من است.'],
    ['family','خانواده','My family is big.','خانواده‌ی من بزرگ است.'],
    ['mother','مادر','My mother makes bread.','مادرم نان درست می‌کند.'],
    ['father','پدر','My father works here.','پدرم اینجا کار می‌کند.'],
    ['house','خانه (ساختمان)','The house is big.','خانه بزرگ است.'],
    ['home','خانه (جایی که زندگی می‌کنی)','I go home.','من به خانه می‌روم.'],
    ['water','آب','Water, please.','آب، لطفاً.'],
    ['food','غذا','The food is good.','غذا خوب است.'],
    ['bread','نان','We have bread.','ما نان داریم.'],
    ['tea','چای','A tea, please.','یک چای، لطفاً.'],
    ['book','کتاب','This is a good book.','این یک کتاب خوب است.'],
    ['car','ماشین','My car is old.','ماشین من قدیمی است.'],
    ['door','در (ورودی)','Close the door, please.','لطفاً در را ببند.'],
    ['room','اتاق','My room is small.','اتاق من کوچک است.'],
    ['city','شهر','Tehran is a big city.','تهران یک شهر بزرگ است.'],
    ['school','مدرسه','The children are at school.','بچه‌ها مدرسه هستند.'],
    ['name','اسم','My name is Sara.','اسم من سارا است.'],
  ]},
  { title: 'زمان و توصیف', goal: 'درباره‌ی امروز، فردا و حالتت جمله بسازی.', note: 'today و tomorrow معمولاً آخر جمله می‌آیند: I’m busy today. صفتی مثل tired بعد از am/is می‌آید.', words: [
    ['day','روز','Have a good day!','روز خوبی داشته باشی!'],
    ['night','شب','Good night.','شب بخیر.'],
    ['today','امروز','I am busy today.','امروز سرم شلوغ است.'],
    ['tomorrow','فردا','See you tomorrow.','فردا می‌بینمت.'],
    ['yesterday','دیروز','I was at home yesterday.','دیروز خانه بودم.'],
    ['morning','صبح','Good morning!','صبح بخیر!'],
    ['time','وقت، زمان','What time is it?','ساعت چند است؟'],
    ['year','سال','Happy New Year!','سال نو مبارک!'],
    ['week','هفته','I work five days a week.','من هفته‌ای پنج روز کار می‌کنم.'],
    ['now','الان','Come now!','الان بیا!'],
    ['here','اینجا','I live here.','من اینجا زندگی می‌کنم.'],
    ['there','آنجا','My car is there.','ماشینم آنجاست.'],
    ['good','خوب','This is good.','این خوب است.'],
    ['bad','بد','That is a bad idea.','آن فکر بدی است.'],
    ['big','بزرگ','It is a big house.','آن یک خانه‌ی بزرگ است.'],
    ['small','کوچک','I have a small car.','من یک ماشین کوچک دارم.'],
    ['new','جدید، نو','This is my new phone.','این گوشی جدید من است.'],
    ['old','قدیمی، پیر','My father is old.','پدرم پیر است.'],
    ['happy','خوشحال','I am happy today.','امروز خوشحالم.'],
    ['tired','خسته','She is tired.','او خسته است.'],
  ]},
  { title: 'پرسیدن سؤال و گفتن مکان', goal: 'سؤال‌های کوتاه بپرسی و مکان را توضیح بدهی.', note: 'What/where/when نوع سؤال را مشخص می‌کنند. in یعنی داخل/در؛ on یعنی روی؛ at برای نقطه یا ساعت دقیق می‌آید.', words: [
    ['what','چه، چی','What is this?','این چیست؟'],
    ['where','کجا','Where is my bag?','کیفم کجاست؟'],
    ['who','چه کسی','Who is that man?','آن مرد کیست؟'],
    ['when','کِی، چه وقت','When do you work?','کی کار می‌کنی؟'],
    ['why','چرا','Why are you tired?','چرا خسته‌ای؟'],
    ['how','چطور','How are you?','حالت چطور است؟'],
    ['in','در، داخلِ','The book is in my bag.','کتاب در کیفم است.'],
    ['on','روی','The phone is on the table.','گوشی روی میز است.'],
    ['at','در (برای مکان یا ساعت)','See you at seven.','ساعت هفت می‌بینمت.'],
    ['to','به','I go to work.','من سر کار می‌روم.'],
    ['from','از','I am from Iran.','من اهل ایران هستم.'],
    ['with','با','I live with my family.','من با خانواده‌ام زندگی می‌کنم.'],
    ['for','برای','This is for you.','این برای توست.'],
    ['of','ـِ (مالکیت)، از','a cup of tea','یک فنجان چای'],
    ['very','خیلی','Thank you very much.','خیلی ممنون.'],
    ['many','زیاد (برای چیزهای شمردنی)','I have many friends.','من دوستان زیادی دارم.'],
    ['much','زیاد (برای چیزهای نشمردنی)','How much is it?','قیمتش چند است؟'],
    ['all','همه','All the children are here.','همه‌ی بچه‌ها اینجا هستند.'],
    ['some','مقداری، چند تا','I want some water.','کمی آب می‌خواهم.'],
    ['again','دوباره','Say it again, please.','لطفاً دوباره بگو.'],
  ]},
  { title: 'عدد، رنگ و خرید ساده', goal: 'عددها و رنگ‌ها را بفهمی و در موقعیت خرید استفاده کنی.', note: 'عدد را پیش از اسم می‌آوریم: two books. در خرید، جمله‌ی کامل مثل How much is it? از حفظ‌کردن کلمه‌ی تنها کاربردی‌تر است.', words: [
    ['one','یک (عدد ۱)','I have one child.','من یک بچه دارم.'],
    ['two','دو','Two teas, please.','دو چای، لطفاً.'],
    ['three','سه','I have three books.','من سه کتاب دارم.'],
    ['four','چهار','It is four o\'clock.','ساعت چهار است.'],
    ['five','پنج','Give me five!','بزن قدش!'],
    ['six','شش','I get up at six.','ساعت شش بیدار می‌شوم.'],
    ['seven','هفت','A week has seven days.','هفته هفت روز دارد.'],
    ['eight','هشت','I work eight hours.','هشت ساعت کار می‌کنم.'],
    ['nine','نُه (عدد ۹)','She is nine years old.','او نه سالش است.'],
    ['ten','ده','I have ten dollars.','ده دلار دارم.'],
    ['red','قرمز','I like red.','من رنگ قرمز را دوست دارم.'],
    ['blue','آبی','The sky is blue.','آسمان آبی است.'],
    ['green','سبز','Green tea, please.','چای سبز، لطفاً.'],
    ['white','سفید','My car is white.','ماشینم سفید است.'],
    ['black','سیاه','I drink black tea.','من چای سیاه می‌نوشم.'],
    ['money','پول','Time is money.','وقت طلاست.'],
    ['phone','تلفن، گوشی','My phone is new.','گوشی من نو است.'],
    ['hand','دست','Give me your hand.','دستت را به من بده.'],
    ['eye','چشم','My left eye hurts.','چشم چپم درد می‌کند.'],
    ['please','لطفاً','Please sit down.','لطفاً بنشینید.'],
  ]},
];

const wordCard = ([en, fa, ex, exFa]) => ({ id: 'W_' + en, type: 'word', en, fa, ex, exFa });

// سطح آغازین: درس‌ها با گفت‌وگوی کوتاه و عبارت‌های کامل شروع می‌شوند.
// واژه‌های آشنای فهرست قبلی به همین کارت‌های ثابت منتقل شده‌اند تا دوباره‌کاری نشود.
const STARTER_LESSONS = [
  { title: 'سلام و احوال‌پرسی', goal: 'سلام کنی و جواب ساده بدهی.', note: 'در گفت‌وگوی دوستانه، «How’s it going?» یعنی «اوضاع چطوره؟». جواب کوتاه «I’m good» طبیعی است؛ I’m کوتاه‌شده‌ی I am است.',
    chunks: [['Hi! How are you?', 'سلام! حالت چطوره؟'], ['I’m good, thanks.', 'خوبم، ممنون.'], ['Hey, how’s it going?', 'سلام، اوضاع چطوره؟']],
    words: [['hi','سلام','Hi, how are you?','سلام، حالت چطوره؟'], ['you','تو، شما','How are you?','حالت چطوره؟'], ['are','هستی، هستیم، هستند','How are you today?','امروز حالت چطوره؟'], ['good','خوب','I’m good, thanks.','خوبم، ممنون.'], ['thanks','ممنون','Thanks! See you later.','ممنون! بعداً می‌بینمت.']] },
  { title: 'اسم و آشنایی', goal: 'اسمت را بگویی و اسم طرف مقابل را بپرسی.', note: 'I’m شکل گفتاری I am است. در سؤال، What’s همان What is است.',
    chunks: [['What’s your name?', 'اسمت چیه؟'], ['Nice to meet you.', 'از آشنایی باهات خوشحالم.']],
    words: [['I','من','I’m Alex.','من الکس هستم.'], ['my','مال من، ـَم','My name is Alex.','اسم من الکس است.'], ['name','اسم','What’s your name?','اسمت چیه؟'], ['your','مال تو، ـَت','What’s your name?','اسمت چیه؟'], ['nice','خوشایند، خوب','Nice to meet you.','از آشنایی باهات خوشحالم.']] },
  { title: 'اهل کجایی؟', goal: 'درباره‌ی محل زندگی و اهل کجا بودن حرف بزنی.', note: 'Where برای پرسیدن مکان است. «I’m from…» درباره‌ی زادگاه یا کشور است؛ «I live in…» درباره‌ی محل زندگی.',
    chunks: [['Where are you from?', 'اهل کجایی؟'], ['I’m from Iran.', 'من اهل ایرانم.']],
    words: [['where','کجا','Where are you from?','اهل کجایی؟'], ['from','از، اهلِ','I’m from Iran.','من اهل ایرانم.'], ['live','زندگی کردن','I live in Tehran.','من تهران زندگی می‌کنم.'], ['in','در، داخلِ','I live in Tehran.','من تهران زندگی می‌کنم.'], ['Tehran','تهران','I live in Tehran.','من تهران زندگی می‌کنم.']] },
  { title: 'سفارش ساده', goal: 'در کافه مؤدبانه چیزی بخواهی و قیمت را بپرسی.', note: '«Could I get…?» و «I’d like…» درخواست‌های مودبانه و رایج‌اند. در گفتار، I’d کوتاه‌شده‌ی I would است.',
    chunks: [['Could I get a coffee, please?', 'ممکنه یک قهوه بهم بدین، لطفاً؟'], ['How much is it?', 'قیمتش چنده؟']],
    words: [['coffee','قهوه','Could I get a coffee, please?','ممکنه یک قهوه بهم بدین، لطفاً؟'], ['water','آب','I’d like some water.','یکم آب می‌خوام.'], ['please','لطفاً','A coffee, please.','یک قهوه، لطفاً.'], ['some','کمی، مقداری','I’d like some water.','یکم آب می‌خوام.'], ['much','چقدر، زیاد','How much is it?','قیمتش چنده؟']] },
  { title: 'کمک خواستن', goal: 'آدرس بپرسی و بگویی کمک یا توضیح لازم داری.', note: 'Can you…? برای درخواست کمک یا پرسیدن توانایی به کار می‌رود. «I don’t understand» یعنی متوجه نمی‌شوم؛ don’t شکل گفتاری do not است.',
    chunks: [['Excuse me, where’s the restroom?', 'ببخشید، سرویس بهداشتی کجاست؟'], ['Can you help me?', 'می‌تونی کمکم کنی؟']],
    words: [['restroom','سرویس بهداشتی','Excuse me, where’s the restroom?','ببخشید، سرویس بهداشتی کجاست؟'], ['can','توانستن','Can you help me?','می‌تونی کمکم کنی؟'], ['help','کمک کردن','Can you help me?','می‌تونی کمکم کنی؟'], ['understand','فهمیدن، متوجه شدن','I don’t understand.','متوجه نمی‌شم.'], ['sorry','متأسف، ببخشید','I’m sorry.','ببخشید.']] },
  { title: 'کار و برنامه‌ی روزانه', goal: 'از ساعت و کارهای روزمره حرف بزنی.', note: 'برای عادت و برنامه‌ی معمول از زمان حال ساده استفاده می‌کنیم: I go to work. برای ساعت می‌گوییم at eight.',
    chunks: [['What time do you go to work?', 'ساعت چند سر کار می‌ری؟'], ['I go to work at eight.', 'من ساعت هشت سر کار می‌رم.']],
    words: [['what','چه، چی','What time do you start?','کی شروع می‌کنی؟'], ['time','وقت، ساعت','What time do you start?','کی شروع می‌کنی؟'], ['go','رفتن','I go to work at eight.','من ساعت هشت سر کار می‌رم.'], ['work','کار کردن','I work today.','من امروز کار می‌کنم.'], ['today','امروز','I work today.','من امروز کار می‌کنم.']] },
];
// افزوده‌ی هر درس آغازین: گفت‌وگو، یک قاعده، و تمرین جمله‌سازی.
// gram: [جمله، ترجمه، کلمه‌ی جای خالی (یا null یعنی فقط چیدن جمله)، گزینه‌های غلط]
// شناسه‌ی کارت‌ها از جای هر جمله در این فهرست ساخته می‌شود؛ جمله‌ی تازه را ته فهرست اضافه کن.
const LESSON_EXTRA = [
  { dialog: [['A', 'Hi! How are you?', 'سلام! حالت چطوره؟'], ['B', 'I’m good, thanks. And you?', 'خوبم، ممنون. تو چطوری؟'], ['A', 'I’m good too.', 'منم خوبم.'], ['B', 'Hey, how’s it going?', 'اوضاع چطوره؟']],
    rule: { title: 'am و are: «هستم» و «هستی» جا نمی‌افتد', hl: ['am', 'are', 'I’m', 'You’re'],
      ex: [['I am good.', 'من خوبم.'], ['You are good.', 'تو خوبی.'], ['I’m good.', 'خوبم. (شکل کوتاه)']],
      explain: 'در فارسی «خوبم» یک کلمه است، ولی انگلیسی «هستم» را جدا می‌گوید. با I همیشه am می‌آید و با you همیشه are. در حرف زدن کوتاهش می‌کنند: I’m و you’re.',
      bad: 'I good.', good: 'I’m good.' },
    gram: [['I am good.', 'من خوبم.', 'am', ['are', 'is']], ['You are good.', 'تو خوبی.', 'are', ['am', 'is']],
      ['How are you?', 'حالت چطوره؟', 'are', ['am', 'is']], ['I’m good, thanks.', 'خوبم، ممنون.', 'I’m', ['You’re', 'I']]] },
  { dialog: [['A', 'Hi, I’m Sara. What’s your name?', 'سلام، من سارا هستم. اسمت چیه؟'], ['B', 'My name is Alex.', 'اسم من الکسه.'], ['A', 'Nice to meet you, Alex.', 'از آشنایی باهات خوشحالم، الکس.'], ['B', 'Nice to meet you too.', 'منم همین‌طور.']],
    rule: { title: 'my و your قبل از اسم می‌آیند', hl: ['my', 'My', 'your', 'Your'],
      ex: [['my name', 'اسمِ من (اسمم)'], ['your name', 'اسمِ تو (اسمت)'], ['My name is Sara.', 'اسم من ساراست.']],
      explain: 'در فارسی «ـَم» و «ـِت» به آخر اسم می‌چسبند: اسمم، اسمت. در انگلیسی my (مالِ من) و your (مالِ تو) جدا نوشته می‌شوند و قبل از اسم می‌آیند.',
      bad: 'name my', good: 'my name' },
    gram: [['My name is Sara.', 'اسم من ساراست.', 'My', ['I', 'Your']], ['What’s your name?', 'اسمت چیه؟', 'your', ['my', 'you']],
      ['Your name is Alex.', 'اسم تو الکسه.', 'Your', ['My', 'You']], ['My friend is Alex.', 'دوست من الکسه.', 'My', ['I', 'Your']]] },
  { dialog: [['A', 'Where are you from?', 'اهل کجایی؟'], ['B', 'I’m from Iran. And you?', 'من اهل ایرانم. تو چی؟'], ['A', 'I’m from Canada. Are you from Tehran?', 'من اهل کانادام. اهل تهرانی؟'], ['B', 'No, I’m from Shiraz. I live in Tehran.', 'نه، اهل شیرازم. تهران زندگی می‌کنم.']],
    rule: { title: 'سؤال با are: جای you و are عوض می‌شود', hl: ['are', 'Are', 'Where'],
      ex: [['You are from Iran.', 'تو اهل ایرانی.'], ['Are you from Iran?', 'اهل ایرانی؟'], ['Where are you from?', 'اهل کجایی؟']],
      explain: 'در فارسی سؤال را فقط با لحن می‌سازیم. در انگلیسی are به اول جمله می‌آید: Are you…? اگر کلمه‌ی پرسشی مثل where داشته باشیم، اول آن می‌آید و بعد are.',
      bad: 'Where you are from?', good: 'Where are you from?' },
    gram: [['Are you from Iran?', 'اهل ایرانی؟', 'Are', ['You', 'Am']], ['Where are you from?', 'اهل کجایی؟', 'are', ['you', 'am']],
      ['I’m from Iran.', 'من اهل ایرانم.', 'from', ['in', 'where']], ['I live in Tehran.', 'من تهران زندگی می‌کنم.', 'in', ['from', 'are']]] },
  { dialog: [['A', 'Hi! Could I get a coffee, please?', 'سلام! ممکنه یک قهوه بهم بدین؟'], ['B', 'Sure.', 'حتماً.'], ['A', 'And some water, please. How much is it?', 'یکم آب هم لطفاً. قیمتش چنده؟'], ['B', 'It’s five dollars.', 'پنج دلار می‌شه.'], ['A', 'Thanks!', 'ممنون!']],
    rule: { title: 'a و an یعنی «یک»؛ some یعنی «کمی»', hl: ['a', 'an', 'some'],
      ex: [['a coffee', 'یک قهوه'], ['an egg', 'یک تخم‌مرغ'], ['some water', 'کمی آب']],
      explain: 'قبل از یک چیز شمردنی a می‌آید. اگر آن کلمه با صدای a، e، i، o یا u شروع شود، an می‌گوییم تا راحت‌تر ادا شود. آب و چیزهایی مثل آن شمرده نمی‌شوند، پس برایشان some (کمی) می‌گوییم.',
      bad: 'a egg / a water', good: 'an egg / some water' },
    gram: [['Could I get a coffee, please?', 'ممکنه یک قهوه بهم بدین، لطفاً؟', 'a', ['an', 'some']], ['I’d like an egg.', 'یک تخم‌مرغ می‌خوام.', 'an', ['a', 'some']],
      ['I’d like some water.', 'یکم آب می‌خوام.', 'some', ['a', 'an']], ['A coffee and an egg, please.', 'یک قهوه و یک تخم‌مرغ، لطفاً.', 'an', ['a', 'some']]] },
  { dialog: [['A', 'Excuse me. Can you help me?', 'ببخشید. می‌تونی کمکم کنی؟'], ['B', 'Sure.', 'حتماً.'], ['A', 'Where’s the restroom?', 'سرویس بهداشتی کجاست؟'], ['B', 'It’s over there.', 'اون‌جاست.'], ['A', 'Sorry, I don’t understand.', 'ببخشید، متوجه نمی‌شم.'], ['B', 'There. On the left.', 'اون‌جا. سمت چپ.'], ['A', 'Oh, thank you!', 'آهان، ممنون!']],
    rule: { title: 'can + فعل: «می‌توانم…»', hl: ['can', 'Can', 'can’t'],
      ex: [['I can help.', 'می‌تونم کمک کنم.'], ['Can you help me?', 'می‌تونی کمکم کنی؟'], ['I can’t help.', 'نمی‌تونم کمک کنم.']],
      explain: 'بعد از can فعل بدون هیچ تغییری می‌آید و to لازم نیست. برای سؤال، can به اول جمله می‌رود (مثل are در درس ۳). شکل منفی‌اش can’t است.',
      bad: 'I can to help.', good: 'I can help.' },
    gram: [['Can you help me?', 'می‌تونی کمکم کنی؟', 'Can', ['Are', 'You']], ['I can help you.', 'می‌تونم کمکت کنم.', 'help', ['to help', 'helps']],
      ['Sorry, I can’t help.', 'ببخشید، نمی‌تونم کمک کنم.', 'can’t', ['can', 'am']], ['I can understand you.', 'می‌تونم بفهممت.', 'understand', ['to understand', 'understands']]] },
  { dialog: [['A', 'What time do you go to work?', 'ساعت چند سر کار می‌ری؟'], ['B', 'I go to work at eight.', 'ساعت هشت سر کار می‌رم.'], ['A', 'Do you work today?', 'امروز کار می‌کنی؟'], ['B', 'Yes, I work today. And you?', 'آره، امروز کار می‌کنم. تو چی؟'], ['A', 'I don’t work today.', 'من امروز کار نمی‌کنم.']],
    rule: { title: 'ترتیب جمله: کی + کار + کجا + کِی', hl: ['go', 'work'],
      ex: [['I go to work at eight.', 'من ساعت هشت سر کار می‌رم.'], ['I work today.', 'من امروز کار می‌کنم.']],
      explain: 'در فارسی فعل آخر جمله می‌آید. در انگلیسی فعل درست بعد از کننده‌ی کار می‌آید: اول «کی» (I)، بعد «کار» (go)، بعد «کجا» (to work)، و آخر «کِی» (at eight). اشتباه اول فارسی‌زبان‌ها همین جای فعل است.',
      bad: 'I at eight to work go.', good: 'I go to work at eight.' },
    gram: [['I go to work at eight.', 'من ساعت هشت سر کار می‌رم.', null, ['in']], ['I work today.', 'من امروز کار می‌کنم.', null, ['am']],
      ['You go to work at eight.', 'تو ساعت هشت سر کار می‌ری.', null, ['in']], ['I live in Tehran.', 'من تهران زندگی می‌کنم.', null, ['at']]] },
];
// جمله‌های تمرین آزاد: کارت مرور نیستند و روی برنامه‌ی مرور اثری ندارند. قالب مثل gram.
const PRACTICE_MORE = [
  [['I am fine.', 'من خوبم.', 'am', ['are', 'is']], ['You are nice.', 'تو مهربونی.', 'are', ['am', 'is']],
   ['I’m good today.', 'امروز خوبم.', 'I’m', ['You’re', 'I']], ['How are you today?', 'امروز حالت چطوره؟', 'are', ['am', 'is']],
   ['You’re good.', 'تو خوبی.', 'You’re', ['I’m', 'You']], ['I am good too.', 'منم خوبم.', 'am', ['are', 'is']],
   ['Hi! I am good.', 'سلام! من خوبم.', 'am', ['are', 'is']], ['I’m OK, thanks.', 'خوبم، ممنون.', 'I’m', ['I', 'You’re']],
   ['You are fine.', 'تو خوبی.', 'are', ['am', 'is']], ['You are tired.', 'تو خسته‌ای.', 'are', ['am', 'is']],
   ['I am tired.', 'من خسته‌ام.', 'am', ['are', 'is']], ['How are you? I’m good.', 'حالت چطوره؟ خوبم.', null, ['am']]],
  [['My name is Reza.', 'اسم من رضاست.', 'My', ['I', 'Your']], ['Your name is nice.', 'اسمت قشنگه.', 'Your', ['You', 'My']],
   ['Is your name Sara?', 'اسمت ساراست؟', 'your', ['you', 'my']], ['My friend is nice.', 'دوستم مهربونه.', 'My', ['I', 'Your']],
   ['Your friend is Alex.', 'دوستت الکسه.', 'Your', ['You', 'My']], ['What’s my name?', 'اسم من چیه؟', 'my', ['I', 'your']],
   ['My name is not Alex.', 'اسم من الکس نیست.', 'My', ['I', 'Your']], ['My teacher is nice.', 'معلمم مهربونه.', 'My', ['I', 'Your']],
   ['Your teacher is Sara.', 'معلمت ساراست.', 'Your', ['You', 'My']], ['I’m Sara. My name is Sara.', 'من سارام. اسمم ساراست.', null, ['your']],
   ['Nice to meet you, Reza.', 'از آشنایی باهات خوشحالم، رضا.', null, ['my']], ['What’s your name?', 'اسمت چیه؟', null, ['my']]],
  [['Are you from Tehran?', 'اهل تهرانی؟', 'Are', ['You', 'Am']], ['Are you good?', 'خوبی؟', 'Are', ['You', 'Am']],
   ['Where are you?', 'کجایی؟', 'are', ['you', 'am']], ['Are you from Shiraz?', 'اهل شیرازی؟', 'Are', ['You', 'Am']],
   ['I’m from Shiraz.', 'من اهل شیرازم.', 'from', ['in', 'where']], ['I live in Shiraz.', 'من شیراز زندگی می‌کنم.', 'in', ['from', 'are']],
   ['You live in Tehran.', 'تو تهران زندگی می‌کنی.', 'in', ['from', 'are']], ['Where are you from, Sara?', 'اهل کجایی، سارا؟', 'Where', ['What', 'Are']],
   ['Are you Alex?', 'تو الکسی؟', 'Are', ['You', 'Am']], ['You are from Iran.', 'تو اهل ایرانی.', 'from', ['in', 'where']],
   ['Are you from Canada?', 'اهل کانادایی؟', null, ['am']], ['Where are you from?', 'اهل کجایی؟', null, ['is']]],
  [['I’d like a coffee.', 'یک قهوه می‌خوام.', 'a', ['an', 'some']], ['Could I get some water?', 'ممکنه یکم آب بهم بدین؟', 'some', ['a', 'an']],
   ['An egg, please.', 'یک تخم‌مرغ، لطفاً.', 'An', ['A', 'Some']], ['I’d like an apple.', 'یک سیب می‌خوام.', 'an', ['a', 'some']],
   ['Could I get a tea, please?', 'ممکنه یک چای بهم بدین، لطفاً؟', 'a', ['an', 'some']], ['Some water, please.', 'یکم آب، لطفاً.', 'Some', ['A', 'An']],
   ['I’d like some milk.', 'یکم شیر می‌خوام.', 'some', ['a', 'an']], ['A coffee and some water, please.', 'یک قهوه و یکم آب، لطفاً.', 'some', ['a', 'an']],
   ['Could I get an orange?', 'ممکنه یک پرتقال بهم بدین؟', 'an', ['a', 'some']], ['How much is a coffee?', 'یک قهوه چنده؟', 'a', ['an', 'some']],
   ['How much is it?', 'قیمتش چنده؟', null, ['many']], ['I’d like an egg, please.', 'یک تخم‌مرغ می‌خوام، لطفاً.', null, ['a']]],
  [['Can I help you?', 'می‌تونم کمکت کنم؟', 'Can', ['Am', 'I']], ['I can’t understand.', 'نمی‌تونم بفهمم.', 'can’t', ['can', 'am']],
   ['You can help me.', 'تو می‌تونی کمکم کنی.', 'help', ['to help', 'helps']], ['Can you understand me?', 'می‌تونی منو بفهمی؟', 'Can', ['Are', 'You']],
   ['I can go.', 'می‌تونم برم.', 'go', ['to go', 'goes']], ['Sorry, I can’t go.', 'ببخشید، نمی‌تونم برم.', 'can’t', ['can', 'am']],
   ['Can you help me, please?', 'می‌تونی کمکم کنی، لطفاً؟', 'Can', ['Are', 'You']], ['I can speak English.', 'می‌تونم انگلیسی حرف بزنم.', 'speak', ['to speak', 'speaks']],
   ['Can you speak English?', 'می‌تونی انگلیسی حرف بزنی؟', 'Can', ['Are', 'You']], ['I can’t speak English.', 'نمی‌تونم انگلیسی حرف بزنم.', 'can’t', ['can', 'am']],
   ['You can go.', 'می‌تونی بری.', null, ['to']], ['I can help you.', 'می‌تونم کمکت کنم.', null, ['to']]],
  [['I go to work at nine.', 'من ساعت نه سر کار می‌رم.', null, ['in']], ['You work today.', 'تو امروز کار می‌کنی.', null, ['are']],
   ['I work in Tehran.', 'من تهران کار می‌کنم.', null, ['at']], ['I go to work today.', 'من امروز سر کار می‌رم.', null, ['am']],
   ['I live in Shiraz.', 'من شیراز زندگی می‌کنم.', null, ['at']], ['You live in Tehran.', 'تو تهران زندگی می‌کنی.', null, ['are']],
   ['I go home at six.', 'من ساعت شش می‌رم خونه.', null, ['to']], ['I work at eight.', 'من ساعت هشت کار می‌کنم.', null, ['in']],
   ['We go to work at eight.', 'ما ساعت هشت سر کار می‌ریم.', null, ['in']], ['I go to school at seven.', 'من ساعت هفت مدرسه می‌رم.', null, ['in']],
   ['I work in Tehran today.', 'من امروز تهران کار می‌کنم.', null, ['at']], ['What time do you go to work?', 'ساعت چند سر کار می‌ری؟', null, ['are']]],
];
// دسته‌ی دوم جمله‌های تمرین آزاد (۱۲ جمله‌ی دیگر برای هر درس)
const PRACTICE_MORE2 = [
  [['Hello! How are you?', 'سلام! حالت چطوره؟', 'are', ['am', 'is']], ['I am happy.', 'من خوشحالم.', 'am', ['are', 'is']],
   ['You are late.', 'تو دیر کردی.', 'are', ['am', 'is']], ['I’m hungry.', 'گرسنه‌ام.', 'I’m', ['You’re', 'I']],
   ['You’re right.', 'حق با توست.', 'You’re', ['I’m', 'You']], ['Thanks, I’m fine.', 'ممنون، خوبم.', 'I’m', ['You’re', 'I']],
   ['How are you, Sara?', 'حالت چطوره، سارا؟', 'are', ['am', 'is']], ['I am not tired.', 'من خسته نیستم.', 'am', ['are', 'is']],
   ['You are not late.', 'تو دیر نکرده‌ای.', 'are', ['am', 'is']], ['I am ready.', 'من آماده‌ام.', 'am', ['are', 'is']],
   ['You are very kind.', 'تو خیلی مهربونی.', 'are', ['am', 'is']], ['I’m sorry.', 'ببخشید.', null, ['are']]],
  [['My name is Sara.', 'اسم من ساراست.', 'My', ['I', 'Your']], ['What is your name?', 'اسم شما چیه؟', 'your', ['you', 'my']],
   ['Your name is Reza.', 'اسم تو رضاست.', 'Your', ['You', 'My']], ['This is my friend.', 'این دوست منه.', 'my', ['I', 'your']],
   ['Is this your phone?', 'این گوشی توئه؟', 'your', ['you', 'my']], ['My phone is new.', 'گوشی من نوئه.', 'My', ['I', 'Your']],
   ['Your teacher is nice.', 'معلمت مهربونه.', 'Your', ['You', 'My']], ['My name is Ali. Nice to meet you.', 'اسم من علیه. از آشنایی خوشحالم.', null, ['your']],
   ['What’s your friend’s name?', 'اسم دوستت چیه؟', null, ['my']], ['Is your name Ali?', 'اسمت علیه؟', 'your', ['you', 'my']],
   ['My friend is Sara.', 'دوستم ساراست.', 'My', ['I', 'Your']], ['Your phone is here.', 'گوشی تو اینجاست.', 'Your', ['You', 'My']]],
  [['Where are you from?', 'اهل کجایی؟', 'from', ['in', 'at']], ['I’m from Iran.', 'من اهل ایرانم.', 'from', ['in', 'where']],
   ['Are you from Isfahan?', 'اهل اصفهانی؟', 'Are', ['You', 'Am']], ['I live in Tabriz.', 'من تبریز زندگی می‌کنم.', 'in', ['from', 'are']],
   ['Is she from Tehran?', 'او اهل تهرانه؟', 'Is', ['Are', 'Am']], ['He is from Mashhad.', 'او اهل مشهده.', 'is', ['are', 'am']],
   ['Where do you live?', 'کجا زندگی می‌کنی؟', 'Where', ['What', 'Are']], ['I live in Iran.', 'من توی ایران زندگی می‌کنم.', 'in', ['from', 'are']],
   ['We are from Iran.', 'ما اهل ایرانیم.', 'from', ['in', 'where']], ['Are you from here?', 'اهل اینجایی؟', null, ['am']],
   ['You are not from Tehran.', 'تو اهل تهران نیستی.', null, ['am']], ['Where is Sara from?', 'سارا اهل کجاست؟', null, ['are']]],
  [['I’d like a tea, please.', 'یک چای می‌خوام، لطفاً.', 'a', ['an', 'some']], ['Some bread, please.', 'یکم نون، لطفاً.', 'Some', ['A', 'An']],
   ['An orange juice, please.', 'یک آب‌پرتقال، لطفاً.', 'An', ['A', 'Some']], ['I’d like some rice.', 'یکم برنج می‌خوام.', 'some', ['a', 'an']],
   ['Could I get a pen?', 'ممکنه یک خودکار بهم بدین؟', 'a', ['an', 'some']], ['Could I get an ice cream?', 'ممکنه یک بستنی بهم بدین؟', 'an', ['a', 'some']],
   ['Can I have some sugar?', 'می‌تونم یکم شکر داشته باشم؟', 'some', ['a', 'an']], ['I’d like a table for two.', 'یک میز دو نفره می‌خوام.', 'a', ['an', 'some']],
   ['How much is this?', 'این چنده؟', null, ['many']], ['An apple and a banana, please.', 'یک سیب و یک موز، لطفاً.', 'An', ['A', 'Some']],
   ['I’d like some tea.', 'یکم چای می‌خوام.', 'some', ['a', 'an']], ['Could I get the bill, please?', 'ممکنه صورتحساب رو بیارین، لطفاً؟', null, ['an']]],
  [['Can you open the door?', 'می‌تونی در رو باز کنی؟', 'Can', ['Are', 'You']], ['I can swim.', 'می‌تونم شنا کنم.', 'swim', ['to swim', 'swims']],
   ['She can cook.', 'او می‌تونه آشپزی کنه.', 'cook', ['to cook', 'cooks']], ['He can’t drive.', 'او نمی‌تونه رانندگی کنه.', 'can’t', ['can', 'is']],
   ['Can I sit here?', 'می‌تونم اینجا بشینم؟', 'Can', ['Am', 'I']], ['We can help you.', 'ما می‌تونیم کمکت کنیم.', 'help', ['to help', 'helps']],
   ['Can you say it again?', 'می‌تونی دوباره بگی؟', 'Can', ['Are', 'You']], ['I can’t hear you.', 'صداتو نمی‌شنوم.', 'can’t', ['can', 'am']],
   ['You can call me.', 'می‌تونی بهم زنگ بزنی.', 'call', ['to call', 'calls']], ['Can you wait, please?', 'می‌تونی صبر کنی، لطفاً؟', null, ['to']],
   ['I can read English.', 'می‌تونم انگلیسی بخونم.', null, ['to']], ['They can’t come today.', 'اونا امروز نمی‌تونن بیان.', null, ['to']]],
  [['I go to school at seven.', 'من ساعت هفت مدرسه می‌رم.', null, ['in']], ['You eat lunch at one.', 'تو ساعت یک ناهار می‌خوری.', null, ['are']],
   ['I drink tea in the morning.', 'من صبح چای می‌خورم.', null, ['am']], ['We work in Tehran.', 'ما تهران کار می‌کنیم.', null, ['at']],
   ['I get up at six.', 'من ساعت شش بیدار می‌شم.', null, ['in']], ['I go home at five.', 'من ساعت پنج می‌رم خونه.', null, ['to']],
   ['What time do you eat lunch?', 'ساعت چند ناهار می‌خوری؟', null, ['are']], ['I don’t work today.', 'من امروز کار نمی‌کنم.', null, ['am']],
   ['I study English at night.', 'من شب‌ها انگلیسی می‌خونم.', null, ['in']], ['You live in Shiraz.', 'تو شیراز زندگی می‌کنی.', null, ['at']],
   ['We go to work at nine.', 'ما ساعت نه سر کار می‌ریم.', null, ['in']], ['I work at home today.', 'من امروز تو خونه کار می‌کنم.', null, ['in']]],
];
PRACTICE_MORE.forEach((a, i) => a.push(...PRACTICE_MORE2[i]));
// درس‌های ۷ تا ۲۴ در فایل‌های lessons2a/b/c.js نوشته شده‌اند (هر درس: همه‌ی بخش‌ها در یک شیء)
[typeof LESSONS2A !== 'undefined' ? LESSONS2A : [], typeof LESSONS2B !== 'undefined' ? LESSONS2B : [], typeof LESSONS2C !== 'undefined' ? LESSONS2C : []]
  .flat().forEach(L => { STARTER_LESSONS.push(L); LESSON_EXTRA.push({}); PRACTICE_MORE.push(L.more || []); });
// واژه‌های مرحله‌ی ۲ (۱۲۰ واژه‌ی پایه) به درس مناسبشان منتقل شدند؛ شناسه‌ی کارت‌ها همان W_… است و پیشرفت قبلی حفظ می‌شود.
const FOLD = {
  1: 'am is yes no', 2: 'and friend', 4: 'a the get', 3: 'one two three four five', 5: 'give', 6: 'six seven eight nine ten', 7: 'we they eat drink book',
  8: 'he she man woman', 9: 'do know who why', 10: 'not many', 11: 'on at to school city', 12: 'it house door room here there',
  13: 'want like love food bread tea', 14: 'have family mother father child', 15: 'this that red blue green white black',
  16: 'now tired happy hand eye', 17: 'yesterday night bad', 18: 'make morning day', 19: 'come see week year',
  20: 'when how say', 21: 'tomorrow home again', 22: 'big small new old very of', 23: 'with phone all for', 24: 'take need car money',
};
Object.entries(FOLD).forEach(([n, ws]) => ws.split(' ').forEach(en => {
  const w = BANDS.flatMap(b => b.words).find(x => x[0] === en), L = STARTER_LESSONS[n - 1];
  if (w && L && !L.words.some(x => x[0] === en)) L.words.push(w);
}));
STARTER_LESSONS.forEach((l, i) => Object.assign(l, LESSON_EXTRA[i] || {}));
STARTER_LESSONS.forEach((l, i) => { l.more = PRACTICE_MORE[i] || []; });
if (typeof applyFill === 'function') applyFill(STARTER_LESSONS, BANDS); // fill.js: کلمه‌های جمله‌ها
const STARTER_WORDS = new Set(STARTER_LESSONS.flatMap(l => l.words.map(w => w[0])));
const BASE_WORDS = new Map(BANDS.flatMap(b => b.words).map(w => [w[0], w]));
const SEEN_WORDS = new Set();
const starterStages = [{ id: 's0', title: 'سطح آغازین: گفت‌وگوی روزمره (Pre-A1)', units: STARTER_LESSONS.map((l, i) => ({
  id: 'f0_' + (i + 1), title: l.title, goal: l.goal, note: l.note, dialog: l.dialog, rule: l.rule,
  practice: [...(l.gram || []), ...l.more].map((g, j) => ({ id: `P_f0_${i + 1}_${j + 1}`, type: 'gram', unit: 'f0_' + (i + 1), en: g[0], fa: g[1], gap: g[2], opts: g[3] || [] })),
  cards: [
    ...l.chunks.map((x, j) => ({ id: `C_f0_${i + 1}_${j + 1}`, type: 'word', kind: 'chunk', en: x[0], fa: x[1], ex: x[0], exFa: x[1] })),
    ...l.words.filter(w => !SEEN_WORDS.has(w[0]) && SEEN_WORDS.add(w[0])).map(w => { // واژه‌ی تکراری در درس بعدی دوباره کارت نمی‌شود
      const base = BASE_WORDS.get(w[0]);
      return base ? { ...wordCard(base), fa: w[1], ex: w[2], exFa: w[3] } : wordCard(w); // معنی همان درس، شناسه‌ی قبلی
    }),
    ...(l.gram || []).map((g, j) => ({ id: `G_f0_${i + 1}_${j + 1}`, type: 'gram', en: g[0], fa: g[1], gap: g[2], opts: g[3] || [] })),
  ],
})) }];
for (const band of BANDS) band.words = band.words.filter(w => !STARTER_WORDS.has(w[0]));

// درس‌های ۱ تا ۶ پیش از الفبا می‌آیند (بدون تایپ انگلیسی)؛ درس‌های ۷ تا ۲۴ بعد از الفبا، چون تمرین‌هایشان تایپ دارد.
const lessonsB = { id: 's0b', title: 'سطح مقدماتی: گرامر و گفت‌وگو (A1)', units: starterStages[0].units.slice(6) };
starterStages[0].units = starterStages[0].units.slice(0, 6);
const bandUnits = BANDS.map((b, i) => ({ id: 'u2_' + (i + 1), title: b.title, goal: b.goal, note: b.note, cards: b.words.map(wordCard) })).filter(u => u.cards.length);
const STAGES = [
  ...starterStages,
  { id: 's1', title: 'مرحله‌ی ۱: الفبا و صداها', units: [
    { id: 'u1_1', title: 'حروف A تا G', cards: LETTERS.slice(0, 7).map(letterCard) },
    { id: 'u1_2', title: 'حروف H تا N', cards: LETTERS.slice(7, 14).map(letterCard) },
    { id: 'u1_3', title: 'حروف O تا U', cards: LETTERS.slice(14, 21).map(letterCard) },
    { id: 'u1_4', title: 'حروف V تا Z', cards: LETTERS.slice(21).map(letterCard) },
    { id: 'u1_5', title: 'صداهای سخت برای فارسی‌زبان‌ها', cards: PAIRS.map(pairCard) },
  ]},
  lessonsB,
  ...(bandUnits.length ? [{ id: 's2', title: 'مرحله‌ی ۲: واژه‌های باقی‌مانده', units: bandUnits }] : []),
];

// بانک آزمون تعیین سطح: هر دسته یک بازه‌ی تقریبی از فهرست پرکاربردترین کلمه‌ها
const LEVEL_BANK = [
  { band: 1, label: '۳۰۰ کلمه‌ی اول', size: 300, words: [
    ['water','آب'],['house','خانه'],['friend','دوست'],['eat','خوردن'],['big','بزرگ'],['today','امروز'],
    ['money','پول'],['buy','خریدن'],['open','باز کردن'],['small','کوچک'],['night','شب'],['sleep','خوابیدن'],
  ]},
  { band: 2, label: 'کلمه‌های ۳۰۰ تا ۱۰۰۰', size: 700, words: [
    ['weather','آب‌وهوا'],['kitchen','آشپزخانه'],['borrow','قرض گرفتن'],['angry','عصبانی'],['mountain','کوه'],['invite','دعوت کردن'],
    ['healthy','سالم'],['ticket','بلیت'],['neighbor','همسایه'],['quiet','ساکت، آرام'],['explain','توضیح دادن'],['empty','خالی'],
  ]},
  { band: 3, label: 'کلمه‌های ۱۰۰۰ تا ۲۰۰۰', size: 1000, words: [
    ['ancient','باستانی'],['decrease','کاهش دادن'],['polite','مؤدب'],['journey','سفر'],['surround','احاطه کردن'],['grateful','سپاسگزار'],
    ['rescue','نجات دادن'],['ordinary','معمولی'],['harvest','برداشت محصول'],['frighten','ترساندن'],['generous','سخاوتمند'],['obey','اطاعت کردن'],
  ]},
  { band: 4, label: 'کلمه‌های ۲۰۰۰ تا ۳۵۰۰', size: 1500, words: [
    ['reluctant','بی‌میل، اکراه‌دار'],['wander','پرسه زدن'],['fragile','شکننده'],['abandon','رها کردن'],['diminish','کم شدن'],['vivid','زنده و روشن'],
    ['cautious','محتاط'],['thrive','رونق گرفتن'],['scarce','کمیاب'],['persuade','متقاعد کردن'],['conceal','پنهان کردن'],['gloomy','دلگیر، تیره'],
  ]},
  { band: 5, label: 'کلمه‌های ۳۵۰۰ تا ۶۰۰۰', size: 2500, words: [
    ['meticulous','بسیار دقیق و وسواسی'],['ambiguous','مبهم'],['deter','بازداشتن'],['prudent','دوراندیش'],['elusive','دست‌نیافتنی'],['mundane','پیش‌پاافتاده'],
    ['scrutinize','موشکافانه بررسی کردن'],['resilient','تاب‌آور'],['plausible','باورکردنی'],['tedious','کسل‌کننده'],['candid','رک و صریح'],['alleviate','تسکین دادن'],
  ]},
];
