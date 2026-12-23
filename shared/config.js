(function initWebEraConfig(root) {
  'use strict';

  const ALLOWED_GRID_COLUMNS = Object.freeze(['auto', '4', '5', '6']);
  const ALLOWED_THEME_MODES = Object.freeze(['light', 'dark', 'auto']);
  const VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
  const CONTROL_CHARS_RE = /[\u0000-\u001f\u007f]/g;
  const MAX_STRING_SETTING_LEN = 300;
  const MAX_MUTED_KEYWORDS = 25;
  const MAX_KEYWORD_LEN = 40;
  const FACEBOOK_HOSTNAMES = Object.freeze(['www.facebook.com', 'web.facebook.com']);

  const OLD_REDDIT_EXCLUDED_PREFIXES = Object.freeze([
    '/login',
    '/register',
    '/account',
    '/media',
    '/gallery',
    '/poll',
    '/chat',
    '/settings',
    '/appeals',
    '/rpan',
    '/submit',
    '/notifications',
    '/message/compose',
    '/avatar',
    '/prefs',
  ]);

  const YOUTUBE_BOOLEAN_KEYS = Object.freeze([
    'enabled',
    'sharpCorners',
    'compactGrid',
    'hideShorts',
    'hideModernClutter',
    'redSubscribe',
    'classicPlayer',
    'disableAmbient',
    'classicTagline',
    'restoreDislikes',
  ]);

  const YOUTUBE_DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    era: '2013',
    themeMode: 'light',
    sharpCorners: true,
    compactGrid: true,
    gridColumns: '5',
    hideShorts: true,
    hideModernClutter: true,
    redSubscribe: true,
    classicPlayer: true,
    disableAmbient: true,
    classicTagline: true,
    restoreDislikes: true,
  });

  const YOUTUBE_ERA_PRESETS = Object.freeze({
    modern: Object.freeze({
      enabled: true,
      era: 'modern',
      themeMode: 'auto',
      sharpCorners: false,
      compactGrid: false,
      gridColumns: 'auto',
      hideShorts: false,
      hideModernClutter: false,
      redSubscribe: false,
      classicPlayer: false,
      disableAmbient: false,
      classicTagline: false,
      restoreDislikes: false,
    }),
    '2009': Object.freeze({
      enabled: true,
      era: '2009',
      themeMode: 'light',
      sharpCorners: true,
      compactGrid: true,
      gridColumns: '5',
      hideShorts: true,
      hideModernClutter: true,
      redSubscribe: true,
      classicPlayer: true,
      disableAmbient: true,
      classicTagline: true,
      restoreDislikes: true,
    }),
    '2013': Object.freeze({
      enabled: true,
      era: '2013',
      themeMode: 'light',
      sharpCorners: true,
      compactGrid: true,
      gridColumns: '5',
      hideShorts: true,
      hideModernClutter: true,
      redSubscribe: true,
      classicPlayer: true,
      disableAmbient: true,
      classicTagline: false,
      restoreDislikes: true,
    }),
    '2016': Object.freeze({
      enabled: true,
      era: '2016',
      themeMode: 'auto',
      sharpCorners: true,
      compactGrid: true,
      gridColumns: '4',
      hideShorts: true,
      hideModernClutter: true,
      redSubscribe: true,
      classicPlayer: true,
      disableAmbient: true,
      classicTagline: false,
      restoreDislikes: true,
    }),
  });

  const REDDIT_BOOLEAN_KEYS = Object.freeze([
    'enabled',
    'redirectOldReddit',
    'hideLeftSidebar',
    'compactPosts',
    'hideModernClutter',
    'sharpCorners',
    'classicLinks',
  ]);

  const REDDIT_DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    era: '2008',
    themeMode: 'light',
    redirectOldReddit: false,
    hideLeftSidebar: true,
    compactPosts: true,
    hideModernClutter: true,
    sharpCorners: true,
    classicLinks: true,
  });

  const REDDIT_ERA_PRESETS = Object.freeze({
    '2008': Object.freeze({
      enabled: true,
      era: '2008',
      themeMode: 'light',
      redirectOldReddit: false,
      hideLeftSidebar: true,
      compactPosts: true,
      hideModernClutter: true,
      sharpCorners: true,
      classicLinks: true,
    }),
    '2013': Object.freeze({
      enabled: true,
      era: '2013',
      themeMode: 'light',
      redirectOldReddit: false,
      hideLeftSidebar: true,
      compactPosts: true,
      hideModernClutter: true,
      sharpCorners: true,
      classicLinks: true,
    }),
    modern: Object.freeze({
      enabled: true,
      era: 'modern',
      themeMode: 'auto',
      redirectOldReddit: false,
      hideLeftSidebar: false,
      compactPosts: false,
      hideModernClutter: false,
      sharpCorners: false,
      classicLinks: false,
    }),
  });

  const TWITTER_BOOLEAN_KEYS = Object.freeze([
    'enabled',
    'chronologicalFeed',
    'hidePromoted',
    'squareAvatars',
    'classicFonts',
    'classicBlue',
    'sharpCorners',
    'hideModernClutter',
  ]);

  const TWITTER_STRING_KEYS = Object.freeze(['mutedKeywords']);

  const TWITTER_DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    era: '2009',
    themeMode: 'light',
    chronologicalFeed: true,
    hidePromoted: true,
    squareAvatars: true,
    classicFonts: true,
    classicBlue: true,
    sharpCorners: true,
    hideModernClutter: true,
    mutedKeywords: '',
  });

  const TWITTER_ERA_PRESETS = Object.freeze({
    '2009': Object.freeze({
      enabled: true,
      era: '2009',
      themeMode: 'light',
      chronologicalFeed: true,
      hidePromoted: true,
      squareAvatars: true,
      classicFonts: true,
      classicBlue: true,
      sharpCorners: true,
      hideModernClutter: true,
      mutedKeywords: '',
    }),
    '2013': Object.freeze({
      enabled: true,
      era: '2013',
      themeMode: 'light',
      chronologicalFeed: true,
      hidePromoted: true,
      squareAvatars: true,
      classicFonts: true,
      classicBlue: true,
      sharpCorners: true,
      hideModernClutter: true,
      mutedKeywords: '',
    }),
    modern: Object.freeze({
      enabled: true,
      era: 'modern',
      themeMode: 'auto',
      chronologicalFeed: false,
      hidePromoted: false,
      squareAvatars: false,
      classicFonts: false,
      classicBlue: false,
      sharpCorners: false,
      hideModernClutter: false,
      mutedKeywords: '',
    }),
  });

  const FACEBOOK_BOOLEAN_KEYS = Object.freeze([
    'enabled',
    'chronologicalFeed',
    'hideSuggested',
    'classicHeader',
    'classicFonts',
    'sharpCorners',
    'compactFeed',
    'hideModernClutter',
  ]);

  const FACEBOOK_STRING_KEYS = Object.freeze(['mutedKeywords']);

  const FACEBOOK_DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    era: '2008',
    themeMode: 'light',
    chronologicalFeed: true,
    hideSuggested: true,
    classicHeader: true,
    classicFonts: true,
    sharpCorners: true,
    compactFeed: true,
    hideModernClutter: true,
    mutedKeywords: '',
  });

  const FACEBOOK_ERA_PRESETS = Object.freeze({
    '2008': Object.freeze({
      enabled: true,
      era: '2008',
      themeMode: 'light',
      chronologicalFeed: true,
      hideSuggested: true,
      classicHeader: true,
      classicFonts: true,
      sharpCorners: true,
      compactFeed: true,
      hideModernClutter: true,
      mutedKeywords: '',
    }),
    modern: Object.freeze({
      enabled: true,
      era: 'modern',
      themeMode: 'auto',
      chronologicalFeed: false,
      hideSuggested: false,
      classicHeader: false,
      classicFonts: false,
      sharpCorners: false,
      compactFeed: false,
      hideModernClutter: false,
      mutedKeywords: '',
    }),
  });

  const GITHUB_BOOLEAN_KEYS = Object.freeze([
    'enabled',
    'sharpCorners',
    'classicFonts',
    'classicLinks',
    'hideModernClutter',
  ]);

  const GITHUB_DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    era: '2008',
    themeMode: 'light',
    sharpCorners: true,
    classicFonts: true,
    classicLinks: true,
    hideModernClutter: true,
  });

  const GITHUB_ERA_PRESETS = Object.freeze({
    '2008': Object.freeze({
      enabled: true,
      era: '2008',
      themeMode: 'light',
      sharpCorners: true,
      classicFonts: true,
      classicLinks: true,
      hideModernClutter: true,
    }),
    '2013': Object.freeze({
      enabled: true,
      era: '2013',
      themeMode: 'light',
      sharpCorners: true,
      classicFonts: true,
      classicLinks: true,
      hideModernClutter: true,
    }),
    modern: Object.freeze({
      enabled: true,
      era: 'modern',
      themeMode: 'auto',
      sharpCorners: false,
      classicFonts: false,
      classicLinks: false,
      hideModernClutter: false,
    }),
  });

  const SO_BOOLEAN_KEYS = Object.freeze([
    'enabled',
    'hideLeftSidebar',
    'sharpCorners',
    'classicFonts',
    'classicTags',
    'hideModernClutter',
  ]);

  const SO_DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    era: '2008',
    themeMode: 'light',
    hideLeftSidebar: true,
    sharpCorners: true,
    classicFonts: true,
    classicTags: true,
    hideModernClutter: true,
  });

  const SO_ERA_PRESETS = Object.freeze({
    '2008': SO_DEFAULT_SETTINGS,
    modern: Object.freeze({
      enabled: true,
      era: 'modern',
      themeMode: 'auto',
      hideLeftSidebar: false,
      sharpCorners: false,
      classicFonts: false,
      classicTags: false,
      hideModernClutter: false,
    }),
  });

  const ARS_BOOLEAN_KEYS = Object.freeze([
    'enabled',
    'sharpCorners',
    'classicFonts',
    'compactLayout',
    'hideModernClutter',
  ]);

  const ARS_DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    era: '2008',
    themeMode: 'light',
    sharpCorners: true,
    classicFonts: true,
    compactLayout: true,
    hideModernClutter: true,
  });

  const ARS_ERA_PRESETS = Object.freeze({
    '2008': ARS_DEFAULT_SETTINGS,
    modern: Object.freeze({
      enabled: true,
      era: 'modern',
      themeMode: 'auto',
      sharpCorners: false,
      classicFonts: false,
      compactLayout: false,
      hideModernClutter: false,
    }),
  });

  const LH_BOOLEAN_KEYS = Object.freeze([
    'enabled',
    'sharpCorners',
    'classicFonts',
    'compactLayout',
    'hideModernClutter',
  ]);

  const LH_DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    era: '2005',
    themeMode: 'light',
    sharpCorners: true,
    classicFonts: true,
    compactLayout: true,
    hideModernClutter: true,
  });

  const LH_ERA_PRESETS = Object.freeze({
    '2005': LH_DEFAULT_SETTINGS,
    modern: Object.freeze({
      enabled: true,
      era: 'modern',
      themeMode: 'auto',
      sharpCorners: false,
      classicFonts: false,
      compactLayout: false,
      hideModernClutter: false,
    }),
  });

  const XDA_BOOLEAN_KEYS = Object.freeze([
    'enabled',
    'sharpCorners',
    'classicFonts',
    'compactThreads',
    'hideModernClutter',
  ]);

  const XDA_DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    era: '2003',
    themeMode: 'light',
    sharpCorners: true,
    classicFonts: true,
    compactThreads: true,
    hideModernClutter: true,
  });

  const XDA_ERA_PRESETS = Object.freeze({
    '2003': XDA_DEFAULT_SETTINGS,
    modern: Object.freeze({
      enabled: true,
      era: 'modern',
      themeMode: 'auto',
      sharpCorners: false,
      classicFonts: false,
      compactThreads: false,
      hideModernClutter: false,
    }),
  });

  const HN_BOOLEAN_KEYS = Object.freeze([
    'enabled',
    'sharpCorners',
    'classicFonts',
    'classicLinks',
  ]);

  const HN_DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    era: '2007',
    themeMode: 'light',
    sharpCorners: true,
    classicFonts: true,
    classicLinks: true,
  });

  const HN_ERA_PRESETS = Object.freeze({
    '2007': HN_DEFAULT_SETTINGS,
    modern: Object.freeze({
      enabled: true,
      era: 'modern',
      themeMode: 'auto',
      sharpCorners: false,
      classicFonts: false,
      classicLinks: false,
    }),
  });

  const SITE_REGISTRY = Object.freeze({
    youtube: Object.freeze({
      id: 'youtube',
      name: 'YouTube',
      shortName: 'YouTube',
      hostnames: Object.freeze(['www.youtube.com']),
      sampleUrl: 'www.youtube.com',
      eras: Object.freeze([
        Object.freeze({
          id: '2009',
          badge: '09',
          label: '2009 Classic',
          subtitle: 'Arial • Blue links • Boxed',
        }),
        Object.freeze({
          id: '2013',
          badge: '13',
          label: '2013 Hitchhiker',
          subtitle: 'Arial • White cards on gray',
        }),
        Object.freeze({
          id: '2016',
          badge: '16',
          label: '2016 Classic',
          subtitle: 'Roboto • Sharp full-width',
        }),
        Object.freeze({
          id: 'modern',
          badge: 'Now',
          label: 'Modern (Off)',
          subtitle: 'Stock YouTube',
        }),
      ]),
      allowedEras: Object.freeze(['modern', '2009', '2013', '2016']),
      allowedGridColumns: ALLOWED_GRID_COLUMNS,
      allowedThemeModes: ALLOWED_THEME_MODES,
      booleanKeys: YOUTUBE_BOOLEAN_KEYS,
      attributeMap: Object.freeze({
        sharpCorners: 'data-webera-sharp-corners',
        compactGrid: 'data-webera-compact-grid',
        hideShorts: 'data-webera-hide-shorts',
        hideModernClutter: 'data-webera-hide-clutter',
        redSubscribe: 'data-webera-red-subscribe',
        classicPlayer: 'data-webera-classic-player',
        disableAmbient: 'data-webera-disable-ambient',
        restoreDislikes: 'data-webera-restore-dislikes',
      }),
      settingOptions: Object.freeze([
        Object.freeze({
          key: 'restoreDislikes',
          type: 'checkbox',
          label: 'Restore dislike counts',
          hint: 'Counts & classic like/dislike bar',
        }),
        Object.freeze({
          key: 'hideModernClutter',
          type: 'checkbox',
          label: 'Remove post-era features',
          hint: 'Hides Premium logo, chips & Clip/Ask',
        }),
        Object.freeze({
          key: 'hideShorts',
          type: 'checkbox',
          label: 'Hide Shorts',
          hint: 'Removes shelves & Shorts tab',
        }),
        Object.freeze({
          key: 'sharpCorners',
          type: 'checkbox',
          label: 'Sharp corners',
          hint: 'Square edges on 16:9 thumbnails',
        }),
        Object.freeze({
          key: 'compactGrid',
          type: 'checkbox',
          label: 'Compact video grid',
          hint: 'Fit more videos per row',
        }),
        Object.freeze({
          key: 'gridColumns',
          type: 'select',
          label: 'Videos per row',
          hint: 'Used when compact grid is on',
          dependsOn: 'compactGrid',
          choices: Object.freeze([
            Object.freeze({ value: 'auto', label: 'Auto' }),
            Object.freeze({ value: '4', label: '4' }),
            Object.freeze({ value: '5', label: '5' }),
            Object.freeze({ value: '6', label: '6' }),
          ]),
        }),
        Object.freeze({
          key: 'redSubscribe',
          type: 'checkbox',
          label: 'Classic red Subscribe',
          hint: 'Restores #CC181E button',
        }),
        Object.freeze({
          key: 'classicPlayer',
          type: 'checkbox',
          label: 'Classic player bar',
          hint: 'Era player skin, hides PiP & miniplayer',
        }),
        Object.freeze({
          key: 'disableAmbient',
          type: 'checkbox',
          label: 'Disable ambient glow',
          hint: 'Cleaner border around player',
        }),
        Object.freeze({
          key: 'classicTagline',
          type: 'checkbox',
          label: 'Classic logo tagline',
          hint: 'Shows “Broadcast Yourself”',
        }),
      ]),
      defaultSettings: YOUTUBE_DEFAULT_SETTINGS,
      eraPresets: YOUTUBE_ERA_PRESETS,
    }),
    reddit: Object.freeze({
      id: 'reddit',
      name: 'Reddit',
      shortName: 'Reddit',
      hostnames: Object.freeze(['www.reddit.com', 'old.reddit.com']),
      sampleUrl: 'www.reddit.com',
      eras: Object.freeze([
        Object.freeze({
          id: '2008',
          badge: '08',
          label: '2008 Classic',
          subtitle: 'Verdana • Compact thumbs',
        }),
        Object.freeze({
          id: '2013',
          badge: '13',
          label: '2013 Classic',
          subtitle: 'Classic tabs • Flat rows',
        }),
        Object.freeze({
          id: 'modern',
          badge: 'Now',
          label: 'Modern (Off)',
          subtitle: 'Stock Reddit',
        }),
      ]),
      allowedEras: Object.freeze(['modern', '2008', '2013']),
      allowedThemeModes: ALLOWED_THEME_MODES,
      booleanKeys: REDDIT_BOOLEAN_KEYS,
      attributeMap: Object.freeze({
        hideLeftSidebar: 'data-webera-hide-left-sidebar',
        compactPosts: 'data-webera-compact-posts',
        hideModernClutter: 'data-webera-hide-clutter',
        sharpCorners: 'data-webera-sharp-corners',
        classicLinks: 'data-webera-classic-links',
      }),
      settingOptions: Object.freeze([
        Object.freeze({
          key: 'redirectOldReddit',
          type: 'checkbox',
          label: 'Use real old.reddit.com',
          hint: 'Redirects safely (skips login & media)',
        }),
        Object.freeze({
          key: 'hideLeftSidebar',
          type: 'checkbox',
          label: 'Hide modern left sidebar',
          hint: 'Uses full width with right sidebar',
        }),
        Object.freeze({
          key: 'compactPosts',
          type: 'checkbox',
          label: 'Compact post list',
          hint: 'Denser rows & small feed thumbnails',
        }),
        Object.freeze({
          key: 'classicLinks',
          type: 'checkbox',
          label: 'Classic blue/purple links',
          hint: 'Old-school visited post colors',
        }),
        Object.freeze({
          key: 'sharpCorners',
          type: 'checkbox',
          label: 'Sharp corners',
          hint: 'Removes rounded pills & cards',
        }),
        Object.freeze({
          key: 'hideModernClutter',
          type: 'checkbox',
          label: 'Remove modern clutter',
          hint: 'Hides ads, chat, awards & get-app',
        }),
      ]),
      defaultSettings: REDDIT_DEFAULT_SETTINGS,
      eraPresets: REDDIT_ERA_PRESETS,
    }),
    twitter: Object.freeze({
      id: 'twitter',
      name: 'X / Twitter',
      shortName: 'X/Twit',
      hostnames: Object.freeze([
        'x.com',
        'www.x.com',
        'twitter.com',
        'www.twitter.com',
      ]),
      sampleUrl: 'x.com',
      eras: Object.freeze([
        Object.freeze({
          id: '2009',
          badge: '09',
          label: '2009 Classic',
          subtitle: 'Sky blue • Update • Star',
        }),
        Object.freeze({
          id: '2013',
          badge: '13',
          label: '2013 Classic',
          subtitle: 'Flat gray • Tweet • Star',
        }),
        Object.freeze({
          id: 'modern',
          badge: 'Now',
          label: 'Modern (Off)',
          subtitle: 'Stock X',
        }),
      ]),
      allowedEras: Object.freeze(['modern', '2009', '2013']),
      allowedThemeModes: ALLOWED_THEME_MODES,
      booleanKeys: TWITTER_BOOLEAN_KEYS,
      stringKeys: TWITTER_STRING_KEYS,
      attributeMap: Object.freeze({
        squareAvatars: 'data-webera-square-avatars',
        classicFonts: 'data-webera-classic-fonts',
        classicBlue: 'data-webera-classic-blue',
        sharpCorners: 'data-webera-sharp-corners',
        hideModernClutter: 'data-webera-hide-clutter',
      }),
      settingOptions: Object.freeze([
        Object.freeze({
          key: 'chronologicalFeed',
          type: 'checkbox',
          label: 'Following feed (chronological)',
          hint: 'Auto-switches off “For you” on Home',
        }),
        Object.freeze({
          key: 'hidePromoted',
          type: 'checkbox',
          label: 'Hide ads & promoted tweets',
          hint: 'Removes Ad/Promoted timeline rows',
        }),
        Object.freeze({
          key: 'mutedKeywords',
          type: 'text',
          label: 'Mute keywords',
          hint: 'Comma-separated words to hide',
          placeholder: 'e.g. crypto, giveaway, spoiler',
        }),
        Object.freeze({
          key: 'squareAvatars',
          type: 'checkbox',
          label: 'Square profile photos',
          hint: 'Classic 4px rounded avatars',
        }),
        Object.freeze({
          key: 'classicBlue',
          type: 'checkbox',
          label: 'Classic Twitter wordmark & blue',
          hint: 'Replaces X badge when matched',
        }),
        Object.freeze({
          key: 'classicFonts',
          type: 'checkbox',
          label: 'Classic fonts',
          hint: 'Lucida Grande (09) / Helvetica (13)',
        }),
        Object.freeze({
          key: 'sharpCorners',
          type: 'checkbox',
          label: 'Sharp corners',
          hint: 'Crisp cards, buttons & menus',
        }),
        Object.freeze({
          key: 'hideModernClutter',
          type: 'checkbox',
          label: 'Hide Grok, Premium & Views',
          hint: 'Removes post-era X extras',
        }),
      ]),
      defaultSettings: TWITTER_DEFAULT_SETTINGS,
      eraPresets: TWITTER_ERA_PRESETS,
    }),
    facebook: Object.freeze({
      id: 'facebook',
      name: 'Facebook',
      shortName: 'FB',
      hostnames: FACEBOOK_HOSTNAMES,
      sampleUrl: 'www.facebook.com',
      eras: Object.freeze([
        Object.freeze({
          id: '2008',
          badge: '08',
          label: '2008–09 Classic',
          subtitle: 'Blue bar • Lucida • Wall',
        }),
        Object.freeze({
          id: 'modern',
          badge: 'Now',
          label: 'Modern (Off)',
          subtitle: 'Stock Facebook',
        }),
      ]),
      allowedEras: Object.freeze(['modern', '2008']),
      allowedThemeModes: ALLOWED_THEME_MODES,
      booleanKeys: FACEBOOK_BOOLEAN_KEYS,
      stringKeys: FACEBOOK_STRING_KEYS,
      attributeMap: Object.freeze({
        classicHeader: 'data-webera-classic-header',
        classicFonts: 'data-webera-classic-fonts',
        sharpCorners: 'data-webera-sharp-corners',
        compactFeed: 'data-webera-compact-feed',
        hideModernClutter: 'data-webera-hide-clutter',
      }),
      settingOptions: Object.freeze([
        Object.freeze({
          key: 'chronologicalFeed',
          type: 'checkbox',
          label: 'Friends feed (chronological)',
          hint: 'Opens ?filter=friends&sk=h_chr on /',
        }),
        Object.freeze({
          key: 'hideSuggested',
          type: 'checkbox',
          label: 'Hide Suggested & Sponsored',
          hint: 'Removes Reels, PYMK & ad units',
        }),
        Object.freeze({
          key: 'mutedKeywords',
          type: 'text',
          label: 'Mute keywords',
          hint: 'Comma-separated words to hide',
          placeholder: 'e.g. reels, sponsored, spoiler',
        }),
        Object.freeze({
          key: 'classicHeader',
          type: 'checkbox',
          label: 'Classic #3B5998 blue header',
          hint: 'Restores 2008–09 navy top bar',
        }),
        Object.freeze({
          key: 'classicFonts',
          type: 'checkbox',
          label: 'Classic Lucida Grande font',
          hint: 'Era Wall & comment typography',
        }),
        Object.freeze({
          key: 'compactFeed',
          type: 'checkbox',
          label: 'Compact Wall spacing',
          hint: 'Tighter post gaps & text scale',
        }),
        Object.freeze({
          key: 'sharpCorners',
          type: 'checkbox',
          label: 'Sharp 2px corners',
          hint: 'Crisp cards, buttons & dialogs',
        }),
        Object.freeze({
          key: 'hideModernClutter',
          type: 'checkbox',
          label: 'Hide Reels & Meta AI links',
          hint: 'Removes post-era shortcuts',
        }),
      ]),
      defaultSettings: FACEBOOK_DEFAULT_SETTINGS,
      eraPresets: FACEBOOK_ERA_PRESETS,
    }),
    github: Object.freeze({
      id: 'github',
      name: 'GitHub',
      shortName: 'GitHub',
      hostnames: Object.freeze(['github.com']),
      sampleUrl: 'github.com',
      eras: Object.freeze([
        Object.freeze({
          id: '2008',
          badge: '08',
          label: '2008 Classic',
          subtitle: 'Helvetica • #4183C4 • Boxed',
        }),
        Object.freeze({
          id: '2013',
          badge: '13',
          label: '2013 Classic',
          subtitle: 'Clean flat • Classic repo bar',
        }),
        Object.freeze({
          id: 'modern',
          badge: 'Now',
          label: 'Modern (Off)',
          subtitle: 'Stock GitHub',
        }),
      ]),
      allowedEras: Object.freeze(['modern', '2008', '2013']),
      allowedThemeModes: ALLOWED_THEME_MODES,
      booleanKeys: GITHUB_BOOLEAN_KEYS,
      attributeMap: Object.freeze({
        sharpCorners: 'data-webera-sharp-corners',
        classicFonts: 'data-webera-classic-fonts',
        classicLinks: 'data-webera-classic-links',
        hideModernClutter: 'data-webera-hide-clutter',
      }),
      settingOptions: Object.freeze([
        Object.freeze({
          key: 'classicFonts',
          type: 'checkbox',
          label: 'Classic fonts',
          hint: 'Helvetica UI & Monaco/Consolas code',
        }),
        Object.freeze({
          key: 'classicLinks',
          type: 'checkbox',
          label: 'Classic GitHub blue links',
          hint: 'Restores #4183C4 link color',
        }),
        Object.freeze({
          key: 'sharpCorners',
          type: 'checkbox',
          label: 'Sharp corners',
          hint: 'Removes rounded modern cards',
        }),
        Object.freeze({
          key: 'hideModernClutter',
          type: 'checkbox',
          label: 'Hide AI & promo banners',
          hint: 'Hides Copilot prompts & notices',
        }),
      ]),
      defaultSettings: GITHUB_DEFAULT_SETTINGS,
      eraPresets: GITHUB_ERA_PRESETS,
    }),
    stackoverflow: Object.freeze({
      id: 'stackoverflow',
      name: 'Stack Overflow',
      shortName: 'Stack OV',
      hostnames: Object.freeze(['stackoverflow.com']),
      sampleUrl: 'stackoverflow.com',
      eras: Object.freeze([
        Object.freeze({
          id: '2008',
          badge: '08',
          label: '2008 Classic',
          subtitle: 'Arial • No left sidebar • Tags',
        }),
        Object.freeze({
          id: 'modern',
          badge: 'Now',
          label: 'Modern (Off)',
          subtitle: 'Stock Stack Overflow',
        }),
      ]),
      allowedEras: Object.freeze(['modern', '2008']),
      allowedThemeModes: ALLOWED_THEME_MODES,
      booleanKeys: SO_BOOLEAN_KEYS,
      attributeMap: Object.freeze({
        hideLeftSidebar: 'data-webera-hide-left-sidebar',
        sharpCorners: 'data-webera-sharp-corners',
        classicFonts: 'data-webera-classic-fonts',
        classicTags: 'data-webera-classic-tags',
        hideModernClutter: 'data-webera-hide-clutter',
      }),
      settingOptions: Object.freeze([
        Object.freeze({
          key: 'hideLeftSidebar',
          type: 'checkbox',
          label: 'Hide left sidebar',
          hint: 'Pre-2018 centered Q&A layout',
        }),
        Object.freeze({
          key: 'classicFonts',
          type: 'checkbox',
          label: 'Classic Arial fonts',
          hint: 'Restores 2008 typography',
        }),
        Object.freeze({
          key: 'classicTags',
          type: 'checkbox',
          label: 'Classic blue tags & links',
          hint: 'Square #E1ECF4 tag boxes',
        }),
        Object.freeze({
          key: 'sharpCorners',
          type: 'checkbox',
          label: 'Sharp corners',
          hint: 'Square buttons, tags & cards',
        }),
        Object.freeze({
          key: 'hideModernClutter',
          type: 'checkbox',
          label: 'Hide promos & OverflowAI',
          hint: 'Removes banners & sidebar promos',
        }),
      ]),
      defaultSettings: SO_DEFAULT_SETTINGS,
      eraPresets: SO_ERA_PRESETS,
    }),
    arstechnica: Object.freeze({
      id: 'arstechnica',
      name: 'Ars Technica',
      shortName: 'Ars Tech',
      hostnames: Object.freeze(['arstechnica.com', 'www.arstechnica.com']),
      sampleUrl: 'arstechnica.com',
      eras: Object.freeze([
        Object.freeze({
          id: '2008',
          badge: '08',
          label: '1998–2008 Classic',
          subtitle: 'Georgia serif • Orange bar',
        }),
        Object.freeze({
          id: 'modern',
          badge: 'Now',
          label: 'Modern (Off)',
          subtitle: 'Stock Ars Technica',
        }),
      ]),
      allowedEras: Object.freeze(['modern', '2008']),
      allowedThemeModes: ALLOWED_THEME_MODES,
      booleanKeys: ARS_BOOLEAN_KEYS,
      attributeMap: Object.freeze({
        sharpCorners: 'data-webera-sharp-corners',
        classicFonts: 'data-webera-classic-fonts',
        compactLayout: 'data-webera-compact-layout',
        hideModernClutter: 'data-webera-hide-clutter',
      }),
      settingOptions: Object.freeze([
        Object.freeze({
          key: 'classicFonts',
          type: 'checkbox',
          label: 'Classic editorial fonts',
          hint: 'Georgia headlines & Helvetica body',
        }),
        Object.freeze({
          key: 'compactLayout',
          type: 'checkbox',
          label: 'Centered classic column',
          hint: 'Boxed 1020px reading width',
        }),
        Object.freeze({
          key: 'sharpCorners',
          type: 'checkbox',
          label: 'Sharp corners',
          hint: 'Crisp rectangular cards & images',
        }),
        Object.freeze({
          key: 'hideModernClutter',
          type: 'checkbox',
          label: 'Hide ads & newsletters',
          hint: 'Removes promo & signup boxes',
        }),
      ]),
      defaultSettings: ARS_DEFAULT_SETTINGS,
      eraPresets: ARS_ERA_PRESETS,
    }),
    lifehacker: Object.freeze({
      id: 'lifehacker',
      name: 'Lifehacker',
      shortName: 'Lifehack',
      hostnames: Object.freeze(['lifehacker.com', 'www.lifehacker.com']),
      sampleUrl: 'lifehacker.com',
      eras: Object.freeze([
        Object.freeze({
          id: '2005',
          badge: '05',
          label: '2005–2008 Classic',
          subtitle: 'Green header • Boxed blog',
        }),
        Object.freeze({
          id: 'modern',
          badge: 'Now',
          label: 'Modern (Off)',
          subtitle: 'Stock Lifehacker',
        }),
      ]),
      allowedEras: Object.freeze(['modern', '2005']),
      allowedThemeModes: ALLOWED_THEME_MODES,
      booleanKeys: LH_BOOLEAN_KEYS,
      attributeMap: Object.freeze({
        sharpCorners: 'data-webera-sharp-corners',
        classicFonts: 'data-webera-classic-fonts',
        compactLayout: 'data-webera-compact-layout',
        hideModernClutter: 'data-webera-hide-clutter',
      }),
      settingOptions: Object.freeze([
        Object.freeze({
          key: 'classicFonts',
          type: 'checkbox',
          label: 'Classic Verdana font',
          hint: 'Early blog readability',
        }),
        Object.freeze({
          key: 'compactLayout',
          type: 'checkbox',
          label: 'Centered classic column',
          hint: '980px boxed article feed',
        }),
        Object.freeze({
          key: 'sharpCorners',
          type: 'checkbox',
          label: 'Sharp corners',
          hint: 'Crisp rectangular post boxes',
        }),
        Object.freeze({
          key: 'hideModernClutter',
          type: 'checkbox',
          label: 'Hide ads & newsletters',
          hint: 'Removes promo banners',
        }),
      ]),
      defaultSettings: LH_DEFAULT_SETTINGS,
      eraPresets: LH_ERA_PRESETS,
    }),
    xda: Object.freeze({
      id: 'xda',
      name: 'XDA Developers',
      shortName: 'XDA',
      hostnames: Object.freeze(['xdaforums.com', 'www.xdaforums.com']),
      sampleUrl: 'xdaforums.com',
      eras: Object.freeze([
        Object.freeze({
          id: '2003',
          badge: '03',
          label: '2003 vBulletin',
          subtitle: 'Steel blue & orange table',
        }),
        Object.freeze({
          id: 'modern',
          badge: 'Now',
          label: 'Modern (Off)',
          subtitle: 'Stock XDA Forums',
        }),
      ]),
      allowedEras: Object.freeze(['modern', '2003']),
      allowedThemeModes: ALLOWED_THEME_MODES,
      booleanKeys: XDA_BOOLEAN_KEYS,
      attributeMap: Object.freeze({
        sharpCorners: 'data-webera-sharp-corners',
        classicFonts: 'data-webera-classic-fonts',
        compactThreads: 'data-webera-compact-threads',
        hideModernClutter: 'data-webera-hide-clutter',
      }),
      settingOptions: Object.freeze([
        Object.freeze({
          key: 'classicFonts',
          type: 'checkbox',
          label: 'Classic vBulletin fonts',
          hint: 'Verdana / Tahoma forum style',
        }),
        Object.freeze({
          key: 'compactThreads',
          type: 'checkbox',
          label: 'Compact thread rows',
          hint: 'Dense alternating table layout',
        }),
        Object.freeze({
          key: 'sharpCorners',
          type: 'checkbox',
          label: 'Sharp corners',
          hint: 'Square forum boxes & avatars',
        }),
        Object.freeze({
          key: 'hideModernClutter',
          type: 'checkbox',
          label: 'Hide forum ad slots',
          hint: 'Cleaner classic browsing',
        }),
      ]),
      defaultSettings: XDA_DEFAULT_SETTINGS,
      eraPresets: XDA_ERA_PRESETS,
    }),
    hackernews: Object.freeze({
      id: 'hackernews',
      name: 'Hacker News',
      shortName: 'HN',
      hostnames: Object.freeze(['news.ycombinator.com']),
      sampleUrl: 'news.ycombinator.com',
      eras: Object.freeze([
        Object.freeze({
          id: '2007',
          badge: '07',
          label: '2007 Classic',
          subtitle: 'Timeless Verdana • Light/Dark',
        }),
        Object.freeze({
          id: 'modern',
          badge: 'Now',
          label: 'Modern (Off)',
          subtitle: 'Stock Hacker News',
        }),
      ]),
      allowedEras: Object.freeze(['modern', '2007']),
      allowedThemeModes: ALLOWED_THEME_MODES,
      booleanKeys: HN_BOOLEAN_KEYS,
      attributeMap: Object.freeze({
        sharpCorners: 'data-webera-sharp-corners',
        classicFonts: 'data-webera-classic-fonts',
        classicLinks: 'data-webera-classic-links',
      }),
      settingOptions: Object.freeze([
        Object.freeze({
          key: 'classicFonts',
          type: 'checkbox',
          label: 'Classic Verdana font',
          hint: 'Crisp 2007 typography',
        }),
        Object.freeze({
          key: 'classicLinks',
          type: 'checkbox',
          label: 'Classic black/gray links',
          hint: 'Clear visited story contrast',
        }),
        Object.freeze({
          key: 'sharpCorners',
          type: 'checkbox',
          label: 'Sharp corners',
          hint: 'Square input boxes & buttons',
        }),
      ]),
      defaultSettings: HN_DEFAULT_SETTINGS,
      eraPresets: HN_ERA_PRESETS,
    }),
  });

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function getSiteConfig(siteId) {
    if (typeof siteId !== 'string' || !hasOwn(SITE_REGISTRY, siteId)) {
      return null;
    }
    return SITE_REGISTRY[siteId];
  }

  function getAllSites() {
    return Object.values(SITE_REGISTRY);
  }

  function resolveSiteFromHostname(hostname) {
    if (typeof hostname !== 'string') {
      return null;
    }
    const normalized = hostname.trim().toLowerCase();
    if (!normalized) {
      return null;
    }

    const ids = Object.keys(SITE_REGISTRY);
    for (let i = 0; i < ids.length; i += 1) {
      const site = SITE_REGISTRY[ids[i]];
      if (site.hostnames.includes(normalized)) {
        return site;
      }
    }
    return null;
  }

  function getStorageKey(siteId) {
    const site = getSiteConfig(siteId);
    if (!site) {
      return null;
    }
    return 'webera_site_' + site.id;
  }

  function sanitizeSiteSettings(siteId, raw) {
    const site = getSiteConfig(siteId);
    if (!site) {
      return null;
    }

    const defaults = site.defaultSettings;
    const input =
      raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};

    const clean = Object.assign({}, defaults);

    if (
      hasOwn(input, 'era') &&
      typeof input.era === 'string' &&
      site.allowedEras.includes(input.era)
    ) {
      clean.era = input.era;
    }

    if (
      hasOwn(input, 'themeMode') &&
      typeof input.themeMode === 'string' &&
      site.allowedThemeModes.includes(input.themeMode)
    ) {
      clean.themeMode = input.themeMode;
    } else if (
      site.id === 'youtube' &&
      hasOwn(input, 'forceLight') &&
      typeof input.forceLight === 'boolean'
    ) {
      clean.themeMode = input.forceLight ? 'light' : 'auto';
    }

    if (
      site.allowedGridColumns &&
      hasOwn(input, 'gridColumns') &&
      typeof input.gridColumns === 'string' &&
      site.allowedGridColumns.includes(input.gridColumns)
    ) {
      clean.gridColumns = input.gridColumns;
    }

    const boolKeys = site.booleanKeys || [];
    for (let i = 0; i < boolKeys.length; i += 1) {
      const key = boolKeys[i];
      if (hasOwn(input, key) && typeof input[key] === 'boolean') {
        clean[key] = input[key];
      }
    }

    const stringKeys = site.stringKeys || [];
    for (let i = 0; i < stringKeys.length; i += 1) {
      const key = stringKeys[i];
      if (hasOwn(input, key) && typeof input[key] === 'string') {
        clean[key] = input[key]
          .replace(CONTROL_CHARS_RE, '')
          .trim()
          .slice(0, MAX_STRING_SETTING_LEN);
      }
    }

    return clean;
  }

  function getEraPreset(siteId, eraId) {
    const site = getSiteConfig(siteId);
    if (!site || typeof eraId !== 'string' || !hasOwn(site.eraPresets, eraId)) {
      return null;
    }
    return sanitizeSiteSettings(siteId, site.eraPresets[eraId]);
  }

  function isValidVideoId(videoId) {
    return typeof videoId === 'string' && VIDEO_ID_RE.test(videoId);
  }

  function parseMutedKeywords(raw) {
    if (typeof raw !== 'string') {
      return [];
    }
    const cleaned = raw
      .replace(CONTROL_CHARS_RE, '')
      .slice(0, MAX_STRING_SETTING_LEN);
    const parts = cleaned.split(',');
    const seen = new Set();
    const result = [];
    for (let i = 0; i < parts.length; i += 1) {
      const word = parts[i].trim().toLowerCase().slice(0, MAX_KEYWORD_LEN);
      if (!word || seen.has(word)) {
        continue;
      }
      seen.add(word);
      result.push(word);
      if (result.length >= MAX_MUTED_KEYWORDS) {
        break;
      }
    }
    return result;
  }

  function shouldRedirectToFacebookChronological(hostname, pathname, search) {
    if (typeof hostname !== 'string' || typeof pathname !== 'string') {
      return false;
    }
    const host = hostname.trim().toLowerCase();
    if (!FACEBOOK_HOSTNAMES.includes(host)) {
      return false;
    }
    if (pathname !== '/') {
      return false;
    }
    const query = typeof search === 'string' ? search : '';
    const params = new URLSearchParams(query);
    if (params.has('sk') || params.has('filter')) {
      return false;
    }
    return true;
  }

  function shouldRedirectToOldReddit(hostname, pathname) {
    if (typeof hostname !== 'string' || typeof pathname !== 'string') {
      return false;
    }
    if (hostname.trim().toLowerCase() !== 'www.reddit.com') {
      return false;
    }
    const lowerPath = pathname.toLowerCase();
    for (let i = 0; i < OLD_REDDIT_EXCLUDED_PREFIXES.length; i += 1) {
      const prefix = OLD_REDDIT_EXCLUDED_PREFIXES[i];
      if (lowerPath === prefix || lowerPath.startsWith(prefix + '/')) {
        return false;
      }
    }
    return true;
  }

  function formatScaled(value, suffix) {
    if (value < 10) {
      const rounded = Math.round((value + Number.EPSILON) * 10) / 10;
      return String(rounded).replace(/\.0$/, '') + suffix;
    }
    return String(Math.round(value)) + suffix;
  }

  function formatCompactCount(count) {
    if (typeof count !== 'number' || !Number.isFinite(count) || count < 0) {
      return '0';
    }
    const n = Math.round(count);
    if (n < 1000) {
      return String(n);
    }
    if (n < 1000000) {
      return formatScaled(n / 1000, 'K');
    }
    if (n < 1000000000) {
      return formatScaled(n / 1000000, 'M');
    }
    return formatScaled(n / 1000000000, 'B');
  }

  const WebEraConfig = Object.freeze({
    SITE_REGISTRY,
    BOOLEAN_KEYS: YOUTUBE_BOOLEAN_KEYS,
    ALLOWED_GRID_COLUMNS,
    ALLOWED_THEME_MODES,
    getSiteConfig,
    getAllSites,
    resolveSiteFromHostname,
    getStorageKey,
    sanitizeSiteSettings,
    getEraPreset,
    isValidVideoId,
    parseMutedKeywords,
    shouldRedirectToFacebookChronological,
    shouldRedirectToOldReddit,
    formatCompactCount,
  });

  if (root && typeof root === 'object') {
    root.WebEraConfig = WebEraConfig;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = WebEraConfig;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
