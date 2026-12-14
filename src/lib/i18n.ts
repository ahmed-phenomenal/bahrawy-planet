export type Lang = "en" | "ar";

export const LANG_COOKIE = "bp_lang";
export const DEFAULT_LANG: Lang = "en";

export const isLang = (value: unknown): value is Lang =>
  value === "en" || value === "ar";

export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");

// Arabic digits (٣٥٠). For normal digits (350) in Arabic use "ar-EG-u-nu-latn"
const NUMBER_LOCALE: Record<Lang, string> = { en: "en-US", ar: "ar-EG" };
const CURRENCY_AR = "ج.م";

export function num(
  lang: Lang,
  value: number,
  options?: Intl.NumberFormatOptions
) {
  return value.toLocaleString(NUMBER_LOCALE[lang], options);
}

// English: "EGP 350"   Arabic: "٣٥٠ ج.م"
export function formatMoneyL(lang: Lang, value: number) {
  const n = num(lang, value, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return lang === "ar" ? `${n} ${CURRENCY_AR}` : `EGP ${n}`;
}

// "09:00" -> "9:00 AM"  /  "٩:٠٠ ص"
export function formatClockL(lang: Lang, value: string) {
  const [h, m] = value.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return value;

  const d = getDict(lang);
  const hour = h % 12 === 0 ? 12 : h % 12;
  const hh = num(lang, hour, { useGrouping: false });
  const mm = num(lang, m, { minimumIntegerDigits: 2, useGrouping: false });
  return `${hh}:${mm} ${h >= 12 ? d.pm : d.am}`;
}

// ---------------------------------------------------------------------------
// English
// ---------------------------------------------------------------------------
const en = {
  brand: { first: "Bahrawy", second: "Planet", full: "Bahrawy Planet" },

  nav: {
    links: { home: "Home", about: "About", books: "Books", footer: "Footer" },
    logoAlt: "Bahrawy Planet logo",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    langButton: "عربي",
    langLabel: "Switch to Arabic",
        login: "Login",
    signup: "Sign up",
    logout: "Log out",
    hello: "Hi,",
    cart: "Cart",
  },
    auth: {
    loginTitle: "Welcome back",
    loginSub: "Sign in to add books to your cart.",
    signupTitle: "Create your account",
    signupSub: "Join Bahrawy Planet in a minute.",
    completeTitle: "One last step",
    completeSub: "Add your phone number so we can reach you about your orders.",
    name: "Full name",
    namePh: "Your name",
    email: "Email",
    emailPh: "you@example.com",
    phone: "Phone number",
    phonePh: "01xxxxxxxxx",
    password: "Password",
    passwordPh: "At least 8 characters",
    confirm: "Confirm password",
    confirmPh: "Repeat your password",
    showHide: "Show or hide password",
    login: "Sign In",
    loggingIn: "Signing in...",
    signup: "Create Account",
    signingUp: "Creating account...",
    save: "Save and continue",
    saving: "Saving...",
    skip: "Skip for now",
    or: "or",
    facebook: "Continue with Facebook",
    noAccount: "New here?",
    haveAccount: "Already have an account?",
    goSignup: "Create an account",
    goLogin: "Sign in",
    errors: {
      name: "Please enter your name (at least 2 letters).",
      email: "Please enter a valid email.",
      phone: "Please enter a valid phone number.",
      passwordShort: "Password must be at least 8 characters.",
      passwordMatch: "The two passwords do not match.",
      required: "Please fill in all fields.",
      invalid: "Wrong email or password.",
      email_taken: "This email is already registered. Try signing in.",
      email_exists:
        "An account with this email already exists. Sign in with your email and password.",
      social_only:
        "This account uses Google or Facebook. Please sign in with it.",
      bad_phone: "Please enter a valid phone number.",
      bad_password: "Password must be at least 8 characters.",
      invalid_data: "Please check your details and try again.",
      too_many: "Too many attempts. Please wait a minute.",
      disabled: "This account is disabled.",
      not_configured: "This sign-in method is not available yet.",
      offline: "Could not reach the server. Please try again.",
      facebookCancelled: "Facebook sign-in was cancelled.",
      generic: "Something went wrong. Please try again.",
    } as Record<string, string>,
  },

  cart: {
    title: "Your Cart",
    empty: "Your cart is empty.",
    browse: "Browse Books",
    add: "Add to Cart",
    adding: "Adding...",
    added: "Added to your cart.",
    viewCart: "View cart",
    signInHint: "You will be asked to sign in before adding books.",
    outOfStock: "Sorry, this book is out of stock.",
    addFailed: "Could not add this book. Please try again.",
    remove: "Remove",
    qty: "Quantity",
    increase: "Increase quantity",
    decrease: "Decrease quantity",
    total: "Total",
    items: (n: number) => (n === 1 ? "1 item" : `${n} items`),
    checkoutSoon: "Checkout is coming soon.",
    loadFailed: "Could not load your cart. Please try again.",
    updateFailed: "Could not update your cart. Please try again.",
  },

  theme: {
    toggle: "Toggle dark mode",
    toLight: "Switch to light mode",
    toDark: "Switch to dark mode",
  },

  home: {
    heroAlt: "Books on a shelf",
    badge: "Welcome to our planet of books",
    description:
      "Find the best books in one place. Explore our hand-picked collection and discover your next great read.",
    browse: "Browse Books",
    aboutUs: "About Us",
    welcome: "Welcome to",
    planetsTagline: "Find your favorite planet and discover everything you love with us.",
    planets: ["Books Planet", "Bags & Gifts Planet", "Toys Planet", "Accessories Planet"],
    whyA: "Why",
    whyB: "Choose Us",
    features: [
      {
        title: "Huge Collection",
        text: "Thousands of titles across every genre, from timeless classics to the latest releases.",
      },
      {
        title: "Fast Delivery",
        text: "Your books packed with care and delivered to your door quickly and safely.",
      },
      {
        title: "Best Prices",
        text: "Great deals and regular discounts so reading never has to be expensive.",
      },
    ],
  },

  about: {
    imageAlt: "Inside Bahrawy Planet",
    badge: "About Us",
    titleA: "We Love",
    titleB: "Books",
    titleC: "As Much As You Do",
    p1: "Bahrawy Planet started with a simple idea: everyone deserves easy access to great stories. We bring together bestsellers, timeless classics, and hidden gems in one place, so you can find your next favorite read without the hassle.",
    p2: "Every title in our collection is chosen with care, and our team is always here to help you pick the right book for you or for someone you care about.",
    points: [
      "Hand-picked books across every genre",
      "Fast and careful delivery to your door",
      "Fair prices and regular discounts",
      "Friendly support from real book lovers",
    ],
    button: "Explore Our Books",
  },

  books: {
    badge: "Our Collection",
    titleA: "Featured",
    titleB: "Books",
    subtitle:
      "Hand-picked titles for every kind of reader. Choose a category and tap any book to see more details.",
    empty: "Our books are coming soon. Please check back in a moment.",
  },

  card: { by: "by", view: "View Details" },

  shop: {
    titleA: "Find Your Next",
    titleB: "Book",
    searchPh: "Search by title, author or category...",
    searchLabel: "Search books",
    clear: "Clear search",
    categories: "Categories",
    all: "All",
    noResults: "No books match your search.",
    typesLabel: "What are you looking for?",
    types: {
      books: "Books",
      gifts: "Bags & Gifts",
      toys: "Toys",
      accessories: "Accessories",
    } as Record<string, string>,
    findCategory: "Find a category...",
    noCategory: "No category with this name.",
    showMore: "Show categories",
    soonTitle: "Coming soon",
    soonText: "We are preparing this section. Check back soon!",
    groups: {
      fiction: "Fiction & Literature",
      knowledge: "Culture & Knowledge",
      mind: "Psychology & Work",
      kids: "Kids",
      languages: "Languages",
    } as Record<string, string>,
  },

  detail: {
    back: "Back to books",
    pages: "Pages",
    language: "Language",
    year: "Year",
    publisher: "Publisher",
  },

  footer: {
    about:
      "Your friendly corner for great reads. Discover bestsellers, classics, and hidden gems, all in one place.",
    contact: "Contact Us",
    address: "El Shorouk, Cairo, Egypt",
    hours: "Opening Hours",
    closed: "Closed",
    rights: "All rights reserved.",
  },

  feedback: {
    title: "Tell us what you think",
    name: "Your name",
    message: "Your message",
    send: "Send Feedback",
    sending: "Sending...",
    thanks: "Thank you for your feedback!",
    generic: "Something went wrong.",
    offline: "Could not reach the server. Please try again.",
    tooMany: "Too many messages. Please wait a minute.",
    invalid: "Please check your details and try again.",
    starsLabel: (n: number) => `${n} stars`,
    ratingLabel: "Rating",
  },

  notFound: { title: "404 - Page not found", back: "Back to home" },

  weekdays: [
    "Saturday",
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ],
  am: "AM",
  pm: "PM",

  // Words that come from the database (English is the original text)
  groups: {} as Record<string, string>,
  categories: {} as Record<string, string>,
  languages: {} as Record<string, string>,
};

export type Dict = typeof en;

// ---------------------------------------------------------------------------
// Arabic
// ---------------------------------------------------------------------------
const ar: Dict = {
  brand: { first: "كوكب", second: "البحراوي", full: "كوكب البحراوي" },

  nav: {
    links: {
      home: "الرئيسية",
      about: "من نحن",
      books: "الكتب",
      footer: "تواصل معنا",
    },
    logoAlt: "شعار كوكب البحراوي",
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
    langButton: "EN",
    langLabel: "التبديل إلى الإنجليزية",
        login: "دخول",
    signup: "حساب جديد",
    logout: "تسجيل الخروج",
    hello: "أهلاً",
    cart: "السلة",
  },
    auth: {
    loginTitle: "أهلاً بعودتك",
    loginSub: "سجّل دخولك لتضيف الكتب إلى سلتك.",
    signupTitle: "أنشئ حسابك",
    signupSub: "انضم إلى كوكب البحراوي في دقيقة.",
    completeTitle: "خطوة أخيرة",
    completeSub: "أضف رقم هاتفك لنتواصل معك بخصوص طلباتك.",
    name: "الاسم بالكامل",
    namePh: "اسمك",
    email: "البريد الإلكتروني",
    emailPh: "you@example.com",
    phone: "رقم الهاتف",
    phonePh: "01xxxxxxxxx",
    password: "كلمة المرور",
    passwordPh: "٨ أحرف على الأقل",
    confirm: "تأكيد كلمة المرور",
    confirmPh: "أعد كتابة كلمة المرور",
    showHide: "إظهار أو إخفاء كلمة المرور",
    login: "تسجيل الدخول",
    loggingIn: "جارٍ تسجيل الدخول...",
    signup: "إنشاء الحساب",
    signingUp: "جارٍ إنشاء الحساب...",
    save: "حفظ والمتابعة",
    saving: "جارٍ الحفظ...",
    skip: "تخطي الآن",
    or: "أو",
    facebook: "المتابعة عبر فيسبوك",
    noAccount: "جديد هنا؟",
    haveAccount: "لديك حساب بالفعل؟",
    goSignup: "أنشئ حسابًا",
    goLogin: "سجّل دخولك",
    errors: {
      name: "أدخل اسمك (حرفان على الأقل).",
      email: "أدخل بريدًا إلكترونيًا صحيحًا.",
      phone: "أدخل رقم هاتف صحيحًا.",
      passwordShort: "يجب أن تكون كلمة المرور ٨ أحرف على الأقل.",
      passwordMatch: "كلمتا المرور غير متطابقتين.",
      required: "يرجى ملء كل الحقول.",
      invalid: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      email_taken: "هذا البريد مسجّل بالفعل. جرّب تسجيل الدخول.",
      email_exists:
        "يوجد حساب بهذا البريد بالفعل. سجّل دخولك بالبريد وكلمة المرور.",
      social_only:
        "هذا الحساب مرتبط بجوجل أو فيسبوك. سجّل دخولك بهما.",
      bad_phone: "أدخل رقم هاتف صحيحًا.",
      bad_password: "يجب أن تكون كلمة المرور ٨ أحرف على الأقل.",
      invalid_data: "تحقّق من البيانات وأعد المحاولة.",
      too_many: "محاولات كثيرة. يرجى الانتظار دقيقة.",
      disabled: "هذا الحساب موقوف.",
      not_configured: "طريقة تسجيل الدخول هذه غير متاحة بعد.",
      offline: "تعذّر الاتصال بالخادم. يرجى المحاولة مرة أخرى.",
      facebookCancelled: "تم إلغاء تسجيل الدخول عبر فيسبوك.",
      generic: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    } as Record<string, string>,
  },

  cart: {
    title: "سلتك",
    empty: "سلتك فارغة.",
    browse: "تصفّح الكتب",
    add: "أضف إلى السلة",
    adding: "جارٍ الإضافة...",
    added: "تمت الإضافة إلى سلتك.",
    viewCart: "عرض السلة",
    signInHint: "سنطلب منك تسجيل الدخول قبل إضافة الكتب.",
    outOfStock: "عذرًا، هذا الكتاب غير متوفر حاليًا.",
    addFailed: "تعذّرت إضافة الكتاب. يرجى المحاولة مرة أخرى.",
    remove: "حذف",
    qty: "الكمية",
    increase: "زيادة الكمية",
    decrease: "تقليل الكمية",
    total: "الإجمالي",
    items: (n: number) =>
      n === 1 ? "عنصر واحد" : n === 2 ? "عنصران" : n <= 10 ? `${n} عناصر` : `${n} عنصرًا`,
    checkoutSoon: "إتمام الطلب سيتوفر قريبًا.",
    loadFailed: "تعذّر تحميل السلة. يرجى المحاولة مرة أخرى.",
    updateFailed: "تعذّر تحديث السلة. يرجى المحاولة مرة أخرى.",
  },

  theme: {
    toggle: "تبديل الوضع الليلي",
    toLight: "التبديل إلى الوضع الفاتح",
    toDark: "التبديل إلى الوضع الداكن",
  },

  home: {
    heroAlt: "كتب على رف",
    badge: "أهلاً بك في كوكب الكتب",
    description:
      "اعثر على أفضل الكتب في مكان واحد. تصفّح مجموعتنا المختارة بعناية واكتشف قراءتك المميزة القادمة.",
    browse: "تصفّح الكتب",
    aboutUs: "من نحن",
    welcome: "أهلاً بك في",
    planetsTagline: "اعثر على كوكبك المفضل لتجد ما تحب لدينا",
    planets: ["كوكب الكتب", "كوكب الشنط والهدايا", "كوكب الألعاب", "كوكب الإكسسوارات"],
    whyA: "لماذا",
    whyB: "تختارنا",
    features: [
      {
        title: "مجموعة ضخمة",
        text: "آلاف العناوين في كل المجالات، من الكلاسيكيات الخالدة إلى أحدث الإصدارات.",
      },
      {
        title: "توصيل سريع",
        text: "نغلّف كتبك بعناية ونوصّلها إلى باب منزلك بسرعة وأمان.",
      },
      {
        title: "أفضل الأسعار",
        text: "عروض رائعة وخصومات دورية حتى لا تكون القراءة مكلفة أبدًا.",
      },
    ],
  },

  about: {
    imageAlt: "داخل كوكب البحراوي",
    badge: "من نحن",
    titleA: "نحب",
    titleB: "الكتب",
    titleC: "بقدر ما تحبها أنت",
    p1: "بدأ كوكب البحراوي بفكرة بسيطة: كل شخص يستحق وصولًا سهلًا إلى القصص العظيمة. نجمع في مكان واحد الكتب الأكثر مبيعًا والكلاسيكيات الخالدة والكنوز المخفية، لتجد قراءتك المفضلة القادمة دون عناء.",
    p2: "يُختار كل عنوان في مجموعتنا بعناية، وفريقنا دائمًا هنا لمساعدتك في اختيار الكتاب المناسب لك أو لشخص عزيز عليك.",
    points: [
      "كتب مختارة بعناية في كل المجالات",
      "توصيل سريع وآمن إلى باب منزلك",
      "أسعار عادلة وخصومات دورية",
      "دعم ودود من محبي الكتب الحقيقيين",
    ],
    button: "استكشف كتبنا",
  },

  books: {
    badge: "مجموعتنا",
    titleA: "كتب",
    titleB: "مميزة",
    subtitle:
      "عناوين مختارة بعناية لكل أنواع القرّاء. اختر تصنيفًا واضغط على أي كتاب لعرض المزيد من التفاصيل.",
    empty: "كتبنا قادمة قريبًا. يُرجى المحاولة بعد قليل.",
  },

  card: { by: "بقلم", view: "عرض التفاصيل" },

  shop: {
    titleA: "اكتشف كتابك",
    titleB: "القادم",
    searchPh: "ابحث بالعنوان أو المؤلف أو التصنيف...",
    searchLabel: "البحث في الكتب",
    clear: "مسح البحث",
    categories: "التصنيفات",
    all: "الكل",
    noResults: "لا توجد كتب تطابق بحثك.",
    typesLabel: "عمّ تبحث؟",
    types: {
      books: "كتب",
      gifts: "شنط وهدايا",
      toys: "ألعاب",
      accessories: "إكسسوارات",
    },
    findCategory: "ابحث عن تصنيف...",
    noCategory: "لا يوجد تصنيف بهذا الاسم.",
    showMore: "عرض التصنيفات",
    soonTitle: "قريبًا",
    soonText: "نجهّز هذا القسم حاليًا، تابعنا قريبًا!",
    groups: {
      fiction: "أدب وروايات",
      knowledge: "ثقافة ومعرفة",
      mind: "علم نفس وعمل",
      kids: "أطفال",
      languages: "لغات",
    },
  },

  detail: {
    back: "العودة إلى الكتب",
    pages: "عدد الصفحات",
    language: "اللغة",
    year: "سنة النشر",
    publisher: "الناشر",
  },

  footer: {
    about:
      "ركنك الودود للقراءة الممتعة. اكتشف الكتب الأكثر مبيعًا والكلاسيكيات والكنوز المخفية في مكان واحد.",
    contact: "تواصل معنا",
    address: "الشروق، القاهرة، مصر",
    hours: "مواعيد العمل",
    closed: "مغلق",
    rights: "جميع الحقوق محفوظة.",
  },

  feedback: {
    title: "شاركنا رأيك",
    name: "اسمك",
    message: "رسالتك",
    send: "إرسال",
    sending: "جارٍ الإرسال...",
    thanks: "شكرًا لك على ملاحظاتك!",
    generic: "حدث خطأ ما.",
    offline: "تعذّر الاتصال بالخادم. يُرجى المحاولة مرة أخرى.",
    tooMany: "رسائل كثيرة جدًا. يُرجى الانتظار دقيقة.",
    invalid: "تحقّق من البيانات المدخلة وأعد المحاولة.",
    starsLabel: (n: number) =>
      n === 1 ? "نجمة واحدة" : n === 2 ? "نجمتان" : `${n} نجوم`,
    ratingLabel: "التقييم",
  },

  notFound: {
    title: "٤٠٤ - الصفحة غير موجودة",
    back: "العودة إلى الرئيسية",
  },

  weekdays: [
    "السبت",
    "الأحد",
    "الاثنين",
    "الثلاثاء",
    "الأربعاء",
    "الخميس",
    "الجمعة",
  ],
  am: "ص",
  pm: "م",

  // Keys are the names stored in the database
  groups: {
    fiction: "روايات",
    "adventure-kids": "مغامرات وأطفال",
    "tech-business": "التقنية والأعمال",
    lifestyle: "أسلوب الحياة",
  },
  categories: {
    // Spanish, German, French and English stay in English on purpose
    Horror: "رعب",
    "Human Resources": "موارد بشرية",
    Religious: "دينية",
    Psychology: "علم نفس",
    Novels: "روايات",
    Drama: "دراما",
    Cartoon: "كرتون",
    Fantasy: "فانتازيا",
    "Historical Books": "كتب تاريخية",
    "Documentary Books": "كتب وثائقية",
  },
  languages: {
    English: "الإنجليزية",
    Arabic: "العربية",
    French: "الفرنسية",
    German: "الألمانية",
    Spanish: "الإسبانية",
  },
};

export function getDict(lang: Lang): Dict {
  return lang === "ar" ? ar : en;
}

// A name that is not in the dictionary (for example a new category) stays as it is
export function translateGroup(lang: Lang, slug: string, fallback: string) {
  return getDict(lang).groups[slug] ?? fallback;
}

export function translateCategory(lang: Lang, name: string) {
  return getDict(lang).categories[name] ?? name;
}

export function translateLanguage(lang: Lang, name: string) {
  return getDict(lang).languages[name] ?? name;
}