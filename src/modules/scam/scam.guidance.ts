import type { ScamChannel, ScamCategory } from "./scam.rules.js";

export type GuidanceLanguage = "bn" | "en" | "hi";
export type GuidanceTopic = "sms" | "whatsapp" | "call" | "upi" | "phishing" | "url";

export const cyberHelpline = {
  name: "National Cyber Crime Helpline",
  number: "1930",
  website: "https://cybercrime.gov.in"
} as const;

type RiskLevel = "LOW_CONCERN" | "NEEDS_VERIFICATION" | "HIGH_RISK";

const riskCopy: Record<GuidanceLanguage, Record<RiskLevel, string>> = {
  en: {
    LOW_CONCERN: "No strong scam pattern was found in what you shared.",
    NEEDS_VERIFICATION: "Some parts of this need a check before you trust them.",
    HIGH_RISK: "This looks risky. Do not pay, share a code, or install an app because of it."
  },
  bn: {
    LOW_CONCERN: "আপনি যা দিয়েছেন, তাতে জোরালো স্ক্যামের ছাপ পাওয়া যায়নি।",
    NEEDS_VERIFICATION: "এর কিছু অংশ বিশ্বাস করার আগে যাচাই করা দরকার।",
    HIGH_RISK: "এটি ঝুঁকিপূর্ণ দেখাচ্ছে। এর জন্য টাকা দেবেন না, কোনো কোড দেবেন না, এবং অ্যাপ ইনস্টল করবেন না।"
  },
  hi: {
    LOW_CONCERN: "आपने जो भेजा, उसमें स्कैम का कोई मजबूत संकेत नहीं मिला।",
    NEEDS_VERIFICATION: "इस पर भरोसा करने से पहले कुछ बातें जाँचनी होंगी।",
    HIGH_RISK: "यह जोखिम भरा लग रहा है। इसके कारण पैसे न दें, कोई कोड न बताएं, और ऐप इंस्टॉल न करें।"
  }
};

const categoryCopy: Record<GuidanceLanguage, Record<ScamCategory, string>> = {
  en: {
    PHISHING: "It asks for a secret code, a prize, or a link that you did not request.",
    IMPERSONATION: "It pretends to be a bank, government office, police, telecom company, or courier.",
    UPI_PAYMENT: "A real refund or prize never needs your UPI PIN, and it never asks you to pay a fee first.",
    FRAUD_CALL: "Caller ID can be faked. Hang up and use the number printed on your card, bill, or official app.",
    SUSPICIOUS_URL: "The link looks unusual. Type the official website yourself or open the official app.",
    REMOTE_ACCESS: "Do not install AnyDesk, TeamViewer, or an APK because a caller or message told you to."
  },
  bn: {
    PHISHING: "এটি গোপন কোড, পুরস্কার, বা এমন লিংক চাইছে যা আপনি চাননি।",
    IMPERSONATION: "এটি ব্যাংক, সরকারি অফিস, পুলিশ, টেলিকম কোম্পানি বা কুরিয়ারের ভান করছে।",
    UPI_PAYMENT: "আসল রিফান্ড বা পুরস্কারে ইউপিআই পিন লাগে না, এবং আগে কোনো ফি দিতে হয় না।",
    FRAUD_CALL: "কলার আইডি নকল হতে পারে। ফোন কেটে দিন এবং কার্ড, বিল বা অফিসিয়াল অ্যাপে ছাপা নম্বরে ফোন করুন।",
    SUSPICIOUS_URL: "লিংকটি অস্বাভাবিক। অফিসিয়াল ওয়েবসাইট নিজে টাইপ করুন বা অফিসিয়াল অ্যাপ খুলুন।",
    REMOTE_ACCESS: "কেউ বললেও AnyDesk, TeamViewer বা APK ইনস্টল করবেন না।"
  },
  hi: {
    PHISHING: "यह गुप्त कोड, इनाम, या ऐसा लिंक मांग रहा है जो आपने नहीं मांगा।",
    IMPERSONATION: "यह बैंक, सरकारी दफ्तर, पुलिस, टेलीकॉम कंपनी या कूरियर बनकर बात कर रहा है।",
    UPI_PAYMENT: "असली रिफंड या इनाम के लिए UPI PIN नहीं लगता, और पहले कोई फीस नहीं देनी होती।",
    FRAUD_CALL: "कॉलर आईडी नकली हो सकती है। फोन काटें और कार्ड, बिल या आधिकारिक ऐप पर छपे नंबर पर कॉल करें।",
    SUSPICIOUS_URL: "लिंक असामान्य लग रहा है। आधिकारिक वेबसाइट खुद टाइप करें या आधिकारिक ऐप खोलें।",
    REMOTE_ACCESS: "कॉल या मैसेज कहे तब भी AnyDesk, TeamViewer या APK इंस्टॉल न करें।"
  }
};

const helplineCopy: Record<GuidanceLanguage, string> = {
  en: "If you already shared a code or sent money, call 1930 or report it at https://cybercrime.gov.in.",
  bn: "কোড দিয়ে থাকলে বা টাকা পাঠিয়ে থাকলে ১৯৩০-এ ফোন করুন, অথবা https://cybercrime.gov.in-এ অভিযোগ করুন।",
  hi: "अगर कोड बता चुके हैं या पैसे भेज चुके हैं, तो 1930 पर कॉल करें या https://cybercrime.gov.in पर शिकायत करें।"
};

const rulesOnlyCopy: Record<GuidanceLanguage, string> = {
  en: "This result uses safety patterns only, because the AI check was not available.",
  bn: "এআই যাচাই এখন পাওয়া যায়নি, তাই এই ফল শুধু নিরাপত্তার নিয়ম থেকে তৈরি।",
  hi: "एआई जाँच अभी उपलब्ध नहीं थी, इसलिए यह नतीजा केवल सुरक्षा नियमों से बना है।"
};

const baseActions: Record<GuidanceLanguage, string[]> = {
  en: [
    "Do not share an OTP, UPI PIN, password, or card number.",
    "Check unexpected requests only in the official app, or by calling the number printed on your card or bill."
  ],
  bn: [
    "ওটিপি, ইউপিআই পিন, পাসওয়ার্ড বা কার্ড নম্বর কাউকে দেবেন না।",
    "অপ্রত্যাশিত অনুরোধ শুধু অফিসিয়াল অ্যাপে, বা কার্ড ও বিলে ছাপা নম্বরে ফোন করে যাচাই করুন।"
  ],
  hi: [
    "OTP, UPI PIN, पासवर्ड या कार्ड नंबर किसी को न दें।",
    "अनपेक्षित अनुरोध को सिर्फ आधिकारिक ऐप में, या कार्ड और बिल पर छपे नंबर पर कॉल करके जाँचें।"
  ]
};

const extraActions: Record<GuidanceLanguage, Partial<Record<ScamChannel | ScamCategory, string>>> = {
  en: {
    CALL: "Hang up. Banks, police, and TRAI do not ask for an OTP or UPI PIN on a phone call.",
    UPI: "Reject a collect request you do not recognise. Entering a UPI PIN sends money; it does not receive money.",
    URL: "A lock icon only means the connection is encrypted. It does not prove the website is genuine.",
    WHATSAPP: "Do not forward the message, and do not move the chat to Telegram or SMS because the sender asks.",
    SMS: "Do not reply to the SMS or call the number inside it.",
    REMOTE_ACCESS: "Do not install a screen-sharing app or an APK sent by someone else.",
    FRAUD_CALL: "If the caller threatened arrest or a blocked SIM, end the call and contact the organisation yourself."
  },
  bn: {
    CALL: "ফোন কেটে দিন। ব্যাংক, পুলিশ বা ট্রাই ফোনে ওটিপি বা ইউপিআই পিন চায় না।",
    UPI: "চেনা নয় এমন কলেক্ট রিকোয়েস্ট বাতিল করুন। ইউপিআই পিন দিলে টাকা যায়, টাকা আসে না।",
    URL: "তালার চিহ্ন মানে শুধু সংযোগ এনক্রিপ্টেড। এতে সাইটটি আসল প্রমাণ হয় না।",
    WHATSAPP: "বার্তা ফরওয়ার্ড করবেন না, এবং কেউ বললেও আলাপ টেলিগ্রাম বা এসএমএসে নিয়ে যাবেন না।",
    SMS: "এসএমএসের উত্তর দেবেন না এবং ভেতরের নম্বরে ফোন করবেন না।",
    REMOTE_ACCESS: "অন্য কেউ পাঠালে স্ক্রিন-শেয়ারিং অ্যাপ বা APK ইনস্টল করবেন না।",
    FRAUD_CALL: "গ্রেফতার বা সিম বন্ধের হুমকি এলে কল কেটে নিজেই প্রতিষ্ঠানে যোগাযোগ করুন।"
  },
  hi: {
    CALL: "फोन काट दें। बैंक, पुलिस या TRAI फोन पर OTP या UPI PIN नहीं मांगते।",
    UPI: "अनजाना कलेक्ट अनुरोध अस्वीकार करें। UPI PIN डालने से पैसे जाते हैं, आते नहीं।",
    URL: "ताले का निशान केवल एन्क्रिप्टेड कनेक्शन दिखाता है। इससे साइट असली साबित नहीं होती।",
    WHATSAPP: "संदेश फॉरवर्ड न करें, और भेजने वाला कहे तब भी बातचीत Telegram या SMS पर न ले जाएँ।",
    SMS: "SMS का जवाब न दें और उसके अंदर दिए नंबर पर कॉल न करें।",
    REMOTE_ACCESS: "किसी और के कहने पर स्क्रीन-शेयरिंग ऐप या APK इंस्टॉल न करें।",
    FRAUD_CALL: "गिरफ्तारी या सिम बंद होने की धमकी मिले तो कॉल काटकर खुद संस्था से संपर्क करें।"
  }
};

const topicGuides: Record<GuidanceTopic, Record<GuidanceLanguage, {
  title: string;
  summary: string;
  warningSigns: Array<{ label: string; explanation: string }>;
  recommendedActions: string[];
}>> = {
  sms: {
    en: {
      title: "SMS scam warnings",
      summary: "Banks and government offices do not ask you to tap an SMS link and type an OTP.",
      warningSigns: [
        { label: "Unexpected link", explanation: "The SMS contains a short link or a site you do not normally use." },
        { label: "Account threat", explanation: "It says your SIM, KYC, or bank account will be blocked today." },
        { label: "Prize or refund", explanation: "It says you won money or a parcel is held until you pay a fee." }
      ],
      recommendedActions: [
        "Do not tap the link or reply to the SMS.",
        "Open the official app and check there.",
        "Call 1930 if you already shared a code or paid."
      ]
    },
    bn: {
      title: "এসএমএস স্ক্যাম সতর্কতা",
      summary: "ব্যাংক বা সরকারি অফিস এসএমএসের লিংকে ওটিপি দিতে বলে না।",
      warningSigns: [
        { label: "অপ্রত্যাশিত লিংক", explanation: "এসএমএসে ছোট লিংক বা অচেনা সাইট আছে।" },
        { label: "অ্যাকাউন্ট হুমকি", explanation: "বলছে সিম, কেওয়াইসি বা ব্যাংক অ্যাকাউন্ট আজই বন্ধ হবে।" },
        { label: "পুরস্কার বা রিফান্ড", explanation: "বলছে আপনি টাকা জিতেছেন, বা ফি না দিলে পার্সেল আটকে থাকবে।" }
      ],
      recommendedActions: [
        "লিংকে চাপ দেবেন না এবং এসএমএসের উত্তর দেবেন না।",
        "অফিসিয়াল অ্যাপ খুলে সেখানে দেখুন।",
        "কোড দিয়ে থাকলে বা টাকা দিয়ে থাকলে ১৯৩০-এ ফোন করুন।"
      ]
    },
    hi: {
      title: "SMS स्कैम चेतावनी",
      summary: "बैंक और सरकारी दफ्तर SMS के लिंक पर OTP नहीं मांगते।",
      warningSigns: [
        { label: "अनपेक्षित लिंक", explanation: "SMS में छोटा लिंक या अनजानी साइट है।" },
        { label: "खाते की धमकी", explanation: "कहा गया है कि सिम, KYC या बैंक खाता आज बंद हो जाएगा।" },
        { label: "इनाम या रिफंड", explanation: "कहा गया है कि आपने पैसे जीते हैं, या फीस दिए बिना पार्सल रुका रहेगा।" }
      ],
      recommendedActions: [
        "लिंक न खोलें और SMS का जवाब न दें।",
        "आधिकारिक ऐप खोलकर वहीं जाँचें।",
        "कोड बता चुके हों या पैसे दे चुके हों तो 1930 पर कॉल करें।"
      ]
    }
  },
  whatsapp: {
    en: {
      title: "WhatsApp message warnings",
      summary: "A forwarded WhatsApp message is not proof. Treat unknown payment links and job offers as untrusted.",
      warningSigns: [
        { label: "Forwarded pressure", explanation: "The message says it was forwarded many times or must be shared quickly." },
        { label: "Unknown sender", explanation: "Someone you do not know asks you to move the chat or install an app." },
        { label: "Payment link", explanation: "The message includes a UPI link, QR instruction, or a request to pay a fee." }
      ],
      recommendedActions: [
        "Do not forward the message.",
        "Do not pay or open the link from the chat.",
        "Ask a CSC operator or family member if you are unsure, and call 1930 if money already moved."
      ]
    },
    bn: {
      title: "হোয়াটসঅ্যাপ বার্তার সতর্কতা",
      summary: "ফরওয়ার্ড করা বার্তা প্রমাণ নয়। অচেনা পেমেন্ট লিংক ও চাকরির অফার বিশ্বাস করবেন না।",
      warningSigns: [
        { label: "ফরওয়ার্ডের চাপ", explanation: "বার্তায় বলা হয়েছে এটি অনেকবার ফরওয়ার্ড হয়েছে বা দ্রুত ছড়াতে হবে।" },
        { label: "অচেনা প্রেরক", explanation: "অচেনা কেউ আলাপ অন্য জায়গায় নিতে বা অ্যাপ ইনস্টল করতে বলছে।" },
        { label: "পেমেন্ট লিংক", explanation: "বার্তায় ইউপিআই লিংক, কিউআর নির্দেশ, বা ফি দেওয়ার কথা আছে।" }
      ],
      recommendedActions: [
        "বার্তা ফরওয়ার্ড করবেন না।",
        "চ্যাটের লিংক থেকে টাকা দেবেন না।",
        "নিশ্চিত না হলে সিএসসি অপারেটর বা পরিবারকে জিজ্ঞাসা করুন। টাকা চলে গেলে ১৯৩০-এ ফোন করুন।"
      ]
    },
    hi: {
      title: "WhatsApp संदेश चेतावनी",
      summary: "फॉरवर्ड किया संदेश सबूत नहीं है। अनजाने भुगतान लिंक और नौकरी के ऑफर पर भरोसा न करें।",
      warningSigns: [
        { label: "फॉरवर्ड का दबाव", explanation: "संदेश कहता है कि यह कई बार फॉरवर्ड हुआ है या तुरंत बाँटना है।" },
        { label: "अनजाना भेजने वाला", explanation: "अनजाना व्यक्ति बातचीत कहीं और ले जाने या ऐप इंस्टॉल करने को कह रहा है।" },
        { label: "भुगतान लिंक", explanation: "संदेश में UPI लिंक, QR निर्देश, या फीस देने की बात है।" }
      ],
      recommendedActions: [
        "संदेश फॉरवर्ड न करें।",
        "चैट के लिंक से भुगतान न करें।",
        "पक्का न हो तो CSC ऑपरेटर या परिवार से पूछें। पैसे जा चुके हों तो 1930 पर कॉल करें।"
      ]
    }
  },
  call: {
    en: {
      title: "Fraud call warnings",
      summary: "A caller who already says your name can still be a scammer. Caller ID can show a bank, police, or TRAI number even when the call is fake.",
      warningSigns: [
        { label: "Secret codes", explanation: "The caller asks for an OTP, UPI PIN, CVV, or card number." },
        { label: "Threats", explanation: "They threaten arrest, a blocked SIM, or a closed bank account unless you act now." },
        { label: "Screen sharing", explanation: "They tell you to install AnyDesk, TeamViewer, or an APK and share your screen." },
        { label: "Fee to receive money", explanation: "They say a refund, prize, or parcel will be released only after you pay." }
      ],
      recommendedActions: [
        "Hang up. Do not argue and do not read out any code.",
        "Call back using the number on your bank card, bill, or official app.",
        "Do not install a remote-access app because of the call.",
        "If money moved, call 1930 and report it at https://cybercrime.gov.in."
      ]
    },
    bn: {
      title: "প্রতারণার কল সতর্কতা",
      summary: "কলার আপনার নাম বললেও সে প্রতারক হতে পারে। নকল কলেও কলার আইডিতে ব্যাংক, পুলিশ বা ট্রাইয়ের নম্বর দেখাতে পারে।",
      warningSigns: [
        { label: "গোপন কোড", explanation: "কলার ওটিপি, ইউপিআই পিন, সিভিভি বা কার্ড নম্বর চাইছে।" },
        { label: "হুমকি", explanation: "এখনই না করলে গ্রেফতার, সিম বন্ধ, বা ব্যাংক অ্যাকাউন্ট বন্ধের হুমকি দিচ্ছে।" },
        { label: "স্ক্রিন শেয়ার", explanation: "AnyDesk, TeamViewer বা APK ইনস্টল করে স্ক্রিন শেয়ার করতে বলছে।" },
        { label: "টাকা পেতে ফি", explanation: "বলছে ফি দিলে তবেই রিফান্ড, পুরস্কার বা পার্সেল ছাড়া হবে।" }
      ],
      recommendedActions: [
        "ফোন কেটে দিন। তর্ক করবেন না এবং কোনো কোড পড়বেন না।",
        "ব্যাংক কার্ড, বিল বা অফিসিয়াল অ্যাপের নম্বরে নিজে ফোন করুন।",
        "কলের জন্য রিমোট-অ্যাক্সেস অ্যাপ ইনস্টল করবেন না।",
        "টাকা চলে গেলে ১৯৩০-এ ফোন করুন এবং https://cybercrime.gov.in-এ অভিযোগ করুন।"
      ]
    },
    hi: {
      title: "धोखाधड़ी कॉल चेतावनी",
      summary: "कॉल करने वाला आपका नाम जानता हो तब भी वह ठग हो सकता है। नकली कॉल पर भी कॉलर आईडी बैंक, पुलिस या TRAI का नंबर दिखा सकती है।",
      warningSigns: [
        { label: "गुप्त कोड", explanation: "कॉल करने वाला OTP, UPI PIN, CVV या कार्ड नंबर माँग रहा है।" },
        { label: "धमकी", explanation: "अभी न करने पर गिरफ्तारी, सिम बंद, या बैंक खाता बंद करने की धमकी है।" },
        { label: "स्क्रीन शेयर", explanation: "AnyDesk, TeamViewer या APK इंस्टॉल करके स्क्रीन शेयर करने को कह रहा है।" },
        { label: "पैसे पाने के लिए फीस", explanation: "कह रहा है कि फीस देने के बाद ही रिफंड, इनाम या पार्सल मिलेगा।" }
      ],
      recommendedActions: [
        "फोन काट दें। बहस न करें और कोई कोड न पढ़ें।",
        "बैंक कार्ड, बिल या आधिकारिक ऐप वाले नंबर पर खुद कॉल करें।",
        "कॉल की वजह से रिमोट-ऐक्सेस ऐप इंस्टॉल न करें।",
        "पैसे जा चुके हों तो 1930 पर कॉल करें और https://cybercrime.gov.in पर शिकायत करें।"
      ]
    }
  },
  upi: {
    en: {
      title: "UPI and payment scam warnings",
      summary: "Your UPI PIN is only for sending money. No bank, employer, or support agent needs it to send money to you.",
      warningSigns: [
        { label: "Collect request", explanation: "An unknown request asks you to approve a payment or enter your PIN to receive money." },
        { label: "Fee first", explanation: "A refund, job, or prize requires a processing fee before you get paid." },
        { label: "QR from a stranger", explanation: "Someone sends a QR code and insists you scan it during a call." },
        { label: "Remote help", explanation: "They want to watch your payment screen or operate your phone." }
      ],
      recommendedActions: [
        "Do not enter your UPI PIN to receive money.",
        "Reject collect requests you did not expect.",
        "Pay only inside the official UPI app to a person you know.",
        "If money left your account, call 1930 immediately."
      ]
    },
    bn: {
      title: "ইউপিআই ও পেমেন্ট স্ক্যাম সতর্কতা",
      summary: "ইউপিআই পিন শুধু টাকা পাঠানোর জন্য। আপনাকে টাকা পাঠাতে ব্যাংক, চাকরিদাতা বা সাপোর্ট এজেন্টের পিন লাগে না।",
      warningSigns: [
        { label: "কলেক্ট রিকোয়েস্ট", explanation: "অচেনা অনুরোধে পেমেন্ট অনুমোদন বা টাকা পেতে পিন দিতে বলা হচ্ছে।" },
        { label: "আগে ফি", explanation: "রিফান্ড, চাকরি বা পুরস্কারের আগে প্রসেসিং ফি চাওয়া হচ্ছে।" },
        { label: "অচেনা কিউআর", explanation: "কেউ কিউআর পাঠিয়ে কলের সময় স্ক্যান করতে বলছে।" },
        { label: "দূর থেকে সাহায্য", explanation: "তারা পেমেন্ট স্ক্রিন দেখতে বা ফোন চালাতে চায়।" }
      ],
      recommendedActions: [
        "টাকা পেতে ইউপিআই পিন দেবেন না।",
        "অপ্রত্যাশিত কলেক্ট রিকোয়েস্ট বাতিল করুন।",
        "শুধু অফিসিয়াল ইউপিআই অ্যাপে চেনা মানুষকে টাকা দিন।",
        "অ্যাকাউন্ট থেকে টাকা চলে গেলে সাথে সাথে ১৯৩০-এ ফোন করুন।"
      ]
    },
    hi: {
      title: "UPI और भुगतान स्कैम चेतावनी",
      summary: "UPI PIN केवल पैसे भेजने के लिए है। आपको पैसे भेजने के लिए बैंक, नियोक्ता या सपोर्ट एजेंट को PIN नहीं चाहिए।",
      warningSigns: [
        { label: "कलेक्ट अनुरोध", explanation: "अनजाना अनुरोध भुगतान स्वीकार करने या पैसे पाने के लिए PIN माँग रहा है।" },
        { label: "पहले फीस", explanation: "रिफंड, नौकरी या इनाम से पहले प्रोसेसिंग फीस माँगी जा रही है।" },
        { label: "अजनबी का QR", explanation: "कोई QR भेजकर कॉल के दौरान स्कैन करने को कह रहा है।" },
        { label: "दूर से मदद", explanation: "वे भुगतान स्क्रीन देखना या फोन चलाना चाहते हैं।" }
      ],
      recommendedActions: [
        "पैसे पाने के लिए UPI PIN न डालें।",
        "अनपेक्षित कलेक्ट अनुरोध अस्वीकार करें।",
        "सिर्फ आधिकारिक UPI ऐप में जानने वाले व्यक्ति को भुगतान करें।",
        "खाते से पैसे निकल जाएँ तो तुरंत 1930 पर कॉल करें।"
      ]
    }
  },
  phishing: {
    en: {
      title: "Phishing and impersonation warnings",
      summary: "Phishing copies a trusted name. The logo, uniform, or letterhead in a message does not prove who sent it.",
      warningSigns: [
        { label: "Trusted name, new link", explanation: "The message uses a bank, UIDAI, tax, or police name but sends you to a different website." },
        { label: "Secret or document demand", explanation: "They ask for OTP, Aadhaar OTP, PAN details, or a photo of your card." },
        { label: "Lookalike address", explanation: "The website adds extra words such as secure, kyc, refund, or login around a familiar name." }
      ],
      recommendedActions: [
        "Do not use the link in the message.",
        "Open the organisation's app or type its known website yourself.",
        "Never send a photo of a debit card or read an OTP aloud.",
        "Report money loss on 1930."
      ]
    },
    bn: {
      title: "ফিশিং ও ছদ্মবেশের সতর্কতা",
      summary: "ফিশিং বিশ্বস্ত নাম নকল করে। বার্তার লোগো বা লেটারহেড প্রমাণ নয় কে পাঠিয়েছে।",
      warningSigns: [
        { label: "চেনা নাম, নতুন লিংক", explanation: "বার্তায় ব্যাংক, ইউআইডিএআই, ট্যাক্স বা পুলিশের নাম আছে, কিন্তু অন্য সাইটে নিয়ে যাচ্ছে।" },
        { label: "গোপন তথ্য", explanation: "ওটিপি, আধার ওটিপি, প্যান, বা কার্ডের ছবি চাইছে।" },
        { label: "কাছাকাছি ঠিকানা", explanation: "চেনা নামের সাথে secure, kyc, refund বা login জুড়ে সাইট বানানো।" }
      ],
      recommendedActions: [
        "বার্তার লিংক ব্যবহার করবেন না।",
        "প্রতিষ্ঠানের অ্যাপ খুলুন বা চেনা ওয়েবসাইট নিজে টাইপ করুন।",
        "ডেবিট কার্ডের ছবি পাঠাবেন না এবং ওটিপি জোরে পড়বেন না।",
        "টাকা গেলে ১৯৩০-এ জানান।"
      ]
    },
    hi: {
      title: "फ़िशिंग और नकली पहचान चेतावनी",
      summary: "फ़िशिंग भरोसेमंद नाम की नकल करती है। संदेश का लोगो या लेटरहेड यह साबित नहीं करता कि भेजने वाला कौन है।",
      warningSigns: [
        { label: "जान-पहचान का नाम, नया लिंक", explanation: "संदेश में बैंक, UIDAI, टैक्स या पुलिस का नाम है, पर दूसरी साइट पर ले जाता है।" },
        { label: "गुप्त जानकारी", explanation: "OTP, आधार OTP, PAN, या कार्ड की फोटो माँगी जा रही है।" },
        { label: "मिलती-जुलती पता", explanation: "जाने-पहचाने नाम के साथ secure, kyc, refund या login जोड़कर साइट बनाई गई है।" }
      ],
      recommendedActions: [
        "संदेश वाला लिंक इस्तेमाल न करें।",
        "संस्था का ऐप खोलें या जानी-पहचानी वेबसाइट खुद टाइप करें।",
        "डेबिट कार्ड की फोटो न भेजें और OTP ज़ोर से न पढ़ें।",
        "पैसे चले जाएँ तो 1930 पर बताएं।"
      ]
    }
  },
  url: {
    en: {
      title: "Suspicious link warnings",
      summary: "Look at the website name before the first single slash. Extra words, a numeric address, or a missing HTTPS lock are reasons to stop.",
      warningSigns: [
        { label: "Lookalike name", explanation: "A familiar brand appears with extra words, hyphens, or a different ending." },
        { label: "Short or numeric link", explanation: "The link hides the real site behind bit.ly or a number such as 1.2.3.4." },
        { label: "Login words", explanation: "The address itself contains login, verify, kyc, otp, or refund." }
      ],
      recommendedActions: [
        "Do not enter passwords or card details on the page.",
        "Close it and open the official app instead.",
        "HTTPS alone does not mean the site is legitimate.",
        "If you already typed a PIN or OTP there, call your bank and 1930."
      ]
    },
    bn: {
      title: "সন্দেহজনক লিংকের সতর্কতা",
      summary: "প্রথম স্ল্যাশের আগের ওয়েবসাইটের নাম দেখুন। অতিরিক্ত শব্দ, শুধু সংখ্যার ঠিকানা, বা এইচটিটিপিএস না থাকা থামার কারণ।",
      warningSigns: [
        { label: "কাছাকাছি নাম", explanation: "চেনা ব্র্যান্ডের সাথে অতিরিক্ত শব্দ, হাইফেন, বা অন্য শেষাংশ আছে।" },
        { label: "ছোট বা সংখ্যার লিংক", explanation: "bit.ly বা 1.2.3.4-এর মতো ঠিকানা আসল সাইট লুকিয়ে রাখে।" },
        { label: "লগইন শব্দ", explanation: "ঠিকানার মধ্যে login, verify, kyc, otp বা refund আছে।" }
      ],
      recommendedActions: [
        "ওই পাতায় পাসওয়ার্ড বা কার্ডের তথ্য দেবেন না।",
        "বন্ধ করে অফিসিয়াল অ্যাপ খুলুন।",
        "শুধু এইচটিটিপিএস মানে সাইটটি আসল নয়।",
        "সেখানে পিন বা ওটিপি দিয়ে থাকলে ব্যাংক ও ১৯৩০-এ ফোন করুন।"
      ]
    },
    hi: {
      title: "संदिग्ध लिंक चेतावनी",
      summary: "पहली स्लैश से पहले की वेबसाइट का नाम देखें। अतिरिक्त शब्द, सिर्फ संख्या वाला पता, या HTTPS न होना रुकने की वजह है।",
      warningSigns: [
        { label: "मिलता-जुलता नाम", explanation: "जाने-पहचाने ब्रांड के साथ अतिरिक्त शब्द, हाइफन, या अलग अंत है।" },
        { label: "छोटा या संख्या लिंक", explanation: "bit.ly या 1.2.3.4 जैसा पता असली साइट छिपाता है।" },
        { label: "लॉगिन शब्द", explanation: "पते में login, verify, kyc, otp या refund है।" }
      ],
      recommendedActions: [
        "उस पेज पर पासवर्ड या कार्ड विवरण न डालें।",
        "उसे बंद करके आधिकारिक ऐप खोलें।",
        "केवल HTTPS का मतलब साइट असली होना नहीं है।",
        "वहाँ PIN या OTP डाल चुके हों तो बैंक और 1930 पर कॉल करें।"
      ]
    }
  }
};

export function plainExplanation(input: {
  risk: RiskLevel;
  categories: ScamCategory[];
  channel: ScamChannel;
  language: GuidanceLanguage;
  aiUnavailable: boolean;
}): string {
  const lines = [riskCopy[input.language][input.risk]];
  for (const category of input.categories.slice(0, 2)) {
    lines.push(categoryCopy[input.language][category]);
  }
  if (input.risk !== "LOW_CONCERN" || input.channel === "CALL" || input.channel === "UPI") {
    lines.push(helplineCopy[input.language]);
  }
  if (input.aiUnavailable) lines.push(rulesOnlyCopy[input.language]);
  return lines.join(" ");
}

export function safetyActions(input: {
  channel: ScamChannel;
  categories: ScamCategory[];
  language: GuidanceLanguage;
}): string[] {
  const language = input.language;
  const actions = [...baseActions[language]];
  const channelAction = extraActions[language][input.channel];
  if (channelAction) actions.push(channelAction);
  for (const category of input.categories) {
    const action = extraActions[language][category];
    if (action) actions.push(action);
  }
  if (input.categories.length > 0 || input.channel === "CALL" || input.channel === "UPI") {
    actions.push(helplineCopy[language]);
  }
  return [...new Set(actions)];
}

export function getScamGuidance(topic: GuidanceTopic, language: GuidanceLanguage) {
  const guide = topicGuides[topic][language];
  return {
    topic,
    language,
    ...guide,
    helpline: cyberHelpline,
    uncertainty: language === "bn"
      ? "এটি সাধারণ সতর্কতা, কোনো নির্দিষ্ট বার্তা যে প্রতারণা তার প্রমাণ নয়।"
      : language === "hi"
        ? "यह सामान्य चेतावनी है, इस बात का प्रमाण नहीं कि कोई खास संदेश धोखाधड़ी है।"
        : "This is general safety guidance, not proof that a particular message is fraud."
  };
}
