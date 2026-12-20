export const DEFAULT_TIPS = [
  {
    id: 'tip-2fa',
    icon: 'ShieldCheck',
    tag: { uz: 'Ikki bosqichli himoya', en: 'Two-Factor Auth', ru: 'Двухфакторная защита' },
    title: {
      uz: '2FA nima uchun shart?',
      en: 'Why 2FA Is Essential',
      ru: 'Почему 2FA обязательна?',
    },
    description: {
      uz: 'Hatto parolingiz sizib chiqsa ham, ilova orqali tasdiqlash (TOTP) yoki xavfsizlik kaliti hisobingizni 99% hujumlardan saqlab qoladi.',
      en: 'Even if your password leaks in a breach, an authenticator app (TOTP) or hardware key blocks over 99% of unauthorized logins.',
      ru: 'Даже если ваш пароль утечёт, приложение-аутентификатор (TOTP) или аппаратный ключ заблокируют более 99% попыток взлома.',
    },
  },
  {
    id: 'tip-passphrase',
    icon: 'BookOpen',
    tag: { uz: 'Kuchli va oson', en: 'Memorable Strength', ru: 'Легко запомнить' },
    title: {
      uz: 'Passphrase vs Oddiy parol',
      en: 'Passphrases Beat Complex Short Passwords',
      ru: 'Парольные фразы надёжнее коротких паролей',
    },
    description: {
      uz: '4–5 ta tasodifiy so‘z va raqamdan tuzilgan uzun ibora (masalan: tog-482-quyosh-kitob!) eslab qolishga oson, ammo kompyuter uchun buzish deyarli imkonsiz.',
      en: 'Four to five random words with numbers are effortless for humans to remember while delivering vastly higher entropy against brute-force attacks.',
      ru: 'Фраза из 4–5 случайных слов с числами легко запоминается человеком, но обладает огромной энтропией против перебора.',
    },
  },
  {
    id: 'tip-unique',
    icon: 'KeyRound',
    tag: { uz: 'Oltin qoida', en: 'Golden Rule', ru: 'Золотое правило' },
    title: {
      uz: 'Har bir saytga alohida parol',
      en: 'Never Reuse Passwords Across Sites',
      ru: 'Уникальный пароль для каждого сайта',
    },
    description: {
      uz: 'Bitta kichik sayt buzilganda hujumchilar o‘sha login va parolni bank, pochta va Telegram hisoblaringizda avtomatik sinab ko‘rishadi.',
      en: 'When one small website is breached, attackers automatically test those same credentials on your email, banking, and social accounts.',
      ru: 'После утечки на одном сайте злоумышленники автоматически проверяют те же данные на вашей почте, в банках и соцсетях.',
    },
  },
  {
    id: 'tip-phishing',
    icon: 'AlertTriangle',
    tag: { uz: 'Phishingdan himoya', en: 'Anti-Phishing', ru: 'Защита от фишинга' },
    title: {
      uz: 'Soxta havolalarni doim tekshiring',
      en: 'Always Verify the Domain Before Typing',
      ru: 'Всегда проверяйте адрес сайта',
    },
    description: {
      uz: 'Parol kiritishdan oldin brauzer satridagi domen nomini diqqat bilan ko‘ring. Hujumchilar ko‘pincha bitta harfi farq qiladigan soxta sahifa yaratishadi.',
      en: 'Check the exact domain name in your address bar before signing in. Phishing sites often imitate trusted brands with a single altered character.',
      ru: 'Перед вводом пароля внимательно проверьте домен в адресной строке. Фишинговые сайты часто отличаются лишь одной буквой.',
    },
  },
  {
    id: 'tip-manager',
    icon: 'Lock',
    tag: { uz: 'Parol menejerlari', en: 'Password Managers', ru: 'Менеджеры паролей' },
    title: {
      uz: 'Parollarni xavfsiz menejerda saqlang',
      en: 'Use a Dedicated Password Manager',
      ru: 'Храните пароли в менеджере паролей',
    },
    description: {
      uz: 'Barcha kuchli parollarni yodda tutish shart emas — Bitwarden, 1Password yoki KeePassXC kabi shifrlangan menejerlar ularni xavfsiz saqlaydi.',
      en: 'You do not need to memorize dozens of random strings. Encrypted vaults like Bitwarden, 1Password, or KeePassXC store and auto-fill them safely.',
      ru: 'Вам не нужно запоминать десятки сложных паролей — зашифрованные хранилища вроде Bitwarden, 1Password или KeePassXC сделают это безопасно.',
    },
  },
  {
    id: 'tip-clipboard',
    icon: 'ClipboardCheck',
    tag: { uz: 'Bufer xavfsizligi', en: 'Clipboard Hygiene', ru: 'Гигиена буфера' },
    title: {
      uz: 'Nusxalangan parolni buferda qoldirmang',
      en: 'Clear Your Clipboard After Pasting',
      ru: 'Очищайте буфер обмена после вставки',
    },
    description: {
      uz: 'Parolni kerakli joyga qo‘ygandan so‘ng buferni tozalash (Auto-Clear) boshqa ilovalar yoki tasodifiy Ctrl+V orqali parol ochilib qolishining oldini oladi.',
      en: 'Clearing your clipboard shortly after pasting prevents accidental leaks in chats or snooping by background apps.',
      ru: 'Автоматическая очистка буфера обмена защищает от случайной отправки пароля в чат и доступа сторонних программ.',
    },
  },
  {
    id: 'tip-wifi',
    icon: 'Wifi',
    tag: { uz: 'Tarmoq xavfsizligi', en: 'Network Security', ru: 'Безопасность сети' },
    title: {
      uz: 'Wi-Fi uchun WPA3 va QR-kod ishlating',
      en: 'Secure Wi-Fi With WPA3 & QR Sharing',
      ru: 'Используйте WPA3 и QR-код для Wi-Fi',
    },
    description: {
      uz: 'Uy yoki ofis Wi-Fi tarmog‘iga kamida 16 belgili kuchli parol qo‘ying va mehmonlarga parolni aytish o‘rniga xavfsiz QR-kod ko‘rsating.',
      en: 'Use at least a 16-character WPA2/WPA3 key for your router and share guest access effortlessly via a scannable Wi-Fi QR code.',
      ru: 'Установите пароль не короче 16 символов с WPA2/WPA3 и делитесь доступом с гостями через удобный QR-код.',
    },
  },
];
