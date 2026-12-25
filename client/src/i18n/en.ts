import type { Dictionary } from './index';

/**
 * English UI strings — the source of truth for dictionary keys.
 * hi.ts and mr.ts must mirror this shape (a test can enforce it later).
 */
export const en: Dictionary = {
  nav: {
    services: 'Services',
    work: 'Our Work',
    about: 'About',
    contact: 'Contact',
    quote: 'Get a Quote',
    language: 'Language',
    menu: 'Menu',
    close: 'Close',
    home: 'Home',
    skip: 'Skip to content',
  },
  hero: {
    eyebrow: 'Total Digital & Printing Solution',
    title1: 'Design. Print. Cut.',
    title2: 'Engrave.',
    titleAccent: 'Bring it to life.',
    description:
      'From creative design to premium printing, signage and custom fabrication — bringing your ideas to life.',
    quote: 'Get a Quote',
    explore: 'Explore Our Services',
    call: 'Call us directly',
    servicesInHouse: 'services in-house',
  },
  common: {
    viewAll: 'View all services',
    moreAbout: 'More about us',
    openGallery: 'Open full gallery',
    illustrativeNote:
      'Illustrative examples of the kinds of jobs each service produces. Real project photographs will replace these as they become available.',
    getQuote: 'Get a Quote',
    learnMore: 'Learn more',
    callNow: 'Call now',
    emailUs: 'Email us',
    backHome: 'Back to home',
  },
  home: {
    whoWeAre: 'Who we are',
    introTitle: 'One studio for the whole job',
    intro1:
      'Pioneer Enterprises brings creative design and hands-on production together. From a visiting card to a building-sized banner, from an acrylic lobby sign to an engraved memento — we take a brief, shape it into artwork, and produce it on the right machine for the job.',
    intro2:
      'Everything listed on this site is produced in-house: four-colour printing, digital and acrylic signage, laser cutting and engraving, awards, stickers, lamination and large-format flex printing.',
    featuredEyebrow: 'What we do',
    featuredTitle1: 'Featured',
    featuredTitle2: 'services',
    featuredDescription:
      'Seven of the sixteen services we handle every day — each with its own page, examples and a quick way to ask for a quote.',
    whyEyebrow: 'Why Pioneer',
    whyTitle1: 'Built to handle the',
    whyTitle2: 'whole job',
    workEyebrow: 'Our work',
    workTitle1: 'A look at the',
    workTitle2: 'output',
    workDescription:
      'Illustrative examples of the kinds of jobs each service produces. Real project photographs will replace these as they become available.',
    processEyebrow: 'How it works',
    processTitle1: 'From brief to',
    processTitle2: 'finished job',
    why: {
      oneTitle: 'Everything under one roof',
      oneBody:
        'Design, printing, signage, laser work and finishing sit together, so jobs move without waiting on third parties.',
      twoTitle: 'One conversation, start to finish',
      twoBody:
        'The person who takes your brief is the person who sees it through production — no handoffs between suppliers.',
      threeTitle: 'Right process for the job',
      threeBody:
        'Offset, screen, digital, eco-solvent or flex: each job is matched to the process that suits its size and quantity.',
      fourTitle: 'Finished, not just printed',
      fourBody:
        'Cutting, engraving, lamination and mounting happen here too, so work arrives ready to use.',
    },
    process: {
      step1: 'Share your requirement',
      step1Body:
        'Send an inquiry with the service, quantity and a short description — or simply call us.',
      step2: 'Discuss and finalise',
      step2Body:
        'We clarify sizes, materials and finish, confirm the cost and timeline, and prepare the artwork.',
      step3: 'Production',
      step3Body: 'Your job is produced on the right machine for it, with the finish you chose.',
      step4: 'Collect or receive',
      step4Body:
        'Approve the finished work and take it forward — delivery can be discussed for larger jobs.',
    },
  },
  services: {
    title1: 'Sixteen services.',
    titleAccent: 'One studio.',
    description:
      'Everything below is produced in-house — design, printing, signage, laser work and finishing. Pick a service to see what it covers, or send an inquiry and we will guide you.',
    benefits: 'Benefits & applications',
    related: 'Related services',
    alsoUses: 'This service is often used together with',
    notFound: 'That service does not exist. Browse the full list instead.',
    needHelpTitle: 'Not sure which service fits?',
    needHelpBody:
      'Describe the job in a sentence — we will match it to the right process and come back with options.',
    shareDetails:
      'Share your size, quantity and deadline — we will confirm the right process and quote for it.',
  },
  work: {
    title1: 'The output,',
    titleAccent: 'by department',
    description:
      'Examples of what each service produces. Use the filters to browse by category — and imagine your job here.',
    all: 'All',
    illustrative: 'Illustrative examples — not photos of completed customer jobs.',
  },
  about: {
    title1: 'A complete digital',
    titleAccent: '& printing solution',
    description:
      'Pioneer Enterprises is a one-stop studio for design, printing, signage and fabrication — from a single visiting card to a full building sign.',
  },
  contact: {
    eyebrow: 'Contact',
    title1: 'Tell us what you',
    titleAccent: 'need',
    description:
      'Send an inquiry and we will get back to you with details and pricing. Every field below goes only to the Pioneer team.',
    phone: 'Phone',
    phoneNote: 'Call us with your requirement — we answer during working hours.',
    email: 'Email',
    gstin: 'GSTIN',
    gstinNote: 'For GST invoices and B2B orders.',
    address: 'Address',
    hours: 'Working hours',
    formEyebrow: 'Inquiry form',
    formTitle1: 'Get a',
    formTitleAccent: 'quote',
    formDescription:
      'Tell us about the job — service, size, quantity, deadline — and we will respond with what it takes and what it costs. Fields marked * are required.',
    preferTalking: 'Prefer talking?',
    sendingArtwork: 'Sending artwork?',
  },
  form: {
    name: 'Full name *',
    namePlaceholder: 'Your name',
    phone: 'Phone *',
    phonePlaceholder: 'Your phone number',
    email: 'Email (optional)',
    emailPlaceholder: 'you@example.com',
    quantity: 'Quantity (optional)',
    quantityPlaceholder: 'e.g. "100 pieces"',
    service: 'Service required *',
    serviceNone: 'Not sure / something else',
    description: 'Project details *',
    descriptionPlaceholder:
      'Tell us what you need — size, material, quantity, deadline, or anything else that helps.',
    contactMethod: 'Preferred contact method *',
    methodPhone: 'Phone call',
    methodWhatsapp: 'WhatsApp',
    methodEmail: 'Email',
    comingSoon: 'coming soon',
    submit: 'Send inquiry',
    sending: 'Sending…',
    errName: 'Please enter your full name.',
    errPhone: 'Enter 8 to 15 digits, with an optional country code.',
    errPhoneEmpty: 'Please enter a phone number we can reach you on.',
    errEmail: 'Enter a valid email address, or leave this field empty.',
    errService: 'Please choose a service from the list.',
    errDescription: 'Tell us a little more — at least 10 characters.',
    errContactMethod: 'Please choose how we should contact you.',
    successTitle: 'Inquiry received',
    successDuplicateTitle: 'We already have your inquiry',
    successBody: 'Thank you. Our team will review your requirement and get back to you shortly.',
    successDuplicateBody: 'This inquiry reached us a moment ago. Our team will get back to you shortly.',
    successFaster: 'Need a quicker answer?',
    offlineTitle: 'The inquiry form is temporarily unavailable.',
    offlineBody: 'Please call or email us — we will pick it up from there.',
    privacyNote:
      'By sending this inquiry you agree that we may contact you about it. We use your details only to respond — see our privacy notice.',
  },
  dialog: {
    eyebrow: 'Get a quote',
    generalTitle: 'Tell us what you need',
    generalBody:
      'Fill this in and our team will get back to you with details and pricing. Prefer talking? Call us during working hours.',
  },
  footer: {
    tagline: 'Total Digital & Printing Solution',
    blurb:
      'Design, printing, signage, laser work and finishing — produced in-house and delivered ready to use.',
    services: 'Services',
    company: 'Company',
    contact: 'Contact',
    phone: 'Phone',
    email: 'Email',
    gstin: 'GSTIN',
    rights: 'All rights reserved.',
    privacy: 'Privacy',
    credits: 'Image credits',
    illustrative: 'Photographs are illustrative examples.',
  },
  consent: {
    title: 'We value your privacy',
    body: 'We use simple, first-party analytics to improve this site — nothing is collected until you agree. No advertising trackers.',
    accept: 'Accept',
    decline: 'Decline',
    learnMore: 'Privacy notice',
  },
  notFound: {
    title1: 'This page seems to have',
    titleAccent: 'slipped out of the sheet.',
    body: 'The link may be old or mistyped. Everything else is right where you expect it.',
  },
  privacy: {
    title1: 'Privacy',
    titleAccent: 'notice',
    description: 'A short, plain-language summary of what this website collects and why.',
    englishOnlyNote: 'This page is currently available in English only.',
  },
  lang: {
    switch: 'Switch language',
    note: 'Parts of this site are still shown in English while the translation is being completed.',
  },
};
