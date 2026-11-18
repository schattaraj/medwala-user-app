/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { GlobalProvider } from './GlobalState';
const Root = ()=> (
    <GlobalProvider>
    <App />
  </GlobalProvider>
)
AppRegistry.registerComponent(appName, () => Root);
