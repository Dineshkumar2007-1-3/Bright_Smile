import {
  DentalService,
  DoctorProfile,
  FaqItem,
  Testimonial,
} from '../types/clinic';

/**
 * Editable clinic configuration.
 * Update these placeholder values when customizing the website for a real dental practice.
 */
export const CLINIC_IMAGES = {
  heroInterior: '/src/assets/images/hero_clinic_interior_1797684926629.jpg',
  treatmentSuite: '/src/assets/images/dental_treatment_suite_1797684923819.jpg',
  smileCare: '/src/assets/images/dental_smile_care_1797684925111.jpg',
  doctorElena: '/src/assets/images/doctor_elena_vance_1797684926165.jpg',
  doctorMarcus: '/src/assets/images/doctor_marcus_chen_1797684928349.jpg',
  doctorPriya: '/src/assets/images/doctor_priya_nair_1797684930135.jpg',
} as const;

export const CLINIC_INFO = {
  name: 'BrightSmile Dental Clinic',
  shortName: 'BrightSmile',
  tagline: 'Modern family, restorative, and cosmetic dental care',
  addressLine1: '420 Harborview Avenue, Suite 210',
  addressLine2: 'Downtown Medical District, Metro City 10001 (Placeholder)',
  phoneDisplay: '+91 80562 54565',
  phoneHref: '+918056254565',
  whatsappNumber: '918056254565', // Digits only with country code (+91)
  whatsappDisplay: '+91 80562 54565',
  whatsappPrefill:
    'Hello BrightSmile Dental Clinic, I would like to ask about booking a dental consultation (demo inquiry).',
  email: 'hello@brightsmile-clinic.demo',
  hours: [
    { days: 'Monday – Friday', time: '8:30 AM – 6:30 PM' },
    { days: 'Saturday', time: '9:00 AM – 3:00 PM' },
    { days: 'Sunday', time: 'Closed (Emergency Demo Line Only)' },
  ],
  coordinatesLabel: '40.7505° N, 73.9934° W (Demo Location)',
  socialLinks: [
    { label: 'Instagram', handle: '@brightsmile.demo', href: '#contact' },
    { label: 'Facebook', handle: 'BrightSmile Dental Demo', href: '#contact' },
    { label: 'LinkedIn', handle: 'BrightSmile Clinic Demo', href: '#contact' },
  ],
};

export const CLINIC_STATS = [
  {
    value: '14+',
    label: 'Years of Experience',
    note: 'Sample clinic metric',
  },
  {
    value: '12,400+',
    label: 'Happy Patients',
    note: 'Sample cumulative figure',
  },
  {
    value: '3',
    label: 'Dental Specialists',
    note: 'Fictional demo team',
  },
  {
    value: '4.9 / 5',
    label: 'Patient Rating',
    note: 'Sample review average',
  },
];

export const CLINIC_VALUES = [
  {
    index: '01',
    title: 'Clear Diagnosis First',
    description:
      'Every treatment plan begins with digital imaging and plain-language explanations, so patients understand options, timelines, and expected costs before any procedure begins.',
  },
  {
    index: '02',
    title: 'Gentle, Comfort-Focused Visits',
    description:
      'Quiet rooms, modern local anesthesia techniques, and unhurried appointments help nervous patients and children feel calm at every step.',
  },
  {
    index: '03',
    title: 'Hospital-Grade Sterilization',
    description:
      'Every instrument follows a traceable multi-stage autoclave protocol, paired with single-use consumables and air-filtered treatment suites.',
  },
  {
    index: '04',
    title: 'Long-Term Preventive Care',
    description:
      'Rather than focusing solely on short-term fixes, we build tailored checkup and hygiene routines designed to protect enamel and gums for decades.',
  },
];

export const CLINIC_TECHNOLOGY = [
  {
    title: '3D Cone-Beam Imaging (CBCT)',
    description:
      'Low-radiation panoramic and 3D scans for accurate implant placement, root canal mapping, and orthodontic planning.',
  },
  {
    title: 'Intraoral Optical Scanners',
    description:
      'Comfortable digital impressions replace traditional putty molds for crowns, aligners, and custom whitening trays.',
  },
  {
    title: 'Air-Polishing Hygiene Units',
    description:
      'Warm-water biofilm removal cleans deeply along the gumline and around braces with minimal tooth sensitivity.',
  },
  {
    title: 'Digital Smile Preview',
    description:
      'Photo-based visual simulations let patients preview alignment, veneer shape, and shade goals before starting cosmetic work.',
  },
];

export const TIME_SLOTS = [
  '09:00 AM',
  '09:45 AM',
  '10:30 AM',
  '11:15 AM',
  '12:00 PM',
  '02:00 PM',
  '02:45 PM',
  '03:30 PM',
  '04:15 PM',
  '05:00 PM',
];

export const DOCTORS: DoctorProfile[] = [
  {
    id: 'dr-elena-vance',
    name: 'Dr. Elena Vance',
    qualification: 'DDS, Fellow AGD',
    specialization: 'Preventive & Cosmetic Dentistry',
    experienceYears: 14,
    bio: 'Dr. Vance leads BrightSmile with a conservative approach to restorative and aesthetic care, focusing on natural enamel preservation, smile design, and comfortable routine visits for adults and seniors.',
    image: CLINIC_IMAGES.doctorElena,
    focusAreas: ['Comprehensive Exams', 'Porcelain Veneers', 'Teeth Whitening', 'Gum Health'],
    languages: ['English', 'Spanish'],
    availableDays: 'Mon – Fri',
    registrationLabel: 'Fictional Demo Profile',
  },
  {
    id: 'dr-marcus-chen',
    name: 'Dr. Marcus Chen',
    qualification: 'DMD, MS Prosthodontics',
    specialization: 'Dental Implants & Endodontics',
    experienceYears: 16,
    bio: 'Specializing in precision tooth replacement and micro-endodontic care, Dr. Chen combines 3D digital planning with calm chairside communication to restore function and comfort for complex cases.',
    image: CLINIC_IMAGES.doctorMarcus,
    focusAreas: ['Single & Full-Arch Implants', 'Root Canal Therapy', 'Wisdom Extractions', 'Crowns & Bridges'],
    languages: ['English', 'Mandarin'],
    availableDays: 'Mon – Thu, Sat',
    registrationLabel: 'Fictional Demo Profile',
  },
  {
    id: 'dr-priya-nair',
    name: 'Dr. Priya Nair',
    qualification: 'BDS, MS Orthodontics',
    specialization: 'Braces, Aligners & Pediatric Care',
    experienceYears: 11,
    bio: 'Dr. Nair brings warmth and patience to growing smiles and adult alignment alike. She designs clear aligner programs, traditional braces, and gentle first dental visits tailored to every age.',
    image: CLINIC_IMAGES.doctorPriya,
    focusAreas: ['Clear Aligners', 'Fixed Braces', 'Pediatric Checkups', 'Early Bite Guidance'],
    languages: ['English', 'Hindi', 'Malayalam'],
    availableDays: 'Tue – Sat',
    registrationLabel: 'Fictional Demo Profile',
  },
];

export const SERVICES: DentalService[] = [
  {
    id: 'general-checkup',
    name: 'General Dental Checkup',
    category: 'Preventive',
    shortDescription:
      'Thorough oral exam, digital X-rays when needed, gum health screening, and a clear preventive care plan.',
    fullDescription:
      'Our comprehensive dental checkup evaluates every tooth surface, restoration, bite alignment, and gum tissue for early signs of wear or decay. You leave with a straightforward summary of findings and prioritized next steps—never rushed or overloaded with unnecessary procedures.',
    duration: '45 min',
    demoPriceRange: '$85 – $120 (demo)',
    iconKey: 'checkup',
    image: CLINIC_IMAGES.treatmentSuite,
    accentTone: 'teal',
    featured: true,
    steps: [
      'Review of medical history, sensitivity, and personal smile goals',
      'Digital intraoral examination and low-dose diagnostic X-rays if indicated',
      'Gum pocket screening and oral cancer visual check',
      'Walkthrough of images on screen with written care recommendations',
    ],
    benefits: [
      'Detects cavities and gum inflammation before pain begins',
      'Saves long-term restorative cost through timely prevention',
      'Establishes a clear baseline record for future visits',
    ],
    recommendedDoctorId: 'dr-elena-vance',
    faq: [
      {
        question: 'How often should I schedule a dental checkup?',
        answer: 'Most adults benefit from a checkup every six months, though patients with gum sensitivity may visit every three to four months.',
      },
      {
        question: 'Are X-rays required at every appointment?',
        answer: 'No. We take low-dose digital X-rays only when clinically useful for monitoring hidden decay or bone levels.',
      },
    ],
  },
  {
    id: 'teeth-cleaning',
    name: 'Teeth Cleaning',
    category: 'Preventive',
    shortDescription:
      'Gentle ultrasonic scaling, plaque and tartar removal, stain polishing, and tailored home hygiene guidance.',
    fullDescription:
      'Professional scaling and warm-water polishing removes hardened calculus and surface stains that everyday brushing cannot reach. Designed for minimal sensitivity, each session finishes with remineralizing care and practical brushing tips.',
    duration: '45 min',
    demoPriceRange: '$95 – $140 (demo)',
    iconKey: 'cleaning',
    accentTone: 'sky',
    featured: false,
    steps: [
      'Visual plaque assessment and gum comfort check',
      'Ultrasonic scaling and gentle hand instrumentation around the gumline',
      'Air-polishing to lift coffee, tea, and everyday surface stains',
      'Optional fluoride varnish and tailored flossing guidance',
    ],
    benefits: [
      'Helps prevent bleeding gums and bad breath',
      'Brightens teeth naturally by removing extrinsic staining',
      'Protects natural enamel and existing restorations',
    ],
    recommendedDoctorId: 'dr-elena-vance',
    faq: [
      {
        question: 'Will professional cleaning hurt if my gums are sensitive?',
        answer: 'Our warm-water units and adjustable ultrasonic settings keep sensitivity low, and topical numbing gel is always available on request.',
      },
    ],
  },
  {
    id: 'teeth-whitening',
    name: 'Teeth Whitening',
    category: 'Cosmetic',
    shortDescription:
      'Enamel-safe in-clinic whitening or custom take-home trays calibrated for even, natural-looking brightness.',
    fullDescription:
      'We evaluate enamel shade and sensitivity first, then recommend a dentist-supervised whitening protocol that lifts deep yellowing safely without chalky results. Includes protective gum barriers and post-treatment desensitizing gel.',
    duration: '60 min',
    demoPriceRange: '$280 – $420 (demo)',
    iconKey: 'whitening',
    image: CLINIC_IMAGES.smileCare,
    accentTone: 'aqua',
    featured: true,
    steps: [
      'Shade matching and enamel suitability check',
      'Protective gingival barrier placement for gum safety',
      'Controlled whitening gel application in 15-minute intervals',
      'Remineralizing desensitizing serum and aftercare guide',
    ],
    benefits: [
      'Predictable multi-shade brightening in a single clinic visit',
      'Supervised concentration protects gums and tooth enamel',
      'Includes guidance to maintain brightness longer',
    ],
    recommendedDoctorId: 'dr-elena-vance',
    faq: [
      {
        question: 'How long do whitening results typically last?',
        answer: 'With routine brushing and moderate coffee or tea intake, results commonly last 12 to 24 months with occasional touch-ups.',
      },
    ],
  },
  {
    id: 'root-canal',
    name: 'Root Canal Treatment',
    category: 'Restorative',
    shortDescription:
      'Calm, modern endodontic therapy designed to eliminate infection, relieve pain, and save your natural tooth.',
    fullDescription:
      'Using magnification, flexible rotary instruments, and digital length measurement, modern root canal treatment feels remarkably similar to receiving a routine filling. We disinfect the inner canal thoroughly and protect the tooth against future fracture.',
    duration: '75 – 90 min',
    demoPriceRange: '$650 – $980 (demo)',
    iconKey: 'root-canal',
    accentTone: 'teal',
    featured: false,
    steps: [
      '3D or digital X-ray evaluation to map root anatomy',
      'Complete local numbing and rubber-dam isolation for comfort',
      'Gentle cleaning, shaping, and disinfection of root canals',
      'Biocompatible sealing and plan for protective dental crown',
    ],
    benefits: [
      'Relieves persistent toothache and deep temperature sensitivity',
      'Preserves your natural tooth structure and chewing balance',
      'High predictability with modern imaging and sealing methods',
    ],
    recommendedDoctorId: 'dr-marcus-chen',
    faq: [
      {
        question: 'Is a root canal painful?',
        answer: 'Modern local anesthesia ensures the procedure itself stays comfortable. Most patients feel immediate relief from the underlying toothache afterward.',
      },
    ],
  },
  {
    id: 'dental-implants',
    name: 'Dental Implants',
    category: 'Restorative',
    shortDescription:
      'Biocompatible titanium implants paired with custom ceramic crowns that look, feel, and function like natural teeth.',
    fullDescription:
      'Missing teeth affect chewing efficiency and jawbone density over time. Dr. Chen plans every implant digitally with 3D CBCT scanning to ensure ideal positioning, natural gum contours, and a durable ceramic crown matched to surrounding teeth.',
    duration: 'Multi-visit plan',
    demoPriceRange: '$2,100 – $3,200 (demo)',
    iconKey: 'implant',
    image: CLINIC_IMAGES.treatmentSuite,
    accentTone: 'slate',
    featured: true,
    steps: [
      '3D CBCT bone assessment and personalized digital surgical plan',
      'Gentle placement of the biocompatible titanium fixture',
      'Healing phase for natural integration with jawbone',
      'Precision shade-matched ceramic crown attachment',
    ],
    benefits: [
      'Restores stable chewing force without affecting nearby teeth',
      'Helps maintain jawbone volume and facial profile',
      'Engineered as a long-term fixed replacement option',
    ],
    recommendedDoctorId: 'dr-marcus-chen',
    faq: [
      {
        question: 'How long does an implant take to complete?',
        answer: 'Healing typically takes 3 to 4 months before the final crown is fitted. Temporary tooth options are often available during healing.',
      },
    ],
  },
  {
    id: 'braces-orthodontics',
    name: 'Braces and Orthodontics',
    category: 'Orthodontics',
    shortDescription:
      'Discreet clear aligners and modern ceramic or metal braces for balanced bites and aligned smiles at any age.',
    fullDescription:
      'From teen bite correction to discreet adult aligners, our orthodontic care begins with digital optical scanning—no messy trays—and maps every movement stage clearly so you know what to expect before beginning.',
    duration: '12 – 24 months plan',
    demoPriceRange: '$3,400 – $5,200 (demo)',
    iconKey: 'braces',
    accentTone: 'sky',
    featured: false,
    steps: [
      'Orthodontic consultation, facial profile review, and 3D digital scan',
      'Custom alignment plan comparing clear aligners and bracket options',
      'Gentle scheduled progress checks every 6 to 8 weeks',
      'Custom retainers to preserve your final smile alignment',
    ],
    benefits: [
      'Improves bite comfort and reduces uneven tooth wear',
      'Straight teeth are easier to brush and floss effectively',
      'Low-profile ceramic and removable aligner choices available',
    ],
    recommendedDoctorId: 'dr-priya-nair',
    faq: [
      {
        question: 'Can adults get clear aligners or braces?',
        answer: 'Yes. Nearly half of modern orthodontic patients are adults choosing discreet aligners or low-profile ceramic brackets.',
      },
    ],
  },
  {
    id: 'tooth-extraction',
    name: 'Tooth Extraction',
    category: 'Surgical',
    shortDescription:
      'Careful simple and wisdom tooth extractions performed gently with clear recovery support and follow-up.',
    fullDescription:
      'When a tooth is severely fractured, impacted, or beyond safe restoration, we perform atraumatic extraction to protect surrounding bone and tissue. Every visit includes written aftercare instructions and a direct follow-up check.',
    duration: '45 – 60 min',
    demoPriceRange: '$180 – $450 (demo)',
    iconKey: 'extraction',
    accentTone: 'slate',
    featured: false,
    steps: [
      'Diagnostic X-ray review of roots and neighboring nerves',
      'Thorough local numbing and comfort verification',
      'Gentle tissue-sparing removal and optional socket preservation',
      'Clear gauze, diet, and healing guidance with next-day check-in',
    ],
    benefits: [
      'Resolves chronic pain, swelling, or crowding from impacted teeth',
      'Minimizes trauma to support smoother healing',
      'Includes replacement planning whenever desired',
    ],
    recommendedDoctorId: 'dr-marcus-chen',
    faq: [
      {
        question: 'How long is typical recovery after an extraction?',
        answer: 'Most simple extractions settle comfortably within 2 to 3 days, with wisdom teeth taking around 5 to 7 days of gentle care.',
      },
    ],
  },
  {
    id: 'pediatric-dentistry',
    name: 'Pediatric Dentistry',
    category: 'Pediatric',
    shortDescription:
      'Warm, reassuring dental visits designed for kids—from first tooth checkups to protective sealants and growth tracking.',
    fullDescription:
      'Positive early dental experiences shape lifelong oral health. Dr. Nair speaks in friendly, kid-safe language, introduces tools gently, and partners with parents on brushing habits, nutrition, and cavity prevention.',
    duration: '35 min',
    demoPriceRange: '$75 – $115 (demo)',
    iconKey: 'pediatric',
    accentTone: 'aqua',
    featured: false,
    steps: [
      'Calm welcome tour and tell-show-do introduction for kids',
      'Gentle tooth count, cleaning, and enamel check',
      'Protective fluoride or molar sealants when recommended',
      'Parent consultation on teething, brushing, and jaw growth',
    ],
    benefits: [
      'Builds confidence and removes fear around dental visits',
      'Protects developing permanent molars with simple sealants',
      'Monitors crowding and jaw development early',
    ],
    recommendedDoctorId: 'dr-priya-nair',
    faq: [
      {
        question: 'At what age should my child have their first dental visit?',
        answer: 'We recommend a gentle introductory visit around your child’s first birthday or within six months after the first tooth erupts.',
      },
    ],
  },
  {
    id: 'cosmetic-dentistry',
    name: 'Cosmetic Dentistry',
    category: 'Cosmetic',
    shortDescription:
      'Minimally invasive veneers, composite bonding, and smile contouring tailored to natural facial harmony.',
    fullDescription:
      'Great cosmetic dentistry looks effortless and authentic. Whether closing a small gap with direct bonding or designing ultra-thin porcelain veneers, we preview proportions carefully so your smile stays unmistakably yours.',
    duration: '60 – 90 min',
    demoPriceRange: '$350 – $1,250 / tooth (demo)',
    iconKey: 'cosmetic',
    image: CLINIC_IMAGES.smileCare,
    accentTone: 'teal',
    featured: true,
    steps: [
      'Portrait photography and candid conversation about smile goals',
      'Digital preview mock-up to refine shape, length, and shade',
      'Conservative enamel preparation with temporary preview phase if needed',
      'Artisanal ceramic bonding and natural bite polish',
    ],
    benefits: [
      'Repairs chips, uneven edges, gaps, and intrinsic discoloration',
      'Focuses on conservative enamel preservation',
      'Creates natural translucency matching adjacent teeth',
    ],
    recommendedDoctorId: 'dr-elena-vance',
    faq: [
      {
        question: 'Can I preview cosmetic changes before committing?',
        answer: 'Yes. We provide digital photo simulations and, for veneer plans, a temporary trial smile you can evaluate in natural light.',
      },
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'rev-1',
    patientName: 'Hannah Gallagher',
    roleOrContext: 'Sample Patient Review',
    treatment: 'General Checkup & Cleaning',
    rating: 5,
    dateLabel: 'November 2026',
    quote:
      'I used to put off dental visits for years out of anxiety. Dr. Vance walked through every photo on screen calmly and never pressured me into extras. The room felt quiet, bright, and genuinely welcoming.',
    outcome: 'Returned for regular 6-month preventive visits',
  },
  {
    id: 'rev-2',
    patientName: 'David Okafor',
    roleOrContext: 'Sample Patient Review',
    treatment: 'Dental Implants',
    rating: 5,
    dateLabel: 'October 2026',
    quote:
      'Dr. Chen explained the 3D scan step by step so I knew exactly what healing would look like. The placement appointment was smoother than I expected, and the finished crown matches my natural teeth seamlessly.',
    outcome: 'Completed single implant restoration comfortably',
  },
  {
    id: 'rev-3',
    patientName: 'Sofia Patel',
    roleOrContext: 'Sample Patient Review',
    treatment: 'Braces and Orthodontics',
    rating: 5,
    dateLabel: 'October 2026',
    quote:
      'My daughter was nervous about getting aligners, and Dr. Nair made her laugh within five minutes. Check-ins are always on time, and the digital progress scan kept her motivated all year.',
    outcome: 'Finished 14-month aligner plan ahead of schedule',
  },
  {
    id: 'rev-4',
    patientName: 'Robert Kowalski',
    roleOrContext: 'Sample Patient Review',
    treatment: 'Root Canal Treatment',
    rating: 5,
    dateLabel: 'September 2026',
    quote:
      'I came in with severe sensitivity expecting the worst. Dr. Chen checked in frequently during the procedure and explained every sound before starting. My tooth pain was completely gone that evening.',
    outcome: 'Saved natural molar without discomfort',
  },
  {
    id: 'rev-5',
    patientName: 'Mei-Ling Zhou',
    roleOrContext: 'Sample Patient Review',
    treatment: 'Teeth Whitening',
    rating: 5,
    dateLabel: 'August 2026',
    quote:
      'What I appreciated most was the restraint. They calibrated the whitening so my smile looked fresh and healthy for my wedding photos rather than overly bright, and I had zero lingering sensitivity.',
    outcome: 'Subtle, even three-shade brightening',
  },
  {
    id: 'rev-6',
    patientName: 'Daniela Morales',
    roleOrContext: 'Sample Patient Review',
    treatment: 'Pediatric Dentistry',
    rating: 5,
    dateLabel: 'July 2026',
    quote:
      'Our six-year-old now asks when we get to visit Dr. Nair again. The calm explanation of each tool turned what used to be a stressful afternoon into a genuinely easy family errand.',
    outcome: 'Stress-free first checkup and molar sealants',
  },
];

export const GENERAL_FAQS: FaqItem[] = [
  {
    id: 'faq-demo',
    question: 'Where are submitted appointments stored?',
    answer:
      'Appointments and contact inquiries are saved to a real Firebase Cloud Firestore database with Google Sign-In protecting personal information and preventing double-booking across devices.',
  },
  {
    id: 'faq-first-visit',
    question: 'What happens during a typical first visit at BrightSmile?',
    answer:
      'A first visit lasts about 45 to 60 minutes. It includes a conversation about your dental history, a full exam with digital imaging when needed, a gum health review, and a written treatment summary with clear fee estimates.',
  },
  {
    id: 'faq-anxiety',
    question: 'Do you accommodate patients with dental anxiety?',
    answer:
      'Yes. Patients can note comfort preferences in their booking message, request extra check-in pauses, review tools before treatment begins, and enjoy quiet rooms designed to feel calm rather than sterile.',
  },
  {
    id: 'faq-reschedule',
    question: 'Can I cancel or reschedule an appointment?',
    answer:
      'Yes. Signed-in patients can cancel any Pending or Confirmed appointment directly on the confirmation screen or in the My Appointments panel, which immediately frees the time slot for others.',
  },
  {
    id: 'faq-children',
    question: 'Do you treat both children and adults in the same clinic?',
    answer:
      'Yes. BrightSmile offers comprehensive family care under one roof—from gentle pediatric checkups and sealants to teen orthodontics, adult preventive cleanings, implants, and cosmetic restorations.',
  },
];
