import React, { Component } from 'react';
import { CartPage, OrderDetails, SearchPageHome, AddNewPrescription, ViewPrescription, MyOrders, MyPrescriptions, Faq, NeedSupport, ShopDetail, MyAddresses, UserInformation, PlaceQuotationRequest, AddNewAddress, SelectAddress, FavouritsPage, SearchLocations, DisplayPrescription, Notifications, AddNewLocation, SearchPage, SignInScreen, OTPInput, SignUpScreen } from "./screens";
//import { SignInScreen, OTPInput, SignUpScreen  } from "./screens";
import { createStackNavigator,createNativeStackNavigator } from "@react-navigation/stack";
import {createStaticNavigation} from '@react-navigation/native';
import { NavigationContainer } from '@react-navigation/native';
import { LogBox, Image, View, Text, Alert, PermissionsAndroid, Platform } from 'react-native';
import { COLORS, icons } from "./constants"
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from "@react-native-community/netinfo";
import Tabs from "./navigation/tabs";
import { WebView } from 'react-native-webview';
import messaging from '@react-native-firebase/messaging';
import notifee, {AndroidImportance} from '@notifee/react-native';
import GlobalContext from './GlobalState';
import './debugTimers';
const Stack = createStackNavigator();
// Create a Navigation Ref for global access
export const navigationRef = React.createRef();
class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoggedIn: true,
      isLoading: true,
      user: '',
      connection: true,
      maintainence: false,
      shopDetailPageLoginDetails: '',
      fcmToken:''
    };
    this.pendingNotification = null;
    this.isNavigationReady = false;
  }
  static contextType = GlobalContext;
  componentDidMount() {
    this.createNotificationChannel();
    this.requestUserPermission().then((granted) => {
      if (granted) {
        this.registerForNotifications();
      }
    });
    // Check for the notification that might have opened the app
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log('Notification caused app to open', remoteMessage);
          // alert("Notification caused")
          this.handleNotification(remoteMessage);
        }
      });
    // this.setFcmToken()
    setTimeout(function () {
      this.getUser();
    }.bind(this), 2000);
    this.checkAppMaintainence();
    LogBox.ignoreLogs(['VirtualizedLists should never']);
    LogBox.ignoreLogs([
      "[react-native-gesture-handler] Seems like you\'re using an old API with gesture components, check out new Gestures system!",
    ]);
    this.unsubscribes = NetInfo.addEventListener(state => {
      console.log("Connection type", state.type);
      this.setState({
        connection: state.isConnected
      })
      console.log("Is connected?", state.isConnected);
    });
  }
  async requestUserPermission() {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );
  
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.log('Notification permission denied');
        return false;
      }
    }
    return true;
  }
  createNotificationChannel = async () => {
    await notifee.createChannel({
      id: 'default-channel',
      name: 'Default Channel',
      sound: 'default',
      importance: AndroidImportance.HIGH,
    });
  };
async registerForNotifications() {
  console.log('Registering for notifications...');

  try {
    const authStatus = await messaging().requestPermission();

    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (!enabled) {
      console.log('Permission not granted');
      return;
    }

    console.log('Authorization status:', authStatus);

    // ✅ Wait before getting token (important)
    const token = await messaging().getToken();

    console.log('Device FCM Token:', token);

    this.setState({ fcmToken: token }, () => {
      this.setFcmToken();
    });

  } catch (error) {
    console.log('FCM Error:', error);
  }

  // Foreground listener
  this.notificationListener = messaging().onMessage(async remoteMessage => {
    console.log('Notification Received - Foreground', remoteMessage);
  });

  // Background handler
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('Notification Received - Background', remoteMessage);
  });

  // Notification opened
  this.notificationOpenedListener = messaging().onNotificationOpenedApp(remoteMessage => {
    console.log('Notification opened by device user', remoteMessage);
    this.handleNotification(remoteMessage);
  });
}
handleNotification = (remoteMessage) => {
  if (!this.state.user) {
    console.log("User not ready, storing notification...");
    this.pendingNotification = remoteMessage;
    return;
  }

  this.processNotification(remoteMessage);
};

processNotification = async(remoteMessage) => {
  if (!remoteMessage) return;

  const messageId = remoteMessage.messageId;
  const lastId = await AsyncStorage.getItem("lastNotificationId");
  
  if (lastId && lastId === messageId) {
    console.log("Duplicate notification ignored");
    return;
  }
  if (!this.isNavigationReady) {
    console.log("Navigation not ready, storing notification...");
    this.pendingNotification = remoteMessage;
    return;
  }

  if (!this.state.user) {
    console.log("User not ready, storing notification...");
    this.pendingNotification = remoteMessage;
    return;
  }

  const { type } = remoteMessage.data;
  const { phone } = JSON.parse(this.state.user || '{}');

  switch (type) {
    case "reqLocationFromLatLong":
      navigationRef.current?.navigate('Home', { phone });
      break;

    case "MEDICINE_ADDED":
      console.log("Navigating to MyOrders with phone:", phone);
      navigationRef.current?.navigate('MyOrders', { phone });
      break;

    default:
      break;
  }
 // ✅ Mark as handled
  // this.lastHandledNotificationId = messageId;
  await AsyncStorage.setItem("lastNotificationId", messageId);
  // ✅ CLEAR ONLY AFTER SUCCESS
  this.pendingNotification = null;
};
  checkAppMaintainence() {

    fetch('https://medwala.in/app_medwala/v1/maintainencePage.php?check=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'nfx7ot47yr8247r88oRYRQR7JO2T4RO2JXNXRWGFGEHGEsjhdajkd_LIMIT_100',
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson == 'true') {
          this.setState({
            maintainence: true
          })
        }
      })
      .catch((error) => {
        console.log(error);
      });

  }
  componentWillUnmount() {
    // if (this.userTimeout) clearTimeout(this.userTimeout);
    if (this.unsubscribes) this.unsubscribes();
      // Remove notification listeners to avoid memory leaks
      if (this.notificationListener) {
        this.notificationListener();
    }
    if (this.notificationOpenedListener) {
        this.notificationOpenedListener();
    }
  }
  handler = () => {
    this.setState({
      isLoading: true
    })
    this.getUser();
  }
  skiploginfuction = () => {
    if (this.state.isLoggedIn == true) {
      this.setState({
        isLoggedIn: false,
        shopDetailPageLoginDetails: ''
      })
    } else {
      this.setState({
        isLoggedIn: true,
        shopDetailPageLoginDetails: ''
      })
    }
  }
  loginAtShopDetailPage = (lati, longi, shopid, shopdetails, prescriptions) => {
    this.setState({
      shopDetailPageLoginDetails: {
        "lati": lati,
        "longi": longi,
        "shopid": shopid,
        "shopdetails": shopdetails,
        "prescriptions": prescriptions,
      },
      isLoggedIn: false
    })
  }
  getUser = async () => {
    try {
      const userfetch = await AsyncStorage.getItem('user');
      //console.log(userfetch);
      if (userfetch == null) {
        this.setState({
          isLoggedIn: false,
          isLoading: false
        });
      }
      else {
        this.setState({
          isLoggedIn: true,
          user: userfetch,
          isLoading: false
        },()=>{
          this.setFcmToken() 
          console.log("pendingNotification",this.pendingNotification);
          if (this.pendingNotification) {
            this.processNotification(this.pendingNotification);
          }
          // this.pendingNotification = null;
        });
        
      }
    }
    catch (error) {
      alert(error)
    }
  }
  async setFcmToken(){
    // console.log("Set FCM",JSON.parse(this.state.user).email);
    console.log("Set FCM",this.state.fcmToken,this.state);
    if(this.state.fcmToken && this.state.user){
      const apiUrl = 'https://medwala.in/app_medwala/v1/fcmTokenSave.php'; // Replace with your actual API URL
      const {email} = JSON.parse(this.state.user)
      const requestData = {
          email: email,
          token: this.state.fcmToken,
          // shopid: shopid || null, // Send shopid only if it's provided
      };
console.log("requestData",requestData);

      try {
          const response = await fetch(apiUrl, {
              method: 'POST',
              headers: {
                  'Content-Type': 'application/json',
              },
              body: JSON.stringify(requestData),
          });

          const jsonResponse = await response.json();

          if (response.ok) {
              // Handle success
              if (jsonResponse['response'] == 'Success') {
                //Alert.alert('Success', 'Token saved successfully!');
                console.log("Device Token Saved Successfully");
                
              }
              else{
                alert(jsonResponse)
              }
              console.log("response",jsonResponse);
              
          } else {
              // Handle error
              Alert.alert('Error', jsonResponse.message || 'Something went wrong!');
          }
      } catch (error) {
          console.error('Error:', error);
          Alert.alert('Error', 'Network error, please try again later.');
      }
    }
    if(!this.state.fcmToken){
      Alert.alert("FCM Token is missing")
    }
  }
  render() {
    if (this.state.maintainence == true) {
      return (
        <WebView source={{ uri: 'https://medwala.in/app_medwala/v1/maintainencePage.php' }} />
      );
    }
    if (this.state.isLoading == true) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'white' }}>
          <Image
            source={icons.splashScreenImage}
            resizeMode="contain"
            style={{
              flex: 1
            }}
          />
        </View>
      );
    }
    if (this.state.connection == false) {
      // We haven't finished checking for the token yet
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'white' }}>

          <Image
            source={icons.nointernet}
            resizeMode="contain"
            style={{
              flex: 1
            }}
          />
        </View>
      );
    }
    return (
      <NavigationContainer ref={navigationRef} 
      onReady={() => {
        console.log("Ready.....",this.pendingNotification);
        this.isNavigationReady = true;
        if (this.pendingNotification) {
          console.log("Processing pending notification after nav ready");
          this.processNotification(this.pendingNotification);
        }
      }}>
        <Stack.Navigator
          screenOptions={{
            headerShown: false
          }}
        >
          {this.state.isLoggedIn == false ? (
            <>
              <Stack.Screen
                name="SignIn"
                children={(props) => <SignInScreen {...props} skiploginfuction={this.skiploginfuction} />}
              />
              <Stack.Screen
                name="OTPInput"
                children={(props) => <OTPInput {...props} handler={this.handler} />}
              />
              <Stack.Screen
                name="SignUpScreen"
                component={SignUpScreen}
              />
            </>
          ) : (
            <>
              <Stack.Screen
                name="HomeScreen"
                children={(props) => <Tabs {...props} user={this.state.user} handler={this.handler} shopDetailPageLoginDetails={this.state.shopDetailPageLoginDetails} skiploginfuction={this.skiploginfuction} />}
              />
              <Stack.Screen
                name="Cart"
                component={CartPage}
              />
              <Stack.Screen
                name="SearchPage"
                component={SearchPage}
              />
              <Stack.Screen
                name="SearchPageHome"
                component={SearchPageHome}
              />
              {/* <Stack.Screen
                name="ShopDetail"
                children={(props) => <ShopDetail {...props} loginAtShopDetailPage={this.loginAtShopDetailPage} />}
              /> */}
              <Stack.Screen
              name="ShopDetail"
              >
              {(props) => (
                <ShopDetail 
                {...props}
                loginAtShopDetailPage={this.loginAtShopDetailPage} 
                />
              )}
              </Stack.Screen>
              <Stack.Screen
                name="AddNewLocation"
                component={AddNewLocation}
              />
              <Stack.Screen
                name="SearchLocations"
                component={SearchLocations}
              />
              <Stack.Screen
                name="Notifications"
                component={Notifications}
              />
              <Stack.Screen
                name="DisplayPrescription"
                component={DisplayPrescription}
              />
              <Stack.Screen
                name="FavouritsPage"
                component={FavouritsPage}
              />
              <Stack.Screen
                name="SelectAddress"
                component={SelectAddress}
              />
              <Stack.Screen
                name="AddNewAddress"
                component={AddNewAddress}
              />
              <Stack.Screen
                name="PlaceQuotationRequest"
                component={PlaceQuotationRequest}
              />
              <Stack.Screen
                name="UserInformation"
                component={UserInformation}
              />
              <Stack.Screen
                name="MyAddresses"
                component={MyAddresses}
              />
              <Stack.Screen
                name="NeedSupport"
                component={NeedSupport}
              />
              <Stack.Screen
                name="Faq"
                component={Faq}
              />
              <Stack.Screen
                name="MyPrescriptions"
                component={MyPrescriptions}
              />
              <Stack.Screen
                name="ViewPrescription"
                component={ViewPrescription}
              />
              <Stack.Screen
                name="MyOrders"
                component={MyOrders}
              />
              <Stack.Screen
                name="OrderDetails"
                component={OrderDetails}
              />
              <Stack.Screen
                name="AddNewPrescription"
                component={AddNewPrescription}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    )
  }
}

export default App;