/**
 * Centralized Easy Hindi vs Pure Hindi vs English strings dictionary
 * Round 4 Requirement 4:
 * Simple-Hindi (hi) uses everyday words (e.g. मिला-जुला, प्रतीक, किस्मत, तय करना).
 * Pure-Hindi (hi-pure) preserves high classical Sanskritized register (e.g. संश्लेषित, द्योतक, प्रारब्ध, निर्धारण).
 * English (en) provides concise professional consultation translations.
 */

export interface EasyPureStringEntry {
  id: string;
  en: string;
  hiEasy: string;
  hiPure: string;
}

export const EASY_PURE_STRINGS: Record<string, EasyPureStringEntry> = {
  driver_desc: {
    id: 'driver_desc',
    en: 'Shows personality traits, natural talents, and immediate decision-making style.',
    hiEasy: 'यह आपके व्यक्तित्व, स्वाभाविक प्रतिभा और तुरंत निर्णय लेने की क्षमता को दर्शाता है।',
    hiPure: 'यह आपकी मूल प्रकृति, सहज प्रतिभा एवं तात्कालिक निर्णय क्षमता का द्योतक है।'
  },
  conductor_desc: {
    id: 'conductor_desc',
    en: 'Directs your life purpose, career path, and overall destiny direction.',
    hiEasy: 'यह आपके जीवन के मुख्य लक्ष्य, करियर के रास्ते और पूरी किस्मत की दिशा तय करता है।',
    hiPure: 'यह आपके जीवन के परम उद्देश्य, आजीविका के मार्ग एवं समग्र प्रारब्ध का निर्धारण करता है।'
  },
  kua_desc: {
    id: 'kua_desc',
    en: 'Determines auspicious directions and spatial energy alignment according to Kua principles.',
    hiEasy: 'कुआ अंक आपके घर, ऑफिस और बैठने की शुभ दिशाएं तय करता है।',
    hiPure: 'कुआ अंक वास्तु अनुरूप शुभ दिशाओं एवं अनुकूल ऊर्जा क्षेत्र का निर्धारण करता है।'
  },
  grid_synthesis: {
    id: 'grid_synthesis',
    en: 'Synthesized 3-tier grid combining DOB, Driver, and Conductor.',
    hiEasy: 'जन्मतिथि, मूलांक और भाग्यांक को मिलाकर बना संयुक्त ग्रिड।',
    hiPure: 'जन्मतिथि, मूलांक एवं भाग्यांक पर आधारित संश्लेषित त्रि-स्तरीय ग्रिड।'
  },
  mental_plane_synthesis: {
    id: 'mental_plane_synthesis',
    en: 'Synthesized representation of intellectual, planning, and memory planes.',
    hiEasy: 'विचार शक्ति, योजना बनाने और याददाश्त का मिला-जुला स्तर।',
    hiPure: 'चिंतन शक्ति, नियोजन एवं स्मृति तलों का संश्लेषित स्वरूप।'
  },
  will_plane_synthesis: {
    id: 'will_plane_synthesis',
    en: 'Synthesized profile of willpower, patience, and task execution.',
    hiEasy: 'संकल्प शक्ति, धैर्य और काम पूरा करने की लगन का समग्र रूप।',
    hiPure: 'संकल्प शक्ति, धैर्य एवं कार्य निष्पादन का संश्लेषित प्रारूप।'
  },
  action_plane_synthesis: {
    id: 'action_plane_synthesis',
    en: 'Synthesized understanding of practical action and grounded implementation.',
    hiEasy: 'व्यावहारिक सोच और जमीनी स्तर पर फैसले लेने की समझ।',
    hiPure: 'व्यावहारिक कर्मठता एवं यथार्थवादी क्रियान्वयन का संश्लेषित दर्शन।'
  },
  destiny_path: {
    id: 'destiny_path',
    en: 'Destiny pathway forged by intentional actions and life efforts.',
    hiEasy: 'आपके कर्म और मेहनत से बनने वाली किस्मत का रास्ता।',
    hiPure: 'संचित कर्मों एवं पुरुषार्थ से प्रशस्त होने वाला प्रारब्ध मार्ग।'
  },
  career_alignment: {
    id: 'career_alignment',
    en: 'Career alignment based on core aptitudes and planetary harmonies.',
    hiEasy: 'अपनी मूल योग्यता और ग्रहों के अनुसार सही काम का चुनाव।',
    hiPure: 'ग्रहीय सामंजस्य एवं सहज प्रवृत्तियों के आधार पर कर्म क्षेत्र निर्धारण।'
  },
  remedy_prescription: {
    id: 'remedy_prescription',
    en: 'Remedial guidance designed to balance missing and weak vibrations.',
    hiEasy: 'कमजोर अंकों को सहारा देने के लिए आसान दैनिक उपाय।',
    hiPure: 'निर्बल अंकों के संतुलन हेतु निर्धारित शास्त्रीय उपचार।'
  },
  compatibility_verdict: {
    id: 'compatibility_verdict',
    en: 'Assessment of mutual understanding and relationship harmony.',
    hiEasy: 'दोनों व्यक्तियों के बीच आपसी समझ और सहयोग का स्तर।',
    hiPure: 'उभय पक्षों के मध्य ऊर्जा सामंजस्य एवं प्रारब्धिक अनुकूलता का निर्धारण।'
  },
  consultant_verdict: {
    id: 'consultant_verdict',
    en: 'Executive consultant synthesis and strategic directive.',
    hiEasy: 'मुख्य परामर्शदाता की अंतिम सलाह और मार्गदर्शन।',
    hiPure: 'प्रधान परामर्शक का संश्लेषित अंतिम परामर्श एवं मार्गदर्शक उद्घोष।'
  },
  life_cycle_phases: {
    id: 'life_cycle_phases',
    en: 'Lifecycle transitions and cyclic planetary influences.',
    hiEasy: 'जीवन के विभिन्न पड़ावों में आने वाले बदलाव और अवसर।',
    hiPure: 'जीवन के विभिन्न कालखंडों में प्रारब्ध परिवर्तन एवं ग्रहीय दशा चक्र।'
  },
  directional_vastu: {
    id: 'directional_vastu',
    en: 'Spatial energy optimization for residence and workplace.',
    hiEasy: 'घर और काम की जगह पर सकारात्मक ऊर्जा बढ़ाने के नियम।',
    hiPure: 'आवासीय एवं व्यावसायिक परिसर में वास्तु ऊर्जा संतुलन का निर्धारण।'
  },
  mobile_resonance: {
    id: 'mobile_resonance',
    en: 'Vibrational resonance and communicative influence of mobile numbers.',
    hiEasy: 'मोबाइल नंबर से मिलने वाली ऊर्जा और बातचीत का असर।',
    hiPure: 'चल दूरभाष तरंगों एवं अंकीय संयोजनों का संश्लेषित प्रभाव।'
  },
  name_spelling_power: {
    id: 'name_spelling_power',
    en: 'Enhancing life vibration through Chaldean name spelling harmony.',
    hiEasy: 'नाम की स्पेलिंग से भाग्य को सकारात्मक दिशा देना।',
    hiPure: 'नाम अक्षरों के चाल्डियन मान से प्रारब्ध संवर्धन एवं संतुलन।'
  },
  core_archetype: {
    id: 'core_archetype',
    en: 'Core personality archetype and inherent operational mode.',
    hiEasy: 'आपकी स्वाभाविक पहचान और काम करने का मुख्य अंदाज।',
    hiPure: 'व्यक्ति का मूल स्वभाव, सहज स्वरूप एवं विशिष्ट व्यक्तित्व प्रारूप।'
  },
  karmic_pattern: {
    id: 'karmic_pattern',
    en: 'Awareness of karmic patterns and lessons for conscious evolution.',
    hiEasy: 'पिछली गलतियों से सीखकर आगे बढ़ने का सबक।',
    hiPure: 'पूर्व संचित कर्म ऋणों का बोध एवं सुधार का प्रारब्ध मार्ग।'
  },
  financial_strategy: {
    id: 'financial_strategy',
    en: 'Financial preservation and disciplined capital management strategy.',
    hiEasy: 'पैसे की बचत और सुरक्षित निवेश के आसान तरीके।',
    hiPure: 'धन संचय, अर्थ प्रबंधन एवं निवेश नीति का निर्धारण।'
  },
  wellness_guidance: {
    id: 'wellness_guidance',
    en: 'Daily lifestyle regimen for physical vitality and mental balance.',
    hiEasy: 'शरीर और मन को स्वस्थ व ऊर्जावान रखने की दिनचर्या।',
    hiPure: 'त्रिदोष संतुलन एवं शारीरिक-मानसिक शुद्धि की दैनिक जीवनशैली।'
  },
  vehicle_numerology_title: {
    id: 'vehicle_numerology_title',
    en: 'Vehicle numerology and transit safety alignment.',
    hiEasy: 'वाहन नंबर का चुनाव और यात्रा सुरक्षा के नियम।',
    hiPure: 'गति वास्तु एवं वाहन अंक संयोजन का सूक्ष्म निर्धारण।'
  },
  marriage_synastry_title: {
    id: 'marriage_synastry_title',
    en: 'Marital harmony, synastry layers, and mutual relationship compatibility.',
    hiEasy: 'जीवनसाथी के साथ तालमेल और दांपत्य सुख का विश्लेषण।',
    hiPure: 'वैवाहिक सामंजस्य, गुण मिलान एवं प्रारब्धिक सिनैस्ट्री।'
  },
  child_naming_title: {
    id: 'child_naming_title',
    en: 'Auspicious starting alphabets and harmonious name selection for children.',
    hiEasy: 'बच्चे के लिए शुभ पहले अक्षर और सुंदर नाम का चुनाव।',
    hiPure: 'नवजात हेतु कल्याणकारी अक्षरों एवं शुभ नामाक्षरों का निर्धारण।'
  },
  lucky_dates_title: {
    id: 'lucky_dates_title',
    en: 'Favorable dates and timing windows for ventures and milestones.',
    hiEasy: 'नए कामों और जरूरी बैठकों के लिए सबसे अच्छे दिन।',
    hiPure: 'मांगलिक कार्यों, नवीन उपक्रमों एवं यात्रा हेतु शुभ तिथियों का निर्धारण।'
  },
  signature_audit_title: {
    id: 'signature_audit_title',
    en: 'Signature angle, stroke rhythm, and executive presence analysis.',
    hiEasy: 'हस्ताक्षर की बनावट सुधारकर आत्मविश्वास बढ़ाना।',
    hiPure: 'हस्ताक्षर गति, कोण एवं अक्षरीय संरेखण का वैज्ञानिक निर्धारण।'
  },
  spiritual_foundation: {
    id: 'spiritual_foundation',
    en: 'Spiritual grounding, inner clarity, and devotional connection.',
    hiEasy: 'मन की शांति और ईश्वर में विश्वास बनाए रखने का तरीका।',
    hiPure: 'आत्मिक चेतना, ईश्वरीय अनुग्रह एवं अंतःकरण शुद्धि का मार्ग।'
  },
  planetary_transit_title: {
    id: 'planetary_transit_title',
    en: 'Real-time planetary transits and monthly cyclic shifts.',
    hiEasy: 'ग्रहों की चाल और इस महीने के खास बदलाव।',
    hiPure: 'वर्तमान ग्रहीय गोचर एवं मासिक दशा प्रभावों का सूक्ष्म निर्धारण।'
  },
  missing_numbers_remedy: {
    id: 'missing_numbers_remedy',
    en: 'Simple, cost-effective remedies for missing grid numbers.',
    hiEasy: 'खाली खानों की कमी पूरी करने के सरल और सस्ते उपाय।',
    hiPure: 'अनुपस्थित अंक ऊर्जा की पूर्ति हेतु निर्धारित शास्त्रीय समाधान।'
  },
  executive_briefing: {
    id: 'executive_briefing',
    en: 'Synthesized executive summary of the complete consultation dossier.',
    hiEasy: 'आपकी पूरी रिपोर्ट का मुख्य निचोड़ एक नजर में।',
    hiPure: 'सम्पूर्ण परामर्श प्रतिवेदन का संश्लेषित कार्यकारी सारांश।'
  },
  master_consultation_dossier: {
    id: 'master_consultation_dossier',
    en: 'Complete 32-chapter master consultation life dossier.',
    hiEasy: 'सम्पूर्ण 32-अध्याय अंकशास्त्र एवं जीवन परामर्श रिपोर्ट।',
    hiPure: '32-अध्याय महा-परामर्श संश्लेषित प्रारब्ध प्रतिवेदन।'
  }
};

export function getEasyPureText(id: string, language: 'hi' | 'hi-pure' | 'en' | string): string {
  const item = EASY_PURE_STRINGS[id];
  if (!item) return '';
  if (language === 'hi-pure') return item.hiPure;
  if (language === 'en') return item.en;
  return item.hiEasy;
}
