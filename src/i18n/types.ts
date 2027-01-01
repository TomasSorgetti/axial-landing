interface Stage {
  name: string;
  who: string;
  text: string;
}

interface Card {
  title: string;
  text: string;
}

interface ModeRow {
  name: string;
  approval: string;
  automatic: string;
}

export interface Messages {
  site: {
    name: string;
    description: string;
  };
  organization: {
    name: string;
  };
  llms: {
    languages: string;
    pages: string;
  };
  nav: {
    home: string;
    flow: string;
    quality: string;
    modes: string;
    faq: string;
    download: string;
    menu: string;
    label: string;
  };
  video: {
    title: string;
    label: string;
  };
  flow: {
    title: string;
    description: string;
    request: Stage;
    plan: Stage;
    code: Stage;
    checks: Stage;
    review: Stage;
    commit: Stage;
    pullRequest: Stage;
    smallChange: string;
    fixOnRed: string;
    askChanges: string;
    backOnRed: string;
    backOnChanges: string;
    closing: string;
  };
  quality: {
    title: string;
    tests: Card;
    checks: Card;
    agent: Card;
    commit: Card;
    before: string;
    after: string;
    testName: string;
    fails: string;
    passes: string;
    types: string;
    backToAgent: string;
    waiting: string;
    risk: string;
    finding: string;
    reviewed: string;
    committed: string;
    same: string;
  };
  review: {
    title: string;
    screen: string;
    doneTitle: string;
    done: string;
    changesTitle: string;
    changes: string;
    breaksTitle: string;
    breaks: string;
    rest: string;
    show: string;
    commit: string;
    message: string;
    create: string;
    request: string;
    caption: string;
    notes: {
      order: string;
      files: string;
      folded: string;
    };
  };
  modes: {
    title: string;
    step: string;
    approval: string;
    automatic: string;
    plan: ModeRow;
    checks: ModeRow;
    commit: ModeRow;
    pullRequest: ModeRow;
    merge: ModeRow;
    note: string;
  };
  privacy: {
    title: string;
    server: Card;
    session: Card;
    rules: Card;
    authorship: Card;
  };
  faq: {
    title: string;
    account: Card;
    code: Card;
    plan: Card;
    branch: Card;
    tests: Card;
    editor: Card;
  };
  download: {
    title: string;
    comingSoon: string;
    releases: string;
    windows: {
      version: string;
      button: string;
      note: string;
    };
    linux: {
      version: string;
      button: string;
      note: string;
      alternative: string;
      unavailable: string;
    };
    requirements: {
      title: string;
      git: string;
      claude: string;
      gh: string;
    };
  };
  footer: {
    tagline: string;
    product: string;
    video: string;
    privacy: string;
    downloads: string;
    deb: string;
    appImage: string;
    releases: string;
    language: string;
    disclaimer: string;
    rights: string;
  };
  home: {
    title: string;
    description: string;
  };
  hero: {
    title: string;
    subtitle: string;
    browse: string;
    flow: string;
    systems: string;
    linuxSoon: string;
    requirements: string;
    mac: string;
    mobile: string;
    alt: string;
    stages: {
      plan: string;
      tests: string;
      code: string;
      review: string;
      commit: string;
    };
  };
  language: {
    picker: string;
  };
  notFound: {
    title: string;
    message: string;
    home: string;
  };
}
