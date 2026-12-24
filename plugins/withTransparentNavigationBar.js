const { AndroidConfig, withAndroidStyles } = require('expo/config-plugins');

/**
 * Android adds a dark strip behind the three navigation buttons. This turns it off,
 * so the lists stay visible down to the edge of the screen. It works only in a real
 * build: Expo Go has its own settings.
 */
module.exports = (config) =>
  withAndroidStyles(config, (mod) => {
    mod.modResults = AndroidConfig.Styles.assignStylesValue(mod.modResults, {
      add: true,
      parent: AndroidConfig.Styles.getAppThemeGroup(),
      name: 'android:enforceNavigationBarContrast',
      value: 'false',
      targetApi: '29',
    });
    return mod;
  });
