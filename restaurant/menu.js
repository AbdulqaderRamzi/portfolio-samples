// كل بيانات المطعم والمنيو في هذا الملف.
// غيّر أي اسم أو سعر أو أضف صنفًا جديدًا ثم احفظ الملف، والموقع يتحدث وحده.
// النص الإنجليزي داخل en بجانب كل نص عربي. إذا حذفته يظهر النص العربي مكانه.
window.RESTAURANT = {
  name: "سفرة السدو",
  tagline: "أكل البيت الكويتي، يُطبخ طازجًا من أول اليوم",
  // رقم الواتساب بالصيغة الدولية بدون + أو أصفار في البداية، مثل 965XXXXXXXX
  // يبقى فارغًا في النسخة التجريبية حتى لا تصل الطلبات لأي رقم حقيقي.
  whatsapp: "",
  // مفتاح المساعد الذكي من TensorPass. إذا بقي فارغًا يختفي زر "اسأل" ويعمل الموقع كما هو.
  assistantKey: "tpk_RJfmFBfOECqhLr4XgWN0bCXn",
  currency: "د.ك",
  openHour: 11,
  closeHour: 24,
  hoursText: "يوميًا من 11 صباحًا حتى 12 منتصف الليل",
  area: "السالمية، الكويت",
  deliveryFee: 0.5,
  minOrder: 3,
  deliveryTime: "30 إلى 45 دقيقة",
  en: {
    name: "Sufrat Al Sadu",
    tagline: "Kuwaiti home cooking, made fresh every morning",
    currency: "KD",
    hoursText: "Every day from 11 am to midnight",
    area: "Salmiya, Kuwait",
    deliveryTime: "30 to 45 minutes"
  },
  categories: [
    {
      id: "mains", name: "الأطباق الرئيسية", en: { name: "Main dishes" },
      items: [
        { id: "m1", name: "مجبوس دجاج", desc: "رز بسمتي بالبهارات مع نصف دجاجة مشوية ودقوس.", price: 2.75, tag: "الأكثر طلبًا",
          en: { name: "Chicken machboos", desc: "Spiced basmati rice with half a grilled chicken and daqoos, a tomato and garlic sauce.", tag: "Most ordered" } },
        { id: "m2", name: "مجبوس لحم", desc: "لحم غنم طري مطبوخ على نار هادئة مع رز معطر بالهيل.", price: 3.5,
          en: { name: "Lamb machboos", desc: "Fresh lamb cooked slowly, with rice scented with cardamom." } },
        { id: "m3", name: "مطبق زبيدي", desc: "زبيدي مقلي فوق رز مطبق بالبصل المحمر.", price: 3.25, tag: "موسمي",
          en: { name: "Mutabbaq zubaidi", desc: "Fried pomfret on layered rice with browned onions.", tag: "Seasonal" } },
        { id: "m4", name: "مرقوقة", desc: "خضار ولحم مع رقاق العجين في مرق غني.", price: 2.5,
          en: { name: "Margoogah", desc: "Vegetables and meat with thin sheets of dough in a rich broth." } }
      ]
    },
    {
      id: "grill", name: "المشاوي", en: { name: "Grills" },
      items: [
        { id: "g1", name: "مشاوي مشكلة", desc: "كباب وتكة وشيش طاووق مع خبز وسلطة.", price: 4.25, tag: "الأكثر طلبًا",
          en: { name: "Mixed grill", desc: "Kebab, tikka and shish tawook with bread and salad.", tag: "Most ordered" } },
        { id: "g2", name: "شيش طاووق", desc: "دجاج متبل بالثوم والليمون على الفحم.", price: 2.75,
          en: { name: "Shish tawook", desc: "Chicken marinated in garlic and lemon, grilled over charcoal." } },
        { id: "g3", name: "كباب لحم", desc: "كباب مشوي مع بصل وطماطم مشوية.", price: 2.5,
          en: { name: "Meat kebab", desc: "Grilled kebab with grilled onions and tomatoes." } }
      ]
    },
    {
      id: "sandwiches", name: "السندويشات", en: { name: "Sandwiches" },
      items: [
        { id: "s1", name: "شاورما دجاج", desc: "خبز صاج مع ثومية ومخلل وبطاطا.", price: 0.9, tag: "الأكثر طلبًا",
          en: { name: "Chicken shawarma", desc: "Saj bread with garlic sauce, pickles and fries.", tag: "Most ordered" } },
        { id: "s2", name: "فلافل", desc: "فلافل مقرمشة مع طحينة وخضار.", price: 0.5,
          en: { name: "Falafel", desc: "Crisp falafel with tahini and vegetables." } },
        { id: "s3", name: "برجر لحم", desc: "لحم بقري مشوي مع جبن شيدر وصوص البيت.", price: 1.75,
          en: { name: "Beef burger", desc: "Grilled beef with cheddar and the house sauce." } }
      ]
    },
    {
      id: "starters", name: "المقبلات", en: { name: "Starters" },
      items: [
        { id: "a1", name: "حمص", desc: "حمص بالطحينة وزيت الزيتون.", price: 0.75,
          en: { name: "Hummus", desc: "Hummus with tahini and olive oil." } },
        { id: "a2", name: "فتوش", desc: "خضار طازجة مع خبز محمص ودبس رمان.", price: 1.0,
          en: { name: "Fattoush", desc: "Fresh vegetables with toasted bread and pomegranate molasses." } },
        { id: "a3", name: "بطاطا مقلية", desc: "بطاطا ذهبية مقرمشة.", price: 0.6,
          en: { name: "French fries", desc: "Crisp golden potatoes." } }
      ]
    },
    {
      id: "desserts", name: "الحلويات", en: { name: "Desserts" },
      items: [
        { id: "d1", name: "لقيمات", desc: "لقيمات ذهبية بالدبس.", price: 1.0, tag: "الأكثر طلبًا",
          en: { name: "Luqaimat", desc: "Golden dumplings with date syrup.", tag: "Most ordered" } },
        { id: "d2", name: "كنافة", desc: "كنافة بالجبن مع القطر.", price: 1.5,
          en: { name: "Kunafa", desc: "Kunafa with cheese and sugar syrup." } },
        { id: "d3", name: "أم علي", desc: "حلى ساخن بالحليب والمكسرات.", price: 1.25,
          en: { name: "Umm Ali", desc: "A warm dessert with milk and nuts." } }
      ]
    },
    {
      id: "drinks", name: "المشروبات", en: { name: "Drinks" },
      items: [
        { id: "b1", name: "شاي كرك", desc: "شاي بالحليب والهيل والزعفران.", price: 0.3, tag: "الأكثر طلبًا",
          en: { name: "Karak tea", desc: "Tea with milk, cardamom and saffron.", tag: "Most ordered" } },
        { id: "b2", name: "ليمون بالنعناع", desc: "ليمون طازج مع نعناع وثلج.", price: 0.75,
          en: { name: "Lemon and mint", desc: "Fresh lemon with mint and ice." } },
        { id: "b3", name: "عصير برتقال", desc: "برتقال طبيعي يُعصر عند الطلب.", price: 0.8,
          en: { name: "Orange juice", desc: "Fresh oranges, squeezed when you order." } },
        { id: "b4", name: "ماء", desc: "قنينة 330 مل.", price: 0.15,
          en: { name: "Water", desc: "A 330 ml bottle." } }
      ]
    }
  ]
};
