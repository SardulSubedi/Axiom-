module.exports = ({ config }) => {
  if (process.env.AXIOM_VARIANT !== 'testing') return config;

  return {
    ...config,
    name: 'Axiom Testing',
    slug: 'axiom-testing',
    scheme: 'axiom-testing',
    android: {
      ...config.android,
      package: 'com.axiom.math.testing',
      adaptiveIcon: { ...config.android.adaptiveIcon, backgroundColor: '#5738AA' },
    },
    ios: { ...config.ios, bundleIdentifier: 'com.axiom.math.testing' },
    extra: { ...config.extra, variant: 'testing' },
  };
};
