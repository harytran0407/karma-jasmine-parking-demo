module.exports = function(config) {
  config.set({
    frameworks: ['jasmine'],

    files: [
      'src/services/parking-calculator.service.js',
      'src/services/parking-lot.service.js',
      //'src/services/parking-calculator-buggy.service.js',
      'src/tests/parking-calculator.spec.js',
      'src/tests/parking-lot.spec.js',
      //'src/tests/parking-calculator-buggy.spec.js',
    ],

    reporters: ['progress', 'kjhtml'],

    browsers: ['ChromeHeadless'],
    customLaunchers: {
      ChromeHeadlessCI: {
        base:  'ChromeHeadless',
        flags: ['--no-sandbox', '--disable-gpu'],
      },
    },

    singleRun: false,
    autoWatch: true,
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    concurrency: Infinity,
  });
};
