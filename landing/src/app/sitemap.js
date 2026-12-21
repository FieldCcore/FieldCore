export default function sitemap() {
  const base = 'https://getfieldcore.com';
  const now = new Date();

  const publicRoutes = [
    { path: '/',                              priority: 1.0, changeFrequency: 'weekly'  },
    { path: '/platform',                      priority: 0.9, changeFrequency: 'monthly' },
    { path: '/solutions',                     priority: 0.9, changeFrequency: 'monthly' },
    { path: '/solutions/banking-wealth',      priority: 0.8, changeFrequency: 'monthly' },
    { path: '/solutions/healthcare',          priority: 0.8, changeFrequency: 'monthly' },
    { path: '/solutions/legal-corporate',     priority: 0.8, changeFrequency: 'monthly' },
    { path: '/solutions/critical-operations', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/implementation',                priority: 0.8, changeFrequency: 'monthly' },
    { path: '/pricing',                       priority: 0.8, changeFrequency: 'monthly' },
    { path: '/about',                         priority: 0.7, changeFrequency: 'monthly' },
    { path: '/faq',                           priority: 0.8, changeFrequency: 'monthly' },
    { path: '/developers',                    priority: 0.8, changeFrequency: 'monthly' },
    { path: '/security-trust',                priority: 0.8, changeFrequency: 'monthly' },
    { path: '/trust',                         priority: 0.7, changeFrequency: 'monthly' },
    { path: '/ai-data-use',                   priority: 0.7, changeFrequency: 'monthly' },
    { path: '/acceptable-use',                priority: 0.7, changeFrequency: 'monthly' },
    { path: '/security-reporting',            priority: 0.7, changeFrequency: 'monthly' },
    { path: '/contact',                       priority: 0.7, changeFrequency: 'yearly'  },
    { path: '/terms',                         priority: 0.4, changeFrequency: 'yearly'  },
    { path: '/privacy',                       priority: 0.4, changeFrequency: 'yearly'  },
  ];

  return publicRoutes.map(({ path, priority, changeFrequency }) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
}
