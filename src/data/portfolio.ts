export interface Experience {
  role: string; organization: string; dates: string; location: string;
  contributions: string[]; technologies: string[]; focus?: boolean;
}
export const experiences: Experience[] = [
  {
    role: 'Independent Web Developer', organization: 'Freelance', dates: 'October 2025 — Present', location: 'Remote',
    contributions: [
      'Develop and maintain production websites for international clients, including European clients, from responsive WordPress websites and landing pages to custom web solutions.',
      'Build custom functionality with PHP, JavaScript, ACF and AJAX. Connect REST APIs, webhooks, CRMs and third-party services to automated lead-capture and business workflows.',
      'Implement multilingual websites with English, Arabic (RTL), Russian and Czech content, with responsive interfaces across languages and devices.',
      'Configure GA4 and Google Tag Manager, including conversion tracking for forms, calls, email, WhatsApp and appointment interactions.',
      'Handle migrations, redesigns, hosting and ongoing technical support for production websites.',
    ],
    technologies: ['WordPress','PHP','JavaScript','HTML','CSS','ACF','REST APIs','Webhooks','GA4','GTM'],
  },
  {
    role: 'WordPress Developer', organization: 'ZeoMinds Pvt. Ltd.', dates: 'March 2025 — October 2025', location: 'Hyderabad',
    contributions: [
      'Developed responsive WordPress websites and landing pages using PHP, HTML, CSS and JavaScript.',
      'Customized themes, plugins and page-builder components to match website requirements.',
      'Implemented CRM integrations, contact forms and third-party services, with attention to user experience and responsive behavior.',
    ],
    technologies: ['WordPress','PHP','JavaScript','HTML','CSS','Elementor','CRM Integrations'],
  },
  {
    role: 'Associate', organization: 'Eternal (Zomato)', dates: 'August 2024 — March 2025', location: 'Hyderabad',
    contributions: [
      'Analyzed customer feedback and user behavior to identify recurring customer issues.',
      'Communicated insights to improve the product experience and support improvements to operational workflows.',
    ],
    technologies: ['Customer Experience','Product Insights','Data Analysis'], focus: true,
  },
];
export const skills = [
  { title: 'Frontend Development', icon: 'code', description: 'Responsive interfaces with HTML, CSS and JavaScript, alongside React and frontend UX.' },
  { title: 'WordPress & CMS', icon: 'cms', description: 'PHP, ACF, Elementor and WooCommerce. Custom themes and functionality that are easy to manage.' },
  { title: 'APIs & Integrations', icon: 'api', description: 'REST APIs, AJAX and webhooks connecting CRMs, third-party services and payment integrations.' },
  { title: 'Cloud & DevOps', icon: 'cloud', description: 'AWS, cloud hosting, Docker and Linux, with CI/CD and GitHub Actions for delivery workflows.' },
  { title: 'Databases', icon: 'database', description: 'Working with MySQL, PostgreSQL and MongoDB as part of web development projects.' },
  { title: 'Analytics & Optimization', icon: 'chart', description: 'GA4, Google Tag Manager, SEO, conversion tracking and website optimization.' },
  { title: 'Automation & Workflows', icon: 'workflow', description: 'Lead capture, contact forms and CRM automation that connect everyday business processes.' },
  { title: 'Development Tools', icon: 'tools', description: 'Git, GitHub, VS Code, Figma and Xcode, with debugging and practical development workflows.' },
] as const;
export const technologyGroups = [
  { name: 'Development & CMS', items: [
    ['WordPress','siWordpress'],['PHP','siPhp'],['HTML','siHtml5'],['CSS','siCss'],['JavaScript','siJavascript'],['React','siReact'],['Node.js','siNodedotjs'],['Express.js','siExpress'],['ACF',''],['Elementor','siElementor'],['WooCommerce','siWoocommerce'],['Shopify','siShopify'],
  ] },
  { name: 'Cloud & delivery', items: [
    ['AWS',''],['Docker','siDocker'],['Linux','siLinux'],['Git','siGit'],['GitHub','siGithub'],['GitHub Actions','siGithubactions'],
  ] },
  { name: 'Data & interfaces', items: [
    ['MySQL','siMysql'],['PostgreSQL','siPostgresql'],['MongoDB','siMongodb'],['REST APIs',''],
  ] },
  { name: 'Analytics & tools', items: [
    ['GA4','siGoogleanalytics'],['GTM','siGoogletagmanager'],['Figma','siFigma'],['VS Code',''],['Xcode','siXcode'],
  ] },
] as const;
export interface Project {
  number: string; title: string; category: string; description: string; technologies: string[];
  art: 'healthcare' | 'cloud' | 'deployment' | 'portfolio'; artTitle: string; artLabels: string[];
  links: { label: string; href: string }[]; note?: string;
}
export const projects: Project[] = [
  {
    number:'01', title:'International Healthcare Website Platform', category:'Client work · WordPress & integrations',
    description:'Production WordPress development across multilingual content, custom functionality, CRM integrations and lead automation, with analytics and conversion tracking.',
    technologies:['WordPress','PHP','ACF','JavaScript','Polylang','GA4','GTM'], art:'healthcare',artTitle:'Across languages. Connected workflows.',artLabels:['Multilingual','Integrations','Analytics'],
    links:[],note:'Client details remain private.',
  },
  {
    number:'02',title:'SkySafe',category:'Cloud development · 2024',
    description:'An AWS-based file hosting project exploring how a web interface connects with cloud infrastructure.',
    technologies:['HTML','CSS','JavaScript','AWS','GitHub'],art:'cloud',artTitle:'Exploring the cloud.',artLabels:['Web interface','Cloud hosting'],
    links:[{label:'View repository',href:'https://github.com/harshvarddhantiwari/SkySafe'}],
  },
  {
    number:'03',title:'Web App Deployment & Hosting Model',category:'Frontend & deployment · 2024',
    description:'A responsive web interface for a hosting concept, published with GitHub and Netlify. A project focused on frontend structure, responsive design and static hosting.',
    technologies:['HTML','CSS','Netlify','GitHub'],art:'deployment',artTitle:'From source to the web.',artLabels:['GitHub','Static build','Netlify'],
    links:[{label:'Live website',href:'https://simple-loruki.netlify.app/'},{label:'View repository',href:'https://github.com/harshvarddhantiwari/Loruki'}],
  },
  {
    number:'04',title:'Personal Portfolio Website',category:'Personal website · 2023',
    description:'My earlier portfolio, built with HTML, Markdown and Jekyll, maintained through Git and hosted on GitHub Pages with a custom domain.',
    technologies:['HTML','Markdown','Jekyll','Git','GitHub'],art:'portfolio',artTitle:'A place on the internet.',artLabels:['Writing','Projects','Personal'],
    links:[{label:'View source',href:'https://github.com/harshvarddhantiwari/harshvarddhantiwari.github.io'}],
  },
];
export const navigation = [ ['home','Home'],['about','About'],['experience','Experience'],['skills','Skills'],['projects','Projects'],['contact','Contact'] ] as const;
