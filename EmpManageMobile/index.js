/**
 * @format
 */

// Initialize Expo's OTA image resolver before loading screens. Keep the native app name.
import 'expo';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

import { setupMobileSession } from './src/Auth/mobileSession';

setupMobileSession();
AppRegistry.registerComponent(appName, () => App);
