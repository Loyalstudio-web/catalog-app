/* =====================================================================
   LOYAL STUDIO — SETTINGS
   This is the only file you need to edit to change prices, packages,
   add-ons, terms or your contact number. Save, then upload it to GitHub.
   ===================================================================== */
window.LOYAL_CONFIG = {
  studio: {
    name: 'Loyal Studio',
    tagline: 'Your story. Our vision. Timeless memories.',
    // WhatsApp number that receives customer confirmations.
    // Country code + number, digits only. Example: '919876543210'
    whatsapp: '917010952592',
    // Optional: shown as a "Call us" button. Leave '' to hide.
    phone: '',
    // Optional: full Instagram link. Leave '' to hide.
    instagram: '',
  },

  // Leave '' and links are built from wherever admin.html is opened.
  // Set it only if you use a custom domain, e.g. 'https://loyalstudio.in/'
  siteUrl: '',

  // Used when a client's phone number is typed without a country code.
  defaultCountryCode: '91',

  year: 2027,

  // Add-on prices below are the studio's real prices (confirmed).
  // Set to true only if you put in temporary prices; the admin page then shows a reminder.
  samplePrices: false,

  /* ---------------- PACKAGES (from the 2027 brochure) ---------------- */
  packages: [
    {
      id: 'classic',
      name: 'The Classic',
      short: 'Classic',
      price: 75000,
      coverage: ['Traditional Photography', 'Candid Photography', 'Traditional Videography'],
      included: [
        'Signature Wedding Album',
        '60 sheets with 2 albums with pad',
        'Glossy / matte feather-touch sheets',
        'Traditional edited video with pendrive',
        'Family photo frame 15×10 (2)',
      ],
      outdoor: ['Complimentary pre / post-wedding photoshoot – 1 day'],
    },
    {
      id: 'signature',
      name: 'The Signature',
      short: 'Signature',
      price: 130000,
      coverage: [
        'Traditional Photography',
        'Traditional Videography (2)',
        'Candid Photography',
        'Candid Videography',
      ],
      included: [
        'Elegance Wedding Album',
        '80 sheets with 2 albums with pad',
        'Cinematic candid wedding highlights',
        'Traditional edited video with pendrive',
        '15 professionally high-retouched images',
        'Family photo frame 15×10 (2)',
        'Social media reel (1)',
      ],
      outdoor: ['Complimentary pre / post-wedding photoshoot – 1 day'],
    },
    {
      id: 'royal',
      name: 'The Royal',
      short: 'Royal',
      price: 175000,
      coverage: [
        'Traditional Photography',
        'Traditional Videography (2)',
        'Candid Photography',
        'Candid Videography',
        'Drone Videography',
      ],
      included: [
        'Elite Wedding Album',
        '80 sheets with 2 albums with pad',
        'Cinematic wedding highlights & signature teaser',
        'Full-length wedding ceremony edited video',
        '20 professionally high-retouched images',
        'Family photo frame 15×10 (4)',
        'Social media reels (2)',
      ],
      outdoor: [
        'Complimentary pre / post-wedding candid photography',
        'Complimentary pre / post-wedding candid videography',
        'Selected outdoor photographs in a premium box-style A4 album (20 sheets)',
      ],
    },
  ],

  /* Side-by-side comparison table. One value per package, same order as above. */
  compare: [
    { label: 'Traditional photography', values: ['✓', '✓', '✓'] },
    { label: 'Candid photography', values: ['✓', '✓', '✓'] },
    { label: 'Traditional videography', values: ['✓', '✓ ×2', '✓ ×2'] },
    { label: 'Candid videography', values: ['—', '✓', '✓'] },
    { label: 'Drone videography', values: ['—', '—', '✓'] },
    { label: 'Wedding album', values: ['Signature · 60 sheets', 'Elegance · 80 sheets', 'Elite · 80 sheets'] },
    { label: 'Cinematic highlights', values: ['—', '✓', '✓ + teaser'] },
    { label: 'Full-length ceremony video', values: ['—', '—', '✓'] },
    { label: 'High-retouched images', values: ['—', '15', '20'] },
    { label: 'Family frames 15×10', values: ['2', '2', '4'] },
    { label: 'Social media reels', values: ['—', '1', '2'] },
    { label: 'Pre / post-wedding shoot', values: ['1 day', '1 day', 'Candid photo + video'] },
    { label: 'Outdoor A4 box album', values: ['—', '—', '20 sheets'] },
  ],

  /* ---------------- ADD-ONS ----------------
     type: 'toggle' = on/off, 'qty' = customer picks a quantity (up to max)
     hideFor: package ids where this add-on is already included            */
  addons: [
    { id: 'drone', type: 'toggle', name: 'Drone videography', note: 'Aerial coverage of the venue and celebrations', price: 15000, hideFor: ['royal'] },
    { id: 'candid-video', type: 'toggle', name: 'Candid videography', note: 'A dedicated candid video crew for the day', price: 25000, hideFor: ['signature', 'royal'] },
    { id: 'highlights', type: 'toggle', name: 'Cinematic wedding highlights', note: 'A short cinematic film of your day', price: 20000, hideFor: ['signature', 'royal'] },
    { id: 'teaser', type: 'toggle', name: 'Signature teaser', note: 'A one-minute teaser to share before the full film', price: 8000, hideFor: ['royal'] },
    { id: 'special-sheet', type: 'qty', name: 'Special album sheets', note: 'Premium special sheets for your album', unit: 'per sheet', price: 1200, max: 20 },
    { id: 'retouch', type: 'qty', name: 'Extra high-retouched images', note: 'Pack of 5 professionally retouched images', unit: 'per pack', price: 2500, max: 10 },
    { id: 'frame', type: 'qty', name: 'Extra family photo frame 15×10', note: 'Framed print, ready to hang', unit: 'each', price: 1500, max: 10 },
    { id: 'reel', type: 'qty', name: 'Extra social media reel', note: 'Vertical reel for Instagram / WhatsApp status', unit: 'each', price: 4000, max: 5 },
    { id: 'outdoor-day', type: 'qty', name: 'Extra outdoor shoot day', note: 'Travel, food and stay are arranged by the client', unit: 'per day', price: 12000, max: 3 },
  ],

  /* ---------------- BOOKING GUIDELINES (from the brochure) ---------------- */
  guidelines: [
    'Special sheets will be extra.',
    '90% of the total amount must be paid on the same day, after the event is completed.',
    'The album will be delivered within 30 days from the date of selection.',
    'Please collect the album within 3 months. After 3 months, we will not be responsible for the files.',
    'For outdoor shoots, travel expenses, food and accommodation must be arranged and covered by the client.',
    'The balance amount will be collected once the album design is completed. Once the final balance is paid, we will proceed with printing and deliver the album.',
  ],

  /* ---------------- PORTFOLIO STRIP ---------------- */
  gallery: [
    // Shown as a framed grid: 1st = arch, 2nd = tall portrait, 3rd = wide, 4th + 5th = small.
    // w / h = the image's pixel size (keeps the layout steady while photos load)
    // pos   = optional focus point when a photo is cropped to fit, e.g. '50% 30%'
    { src: 'assets/img/work-umbrella.jpg', w: 720, h: 816, alt: 'Couple laughing under a transparent umbrella in the rain', arch: true },
    { src: 'assets/img/work-bride.jpg', w: 380, h: 820, pos: '50% 25%', alt: 'Bride portrait in silver jewellery' },
    { src: 'assets/img/work-lights.jpg', w: 900, h: 575, alt: 'Couple framed by red light-painting trails at night' },
    { src: 'assets/img/work-garden-1.jpg', w: 377, h: 580, pos: '50% 30%', alt: 'Couple embracing in a garden' },
    { src: 'assets/img/work-garden-2.jpg', w: 380, h: 580, pos: '50% 30%', alt: 'Couple standing together in a garden' },
  ],

  /* Message you send to the client with their link (editable before sending).
     {name} and {link} are filled in automatically.
     Emojis: WhatsApp's send link garbles many newer emojis (💐 🌸 😊 turn into "�").
     Older symbols come through safely, e.g. ✨ ❤️ ☺️ ✅ ⭐ ☀️ ✉️ ✿ ❀ */
  shareMessage:
    'Dear {name},\n\n' +
    'Warm greetings from Loyal Studio! ✨\n\n' +
    'Thank you so much for thinking of us for your wedding. It truly means a lot to us, ' +
    'and we would be honoured to capture every beautiful moment of your special day.\n\n' +
    'We have lovingly prepared a personal page just for you, with your wedding date, venue ' +
    'and package details. You can also add any extras you like and see your total instantly:\n\n' +
    '{link}\n\n' +
    'Please take your time to go through it, and feel free to reach out with any questions. ' +
    'We are always happy to help.\n\n' +
    'With love,\n' +
    'Team Loyal Studio ❤️',
};
