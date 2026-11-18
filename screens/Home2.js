import React, { Component, useContext } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Image,
  ImageBackground,
  LogBox,
  Dimensions,
  SafeAreaView,
  Modal,
  ColorPropType,
  PermissionsAndroid,
  ActivityIndicator,
  Alert,
  Platform,
  StatusBar
} from 'react-native';
import { COLORS, SIZES, FONTS, icons, images } from "../constants"
//import { SliderBox } from "react-native-image-slider-box";
import ImageSlider from 'react-native-image-slider';
import LinearGradient from 'react-native-linear-gradient'
import Geolocation from 'react-native-geolocation-service';
import SkeletonContent from 'react-native-skeleton-content-nonexpo';
import Stars from 'react-native-stars';
import * as geolib from 'geolib';
import messaging from '@react-native-firebase/messaging';
import Icon from 'react-native-vector-icons/FontAwesome';
import GlobalContext from '../GlobalState';
import SkeletonPlaceholder from "react-native-skeleton-placeholder";

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class Home extends Component {
  static contextType = GlobalContext;
  _isMounted = false;
  loadingShops = false;
  constructor(props) {
    super(props);
    this.state = {
      counter: 0,
      images: [
        "https://source.unsplash.com/1024x768/?nature",
        "https://source.unsplash.com/1024x768/?water",
        "https://source.unsplash.com/1024x768/?girl",
        "https://source.unsplash.com/1024x768/?tree",
      ],
      modalVisible: false,
      latitude: '',
      longitude: '',
      deliverToName: '',
      deliverTo: '',
      isLoading: false,
      shopsFetched: [],
      shopsFetchedByRating: [],
      phone: '',
      fetchedAddresses: [],
      focusedFirstTime: true,
      showLocationPage: false,
      recentVisitShops: [],
      wishlist: [],
    };
    this.context = null
  }
  componentDidMount() {
    this._isMounted = true;    
      this.registerForNotifications()
      this.subscribeToNotificationTopic('allDevices')
    if (this.props['user'] != '') {
      this.setState({
        phone: JSON.parse(this.props['user']).phone
      })
      this.getShopsVisitedRecently(JSON.parse(this.props['user']).phone);
      this.getUserWishList(JSON.parse(this.props['user']).phone);
    }
    // console.log(this.props['shopDetailPageLoginDetails']);
    if (this.props['shopDetailPageLoginDetails'] != '') {
      console.log(this.props['shopDetailPageLoginDetails']);
      this.getback(this.props['shopDetailPageLoginDetails'].lati, this.props['shopDetailPageLoginDetails'].longi);
    }
    else {
      this.getCurrentLocation();
    }
    // //this.getCurrentLocation();
    this.getAllSliders();
    LogBox.ignoreLogs([
      "[react-native-gesture-handler] Seems like you\'re using an old API with gesture components, check out new Gestures system!",
    ]);
    if (this.state.phone != '') {
      this.props.navigation.addListener('focus', () => {
        this.getUserAddresses();
        if (this.state.deliverToName == '' && this.state.focusedFirstTime == false) {
          this.setState({
            modalVisible: true
          })
        }
      });
    }
    setTimeout(function () {
      this.setState({ focusedFirstTime: false });
    }.bind(this), 1000);
  }
  getUserWishList = (phone) => {
    fetch('https://medwala.in/app_medwala/v1/reqAllWishlist.php?favouritspage=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: '65967895b68thhgfbthdurvsd5v65876bginmgj',
        phone: phone
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        //console.log(responseJson)
        if (responseJson == 'nodata') {
          this.setState({
            wishlist: []
          });
        }
        else {
          console.log("responseJson-125",typeof(responseJson));
          if(typeof(responseJson) != "string"){
            this.setState({ wishlist: responseJson });
          }          
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  handleLocationModalClose() {
    if (this.state.latitude == '') {
      return false;
    }
    else {
      this.setState({
        modalVisible: false
      });
    }
  }
  handleAddressChosedFromSavedAddresses(name, address, pincode, lat, lng) {
    this.setState({
      latitude: lat,
      longitude: lng,
      deliverToName: name,
      deliverTo: address, pincode,
      modalVisible: false,
      isLoading: true
    })
    this.props.updatelatLong(lat, lng);
    setTimeout(function () {
      this.getShopsForThisLocation();
    }.bind(this), 1000);
  }
  getUserAddresses() {
    if (this.state.latitude != '') {
      fetch('https://medwala.in/app_medwala/v1/fetchUserAddesses.php', {
        method: 'post',
        header: {
          'Accept': 'application/json',
          'Content-type': 'application/json'
        },
        body: JSON.stringify({
          reqId: 'dduwenrx38ryc83rf823r8f9ur9w3ur32ru32r',
          phone: this.state.phone,
          latitude: this.state.latitude,
          longitude: this.state.longitude
        })
      })
        .then((response) => response.json())
        .then((responseJson) => {
          if (responseJson['response'] == 'Success') {
            //console.log(responseJson['addresses'])
            this.setState({
              fetchedAddresses: responseJson['addresses'],
              //isLoading: false
            })
          }
          else {
            alert(responseJson)
          }

        })
        .catch((error) => {
          alert(error);
        });
    }
    else {
      fetch('https://medwala.in/app_medwala/v1/fetchUserAddesses.php?withoutLatlng=1', {
        method: 'post',
        header: {
          'Accept': 'application/json',
          'Content-type': 'application/json'
        },
        body: JSON.stringify({
          reqId: 'dduwenrx38ryc83rf823r8f9ur9w3ur32ru32r',
          phone: this.state.phone,
        })
      })
        .then((response) => response.json())
        .then((responseJson) => {
          if (responseJson['response'] == 'Success') {
            //console.log(responseJson['addresses'])
            this.setState({
              fetchedAddresses: responseJson['addresses'],
              //isLoading: false
            })
          }
          else {
            alert(responseJson)
          }

        })
        .catch((error) => {
          alert(error);
        });
    }
  }
  showlocationPageNow() {
    this.setState({
      showLocationPage: true
    })
    setTimeout(function () {
      this.setState({ showLocationPage: false });
    }.bind(this), 5000);

  }
  getAllSliders() {
    fetch('https://medwala.in/app_medwala/v1/getHomePageSliders.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'ina7q7r37ifa379n3f023f8839280894cn24hgnrwrc9r23y238',
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        //console.log(responseJson)
        this.setState({
          images: responseJson,
        })
      })
      .catch((error) => {
        console.log(error);
      });
  }
  getShopsForThisLocation() {
    console.log("this.state.phone",this.state.phone);
    if (this.loadingShops) return;
    this.loadingShops = true;
    fetch('https://medwala.in/app_medwala/v1/getShopsForLocation.php', {
      method: 'post',
      headers: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
        latitude: this.state.latitude,
        longitude: this.state.longitude,
        phone:this.state.phone
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson['response'] == 'Success') {
          // console.log("responseJson['shops_fetched']",responseJson['shops_fetched'][0].live)          
          this.loadingShops = false;
          this.setState({
            shopsFetched: responseJson['shops_fetched'],
            shopsFetchedByRating: responseJson['shops_fetched_rating'],
            isLoading: false,
          })
          if (this.props['shopDetailPageLoginDetails'] != '') {
            this.props.navigation.navigate('ShopDetail', {
              latitude: this.state.latitude,
              longitude: this.state.longitude,
              shopid: this.props['shopDetailPageLoginDetails'].shopid,
              prescriptions: this.props['shopDetailPageLoginDetails'].prescriptions,
              phone: this.state.phone
            })
          }
        }
        else {
          alert(responseJson);
        }
      })
      .catch((error) => {
        console.log("error--",error);
      });
  }

  getShopsVisitedRecently(phone) {

    fetch('https://medwala.in/app_medwala/v1/getShopsForLocation.php?recent=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'sdasagfdbttyjbukyujytj',
        phone: phone,
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson['response'] == 'Success') {
          //console.log('yooooooooo');
          //console.log(responseJson['allshops']);
          this.setState({
            recentVisitShops: responseJson['allshops'],
          })
        }
        else {
          alert(responseJson);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }
  async requestLocationPermission() {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    } else {
      return true; // iOS handles permission automatically
    }
  }
  fetchLocationDetails = async (latitude, longitude) => {
    try {
      const resp = await fetch('https://medwala.in/app_medwala/v1/reqLocationFromLatLong.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
          latitude,
          longitude
        })
      });
  
      const data = await resp.json();
  
      if (!this._isMounted) return;
  
      if (data.response === 'Success') {
        // Single combined state update
        this.setState({
          deliverToName: data.location_name,
          deliverTo: data.location_address,
        });
  
        this.getShopsForThisLocation();
      }
  
    } catch (err) {
      console.log(err);
    }
  };
  
  handleLocationReceived = (latitude, longitude) => {
    this.setState({ latitude, longitude, isLoading: true }, () => {
      this.fetchLocationDetails(latitude, longitude);
    });
  };
  // getCurrentLocation = async () => {
  //   const hasPermission = await this.requestLocationPermission();
  //   if (!hasPermission) {
  //     Alert.alert('Permission Denied', 'Cannot access location');
  //     return;
  //   }
  
  //   Geolocation.getCurrentPosition(
  //     position => {
  //       if (!this._isMounted) return;
  
  //       const { latitude, longitude } = position.coords;
  
  //       // Minimal state update only once
  //       this.handleLocationReceived(latitude, longitude);
  //     },
  //     error => {
  //       if (!this._isMounted) return;
  
  //       if (error.code === 1) {
  //         this.collectLocationPermission();
  //       } else {
  //         this.setState({
  //           modalVisible: true,
  //           isLoading: false,
  //         });
  //         this.getUserAddresses();
  //       }
  //     },
  //     { enableHighAccuracy: false, timeout: 15000, maximumAge: 30000 }
  //   );
  // };
  getCurrentLocation = async () => {
    const hasPermission = await this.requestLocationPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Cannot access location');
      return;
    }
  
    Geolocation.getCurrentPosition(
      position => {
        if (!this._isMounted) return;
      console.log("Geolocation called",this._isMounted);
        const { latitude, longitude } = position.coords;
        this.setState({
          modalVisible: false,
          isLoading: true,
          latitude,
          longitude
        });
  
        this.props.updatelatLong(latitude, longitude);
  
        fetch('https://medwala.in/app_medwala/v1/reqLocationFromLatLong.php', {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
            latitude,
            longitude
          })
        })
          .then(resp => resp.json())
          .then(responseJson => {
            if (!this._isMounted) return;
  
            if (responseJson.response === 'Success') {
              this.setState({
                deliverToName: responseJson.location_name,
                deliverTo: responseJson.location_address,
              });
  
              this.showlocationPageNow();
              this.getShopsForThisLocation();
              if (this.state.phone !== '') {
                this.getUserAddresses();
              }
            }
          })
          .catch(err => console.log(err));
      },
      error => {
        if (!this._isMounted) return;
  
        if (error.code === 1) {
          this.collectLocationPermission();
        } else {
          this.setState({
            modalVisible: true,
            isLoading: false,
          });
          this.getUserAddresses();
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };
  
  collectLocationPermission() {
    let permission = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
    if (Platform.OS === 'android') this.AskPermission(permission);
    if (Platform.OS === 'ios') {
      //console.log('IOS');
      Geolocation.requestAuthorization('whenInUse');
      this.getCurrentLocation()
    }
  }
  AskPermission = async (permission) => {
    //console.log('ANDROID');
    try {
      const granted = await PermissionsAndroid.request(permission, {
        title: 'Location Permission',
        message: 'Allow Location Permission.',
        //   buttonNeutral: "Ask Me Later",
        //   buttonNegative: "Cancel",
        buttonPositive: 'OK',
      });
      if (granted === true || granted === PermissionsAndroid.RESULTS.GRANTED) {
        this.getCurrentLocation()
      } else {
        alert('You Have Denied Location Permission. Please Go To Settings To Activate Location Permission');
        this.props.locationDeniedHandle();
      }
    } catch (err) {
      console.warn(err);
    }
  };
  getback = (lat, lng) => {
    this.setState({
      latitude: lat,
      longitude: lng,
      isLoading: true
    })
    this.props.updatelatLong(lat, lng);
    fetch('https://medwala.in/app_medwala/v1/reqLocationFromLatLong.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
        latitude: lat,
        longitude: lng
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson['response'] == 'Success') {
          this.setState({
            deliverToName: responseJson['location_name'],
            deliverTo: responseJson['location_address'],
          })
          this.getShopsForThisLocation();
        }
        else {
          alert(responseJson);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }
  handleNewLocationAdd() {
    this.setState({
      modalVisible: false,
    })
    this.props.navigation.push('SearchLocations', {
      phone: this.state.phone,
      getback: this.getback
    });
  }
  getDistanceofShop(lat, lng, type) {
    const getDistance = geolib.getDistance(
      { latitude: this.state.latitude, longitude: this.state.longitude },
      { latitude: lat, longitude: lng }
    );
    if (type == 'top') {
      return (
        <Text
          style={{
            ...FONTS.body4,
            color: COLORS.gray
          }}
        >
          {(getDistance / 1000).toFixed(1)} Kms
        </Text>
      );
    }
    else {
      return (
        <Text
          style={{
            ...FONTS.body4,
            color: COLORS.gray
          }}
        >
          {(getDistance / 1000).toFixed(1)} Kms Away
        </Text>
      );
    }
  }
  registerForNotifications() {
 this.notificationListener = messaging().onMessage(async remoteMessage => {
     const { type } = remoteMessage.data; // Extract type from remoteMessage data
     console.log("remoteMessage",remoteMessage)
     const { user, fetchNotification } = this.context;
     fetchNotification()
     if (type) {      
       this.callRequiredApi(type); // Call the API function if type exists      
     } else {
     }
 });
}
subscribeToNotificationTopic(topic) {
  messaging()
    .subscribeToTopic(topic)
    .then(() => {
      console.log(`Subscribed to topic: ${topic}`);
    })
    .catch(error => {
      console.error('Error subscribing to topic:', error);
    });
}
callRequiredApi(type) {
  switch (type) {
    case 'reqLocationFromLatLong':
      //this.getCurrentLocation()
      this.getShopsForThisLocation()
      break;
    case 'getShopsVisitedRecently':
      this.getShopsVisitedRecently(this.state.phone);
      break;
    default:
      console.log('Invalid API type '+type);
  }
}
  componentWillUnmount() {
    this._isMounted = false;
    // this.ws.close();
    if (this.focusListener) this.focusListener(); // navigation
    if (this.notificationListener) this.notificationListener(); 
    if (this.focusedTimer) clearTimeout(this.focusedTimer);
    if (this.locationTimer) clearTimeout(this.locationTimer);
    Geolocation.stopObserving?.();
  }
  render() {
    if (this.state.isLoading == true) {
      return (
        <>
<View style={{ flex: 1, backgroundColor: '#fff', justifyContent: 'space-between' }}>
    {/* ---------- Top Skeleton ---------- */}
    <View>
      <SkeletonPlaceholder>
        <SkeletonPlaceholder.Item width="100%">
          <SkeletonPlaceholder.Item
            width={180}
            height={20}
            marginBottom={6}
            marginTop={100}
            alignSelf="center"
          />
          <SkeletonPlaceholder.Item
            width={220}
            height={40}
            marginBottom={6}
            alignSelf="center"
          />
          <SkeletonPlaceholder.Item
            width={180}
            height={20}
            marginBottom={6}
            alignSelf="center"
          />
          <SkeletonPlaceholder.Item
            width={180}
            height={20}
            marginLeft={20}
            marginTop={40}
          />
        </SkeletonPlaceholder.Item>
      </SkeletonPlaceholder>
    </View>

    {/* ---------- Text + Loader (center section) ---------- */}
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 30,
      }}
    >
      <Text style={{ color: COLORS.gray, fontSize: 16, marginBottom: 10 }}>
        Get Medicines at Your Doorstep, Faster..
      </Text>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>

    {/* ---------- Bottom Skeleton ---------- */}
    <View>
      <SkeletonPlaceholder>
        <SkeletonPlaceholder.Item width="100%">
          <SkeletonPlaceholder.Item
            width="100%"
            height={150}
            borderRadius={10}
            marginBottom={6}
            marginTop={5}
          />
          <SkeletonPlaceholder.Item
            width="100%"
            height={180}
            borderRadius={10}
            marginBottom={6}
            marginTop={5}
          />
          <SkeletonPlaceholder.Item
            width={180}
            height={20}
            marginLeft={20}
            marginTop={40}
          />
          <SkeletonPlaceholder.Item
            width="100%"
            height={150}
            borderRadius={10}
            marginBottom={6}
            marginTop={5}
          />
        </SkeletonPlaceholder.Item>
      </SkeletonPlaceholder>
    </View>
  </View>
        </>
      );
    }
    if (this.state.showLocationPage == true) {
      // We haven't finished checking for the token yet
      return (
        <ImageBackground
          source={images.locationpage}
          resizeMode="cover"
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <Image
            source={images.locationmarkeranimated}
            style={{
              width: sliderWidth - 80,
            }}
            resizeMode='contain'
          />
          <Text
            style={{
              color: COLORS.black,
              ...FONTS.body3
            }}
          >Delivering To....</Text>
          <View
            style={{
              paddingHorizontal: 20,
              marginTop: 20,
              width: sliderWidth,
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                color: COLORS.black,
                ...FONTS.h2,
                fontWeight: 'bold'
              }}
            >{this.state.deliverToName}</Text>
            <Text
              style={{
                color: COLORS.gray,
                marginTop: 10,
                ...FONTS.body3,
                fontWeight: 'bold'
              }}
            >{this.state.deliverTo}</Text>
          </View>
        </ImageBackground>
      );
    }
    return (
      <GlobalContext.Consumer>
        {(context) => (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: 'white',
          paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
        }}
      >
        <ScrollView>
          <View style={{ flex: 1, paddingBottom: 130 }}>

            <View
              style={{
                width: sliderWidth,
                paddingHorizontal: 10,
                flexDirection: 'row',
                alignItems: 'center'
              }}
            >
              <View
                style={{
                  width: '80%',
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: 10
                  }}
                >
                  <Image
                    source={{ uri: 'https://c7.uihere.com/icons/486/570/540/location-arrow-9663a259d0c7a8f4884149be5b7227b8.png' }}
                    resizeMode="contain"
                    style={{
                      width: 25,
                      height: 25,
                      tintColor: COLORS.primary
                    }}
                  />
                  <Text
                    style={{
                      color: COLORS.black,
                      ...FONTS.h2,
                      fontWeight: 'bold'
                    }}
                  >{this.state.deliverToName == '' ? 'Select Location' : this.state.deliverToName}</Text>
                </View>
                <TouchableOpacity
                  style={{
                    flexDirection: 'row',
                  }}
                  onPress={() => this.setState({ modalVisible: true })}
                >
                  <Text
                    style={{
                      color: COLORS.gray,
                      ...FONTS.body5
                    }}
                  >{this.state.deliverTo == '' ? 'Click Here To Select Address' : this.state.deliverTo}</Text>
                  <Image
                    source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/img_144754.png' }}
                    resizeMode="contain"
                    style={{
                      width: 8,
                      marginLeft: 2
                    }}
                  />
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={{
                  width: '20%',
                  alignItems: 'flex-end'
                }}
                onPress={() => this.state.phone != '' ? this.props.navigation.navigate('Notifications', { phone: JSON.parse(this.props['user']).phone }) : this.props.skiploginfuction()}
              >
                {/* <Text>{context.notifications}</Text>
                <Icon name="bell" size={20} color={COLORS.gray} style={{marginRight:6}}/> */}
                {/* <Image
                  source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/Youtube-Bell-Icon-PNG.png' }}
                  resizeMode="contain"
                  style={{
                    width: 25,
                    height: 25
                  }}
                /> */}
                <View style={{ position: 'relative' }}>
    <Icon name="bell" size={20} color={COLORS.gray} style={{ marginRight: 6 }} />
    {/* Notification Badge */}
    {context.notifications > 0 && (
      <View style={{
        position: 'absolute',
        right: 0,
        top: -10,
        backgroundColor: 'red',
        borderRadius: 10,
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <Text style={{ color: 'white', fontSize: 12 }}>{context.notifications}</Text>
      </View>
    )}
  </View>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={{
                width: sliderWidth - 20,
                paddingHorizontal: 10,
                backgroundColor: '#ffcccb',
                alignSelf: 'center',
                height: 30,
                borderRadius: 20,
                marginTop: 5,
                alignItems: 'center',
                flexDirection: 'row'
              }}
              onPress={() => this.props.navigation.navigate('SearchPageHome', {
                latitude: this.state.latitude,
                longitude: this.state.longitude,
                user: this.props['user']
              })}
            >
              <Image
                source={{ uri: 'https://cdn0.iconfinder.com/data/icons/very-basic-2-android-l-lollipop-icon-pack/24/search-512.png' }}
                resizeMode="contain"
                style={{
                  width: 20,
                  height: 20,
                  tintColor: COLORS.primary
                }}
              />
              <Text
                style={{
                  marginLeft: 4,
                  color: COLORS.gray,
                  fontSize: 12
                }}
              >Search Nearby Stores Here ..</Text>
            </TouchableOpacity>
            {/* <SliderBox
                            images={this.state.images}
                            sliderBoxHeight={140}
                            onCurrentImagePressed={index => console.warn(`image ${index} pressed`)}
                            dotColor="#FFEE58"
                            inactiveDotColor="#90A4AE"
                            ImageComponentStyle={{ borderRadius: 10, width: sliderWidth - 20, marginTop: 15 }}
                        /> */}
            <View
              style={{
                height: 200,
                backgroundColor: 'red',
                marginTop: 15
              }}
            >
              {/* <ImageSlider autoPlayWithInterval={3000} images={this.state.images} /> */}
            </View>
            {/* <View
                            style={{
                                width: sliderWidth - 20,
                                marginTop: 20,
                                alignSelf: 'center',
                                flexDirection: 'row',
                                justifyContent: 'space-between'
                            }}
                        >
                            <View
                                style={{
                                    flexDirection: 'row'
                                }}
                            >
                                <Image
                                    source={{ uri: 'https://cdn-icons-png.flaticon.com/512/25/25297.png' }}
                                    resizeMode="contain"
                                    style={{
                                        width: 20,
                                        height: 20,
                                        tintColor: COLORS.primary
                                    }}
                                />
                                <Text
                                    style={{
                                        color: COLORS.black,
                                        ...FONTS.body3,
                                        fontWeight: 'bold',
                                        marginLeft: 5
                                    }}
                                >Top Picks For You</Text>
                            </View>
                        </View>
                        <View
                            style={{
                                width: sliderWidth - 20,
                                marginTop: 20,
                                alignSelf: 'center',
                            }}
                        >
                            <ScrollView horizontal={true}
                                showsHorizontalScrollIndicator={false}
                            >
                                {
                                    this.state.shopsFetchedByRating.map((item, index) =>
                                    (

                                        <TouchableOpacity
                                            style={{
                                                width: 100,
                                                marginRight: 12
                                            }}
                                            onPress={() => this.props.navigation.navigate('ShopDetail', {
                                                latitude: this.state.latitude,
                                                longitude: this.state.longitude,
                                                shopid: item.id,
                                                phone: this.state.phone,
                                                prescriptions: ''
                                            })}
                                            key={index}
                                        >
                                            <ImageBackground source={{ uri: item.profile_image }} resizeMode="cover"
                                                style={{
                                                    height: 80,
                                                    justifyContent: 'flex-end',
                                                    alignItems: 'center'
                                                }}
                                                imageStyle={{ borderRadius: 10 }}
                                            >
                                                <View
                                                    style={{
                                                        backgroundColor: 'rgba(0,0,0,0.3)',
                                                        height: 30,
                                                        width: '100%',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        borderBottomLeftRadius: 10,
                                                        borderBottomRightRadius: 10
                                                    }}
                                                >
                                                    <Text style={{ color: COLORS.white, ...FONTS.body3, fontWeight: 'bold' }}>{item.discount_percentage}% OFF</Text>
                                                </View>
                                            </ImageBackground>
                                            {
                                                item.badgetext != '' ?
                                                    <View
                                                        style={{
                                                            position: 'absolute',
                                                            top: 0,
                                                            left: 0,
                                                            padding: 5,
                                                            backgroundColor: item.badgebackgroundcolor,
                                                            borderRadius: 3
                                                        }}
                                                    >
                                                        <Text
                                                            style={{
                                                                color: item.badgetextcolor,
                                                                fontSize: 10
                                                            }}
                                                        >
                                                            {item.badgetext}
                                                        </Text>
                                                    </View>
                                                    :
                                                    <></>
                                            }
                                            <Text style={{ color: COLORS.black, ...FONTS.body4, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center', lineHeight: 18, marginTop: 3 }}>{item.name.length > 18 ? item.name.substring(0, 18) + '..' : item.name}</Text>
                                            <Text style={{ color: COLORS.gray, ...FONTS.body5, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center' }}>{this.getDistanceofShop(item.lati, item.longi, 'top')}</Text>
                                        </TouchableOpacity>
                                    )
                                    )
                                }

                            </ScrollView>
                        </View> */}


            {this.state.recentVisitShops != '' ?
              <>
                <View
                  style={{
                    width: sliderWidth - 20,
                    marginTop: 20,
                    alignSelf: 'center',
                    flexDirection: 'row',
                    justifyContent: 'space-between'
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row'
                    }}
                  >
                    <Image
                      source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/recent-1-119532.webp' }}
                      resizeMode="contain"
                      style={{
                        width: 20,
                        height: 20,
                        tintColor: COLORS.primary
                      }}
                    />
                    <Text
                      style={{
                        color: COLORS.black,
                        ...FONTS.body3,
                        fontWeight: 'bold',
                        marginLeft: 5
                      }}
                    >Recent</Text>
                  </View>
                </View>
                <View
                  style={{
                    width: sliderWidth - 20,
                    marginTop: 20,
                    alignSelf: 'center',
                  }}
                >
                  <ScrollView horizontal={true}
                    showsHorizontalScrollIndicator={false}
                  >
                    {
                      this.state.recentVisitShops.map((item, index) =>
                      (

                        <TouchableOpacity
                          style={{
                            width: 100,
                            marginRight: 12,
                            opacity:item.live == "true" ? 1 : 0.6
                          }}
                          onPress={() => {
                            item.live == "true" ?
                            this.props.navigation.navigate('ShopDetail', {
                            latitude: this.state.latitude,
                            longitude: this.state.longitude,
                            shopid: item.id,
                            phone: this.state.phone,
                            prescriptions: ''
                          })
                          :
                          alert("This shop is closed")
                        }}
                          key={index}
                        >
                          {
                            item.profile_image ?
<ImageBackground source={{ uri: item.profile_image }} resizeMode="cover"
                            style={{
                              height: 80,
                              justifyContent: 'flex-end',
                              alignItems: 'center'
                            }}
                            imageStyle={{ borderRadius: 10 }}
                          >
                            <View
                              style={{
                                backgroundColor: 'rgba(0,0,0,0.3)',
                                height: 30,
                                width: '100%',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderBottomLeftRadius: 10,
                                borderBottomRightRadius: 10
                              }}
                            >
                              <Text style={{ color: COLORS.white, ...FONTS.body3, fontWeight: 'bold' }}>{item.discount_percentage}% OFF</Text>
                            </View>
                          </ImageBackground>
                            :
                            <View style={{ height: 80,  
                              backgroundColor: '#ccc',
                              borderRadius: 10,
                             }} />
                          }
                          
                          {
                            item.badgetext != '' ?
                              <View
                                style={{
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  padding: 5,
                                  backgroundColor: item.badgebackgroundcolor,
                                  borderRadius: 3
                                }}
                              >
                                <Text
                                  style={{
                                    color: item.badgetextcolor,
                                    fontSize: 10
                                  }}
                                >
                                  {item.badgetext}
                                </Text>
                              </View>
                              :
                              <></>
                          }
                          <Text style={{ color: COLORS.black, ...FONTS.body4, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center', lineHeight: 18, marginTop: 3 }}>{item.name.length > 18 ? item.name.substring(0, 18) + '..' : item.name}</Text>
                          <Text style={{ color: COLORS.gray, ...FONTS.body5, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center' }}>{this.getDistanceofShop(item.lati, item.longi, 'top')}</Text>
                        </TouchableOpacity>
                      )
                      )
                    }

                  </ScrollView>
                </View>
              </>
              :
              <></>
            }

            {this.state.wishlist != '' ?
              <>
                <View
                  style={{
                    width: sliderWidth - 20,
                    marginTop: 20,
                    alignSelf: 'center',
                    flexDirection: 'row',
                    justifyContent: 'space-between'
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row'
                    }}
                  >
                    <Image
                      source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/heartlineicon.png' }}
                      resizeMode="contain"
                      style={{
                        width: 20,
                        height: 20,
                        tintColor: COLORS.primary
                      }}
                    />
                    <Text
                      style={{
                        color: COLORS.black,
                        ...FONTS.body3,
                        fontWeight: 'bold',
                        marginLeft: 5
                      }}
                    >Favourite</Text>
                  </View>
                </View>
                <View
                  style={{
                    width: sliderWidth - 20,
                    marginTop: 20,
                    alignSelf: 'center',
                  }}
                >
                  <ScrollView horizontal={true}
                    showsHorizontalScrollIndicator={false}
                  >
                    {
                      this.state.wishlist?.map((item, index) =>
                      (

                        <TouchableOpacity
                          style={{
                            width: 100,
                            marginRight: 12
                          }}
                          onPress={() => this.props.navigation.navigate('ShopDetail', {
                            latitude: this.state.latitude,
                            longitude: this.state.longitude,
                            shopid: item.id,
                            phone: this.state.phone,
                            prescriptions: ''
                          })}
                          key={index}
                        >
                          <ImageBackground source={{ uri: item.profile_image }} resizeMode="cover"
                            style={{
                              height: 80,
                              justifyContent: 'flex-end',
                              alignItems: 'center'
                            }}
                            imageStyle={{ borderRadius: 10 }}
                          >
                            <View
                              style={{
                                backgroundColor: 'rgba(0,0,0,0.3)',
                                height: 30,
                                width: '100%',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderBottomLeftRadius: 10,
                                borderBottomRightRadius: 10
                              }}
                            >
                              <Text style={{ color: COLORS.white, ...FONTS.body3, fontWeight: 'bold' }}>{item.discount_percentage}% OFF</Text>
                            </View>
                          </ImageBackground>
                          {
                            item.badgetext != '' ?
                              <View
                                style={{
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  padding: 5,
                                  backgroundColor: item.badgebackgroundcolor,
                                  borderRadius: 3
                                }}
                              >
                                <Text
                                  style={{
                                    color: item.badgetextcolor,
                                    fontSize: 10
                                  }}
                                >
                                  {item.badgetext}
                                </Text>
                              </View>
                              :
                              <></>
                          }
                          <Text style={{ color: COLORS.black, ...FONTS.body4, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center', lineHeight: 18, marginTop: 3 }}>{item.name.length > 18 ? item.name.substring(0, 18) + '..' : item.name}</Text>
                          <Text style={{ color: COLORS.gray, ...FONTS.body5, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center' }}>{this.getDistanceofShop(item.lati, item.longi, 'top')}</Text>
                        </TouchableOpacity>
                      )
                      )
                    }

                  </ScrollView>
                </View>
              </>
              :
              <></>
            }
            <View
              style={{
                width: sliderWidth - 20,
                marginTop: 20,
                alignSelf: 'center',
                flexDirection: 'row',
                justifyContent: 'space-between'
              }}
            >
              <View
                style={{
                  flexDirection: 'row'
                }}
              >
                <Image
                  source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/3242765-200.png' }}
                  resizeMode="contain"
                  style={{
                    width: 20,
                    height: 20,
                    tintColor: COLORS.primary
                  }}
                />
                <Text
                  style={{
                    color: COLORS.black,
                    ...FONTS.body3,
                    fontWeight: 'bold',
                    marginLeft: 5
                  }}
                >{this.state.shopsFetched.length} Nearby</Text>
              </View>
            </View>
            <View
              style={{
                width: sliderWidth - 20,
                marginTop: 0,
                alignSelf: 'center',
              }}
            >
              {
                this.state.shopsFetched.map((item, index) =>
                (

                  <TouchableOpacity
                    style={{
                      height: 130,
                      width: '100%',
                      marginTop: 15,
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: 10,
                      borderBottomColor: COLORS.gray,
                      borderBottomWidth: 0.2,
                      opacity:item.live == "true" ? 1 : 0.6
                    }}
                    key={index}
                    onPress={() => {
                      item.live == "true" ?
                      this.props.navigation.navigate('ShopDetail', {
                      latitude: this.state.latitude,
                      longitude: this.state.longitude,
                      shopid: item.id,
                      phone: this.state.phone,
                      prescriptions: ''
                    })
                    :
                    alert("This shop is closed")
                  }}
                  >
                    {
                      item.profile_image ?
                    <ImageBackground source={{ uri: item.profile_image }} resizeMode="cover"
                      style={{
                        width: 120,
                        height: 100,
                        justifyContent: 'flex-end',
                        alignItems: 'center'
                      }}
                      imageStyle={{ borderRadius: 10 }}
                    >
                      <View
                        style={{
                          backgroundColor: 'rgba(0,0,0,0.3)',
                          height: 30,
                          width: '100%',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderBottomLeftRadius: 10,
                          borderBottomRightRadius: 10
                        }}
                      >
                        <Text style={{ color: COLORS.white, ...FONTS.body3, fontWeight: 'bold' }}>{item.discount_percentage}% OFF</Text>
                      </View>
                    </ImageBackground>
                    :
                    <View style={{ 
                      width: 120,
                      height: 100,  
                      backgroundColor: '#ccc',
                      borderRadius: 10,
                     }} />
                    }
                    {
                      item.badgetext != '' ?
                        <View
                          style={{
                            position: 'absolute',
                            top: 10,
                            left: 0,
                            padding: 5,
                            backgroundColor: item.badgebackgroundcolor,
                            borderRadius: 3
                          }}
                        >
                          <Text
                            style={{
                              color: item.badgetextcolor
                            }}
                          >
                            {item.badgetext}
                          </Text>
                        </View>
                        :
                        <></>
                    }

                    <View
                      style={{
                        marginLeft: 10,
                      }}
                    >
                      <Text
                        style={{
                          ...FONTS.h3,
                          fontWeight: 'bold',
                          color: COLORS.black
                        }}
                      >
                        {item.name.length > 22 ? item.name.substring(0, 22) + '..' : item.name}
                      </Text>
                      <View
                        style={{
                          alignItems: 'flex-start',
                          flexDirection: 'row'
                        }}
                      >
                        <Stars
                          display={item.rating * 1}
                          spacing={3}
                          count={5}
                          disabled={true}
                          starSize={13}
                          fullStar={{ uri: 'https://medwala.in/app_medwala/v1/appImages/star.png' }}
                          emptyStar={{ uri: 'https://medwala.in/app_medwala/v1/appImages/stargray.png' }}
                        />
                        <Text
                          style={{
                            marginLeft: 5
                          }}
                        >
                          {((item.rating) * 1).toFixed(2)} ({item.ratingcount})
                        </Text>
                      </View>
                      <Text
                        style={{
                          ...FONTS.body4,
                          color: COLORS.gray
                        }}
                      >
                        {item.area}
                      </Text>
                      {
                        item.categories_name &&
                        <Text
                        style={{
                          ...FONTS.body4,
                          color: COLORS.gray
                        }}
                      >
                        {item.categories_name}
                      </Text>
                      }                     
                      <Text
                        style={{
                          ...FONTS.body4,
                          color:item.live == "true" ? '#fff' : COLORS.gray,
                          // borderWidth:1,
                          paddingHorizontal:4,
                          paddingVertical:1,
                          borderRadius:4,
                          textAlign:'center',
                          marginVertical:1,
                          width:80,
                          backgroundColor:item.live == "true" ? 'green' : "#4444"
                        }}
                      >
                        {item.live == "true" ? "Open Now" : "Closed"}
                      </Text>
                      {this.getDistanceofShop(item.lati, item.longi, 'normal')}
                    </View>
                  </TouchableOpacity>
                )
                )
              }
            </View>
            {/* <View
                            style={{
                                width: sliderWidth - 20,
                                marginTop: 20,
                                alignSelf: 'center',
                                flexDirection: 'row',
                                justifyContent: 'space-between'
                            }}
                        >
                            <View
                                style={{
                                    flexDirection: 'row'
                                }}
                            >
                                <Image
                                    source={{ uri: 'https://icon-library.com/images/category-icon-png/category-icon-png-2.jpg' }}
                                    resizeMode="contain"
                                    style={{
                                        width: 20,
                                        height: 20,
                                        tintColor: COLORS.primary
                                    }}
                                />
                                <Text
                                    style={{
                                        color: COLORS.black,
                                        ...FONTS.body3,
                                        fontWeight: 'bold',
                                        marginLeft: 5
                                    }}
                                >Popular Segments</Text>
                            </View>
                            <Text
                                style={{
                                    color: COLORS.gray,
                                    ...FONTS.body3,
                                }}
                            >See All</Text>
                        </View>

                        <View
                            style={{
                                width: sliderWidth - 20,
                                marginTop: 20,
                                alignSelf: 'center',
                            }}
                        >
                            <ScrollView horizontal={true}
                                showsHorizontalScrollIndicator={false}
                            >

                                <View
                                    style={{
                                        width: 70,
                                        marginRight: 0,
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <Image
                                        source={{ uri: 'https://media.istockphoto.com/photos/tablet-of-pills-and-syrup-medicine-picture-id1015072450?k=20&m=1015072450&s=170667a&w=0&h=erno8OT-uUdPvtVAGPfhzO6oA3pzNQ4ElCcx6o-bKVU=' }}
                                        resizeMode="cover"
                                        style={{
                                            width: 60,
                                            height: 60,
                                            borderRadius: 50,
                                            borderColor: COLORS.primary,
                                            borderWidth: 2
                                        }}
                                    />
                                    <Text style={{ color: COLORS.black, ...FONTS.body5, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center', lineHeight: 18, marginTop: 3 }}>Alopathy</Text>
                                </View>

                                <View
                                    style={{
                                        width: 70,
                                        marginRight: 0,
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <Image
                                        source={{ uri: 'https://media.istockphoto.com/photos/tablet-of-pills-and-syrup-medicine-picture-id1015072450?k=20&m=1015072450&s=170667a&w=0&h=erno8OT-uUdPvtVAGPfhzO6oA3pzNQ4ElCcx6o-bKVU=' }}
                                        resizeMode="cover"
                                        style={{
                                            width: 60,
                                            height: 60,
                                            borderRadius: 50,
                                            borderColor: COLORS.primary,
                                            borderWidth: 2
                                        }}
                                    />
                                    <Text style={{ color: COLORS.black, ...FONTS.body5, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center', lineHeight: 18, marginTop: 3 }}>Alopathy</Text>
                                </View>

                                <View
                                    style={{
                                        width: 70,
                                        marginRight: 0,
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >
                                    <Image
                                        source={{ uri: 'https://media.istockphoto.com/photos/tablet-of-pills-and-syrup-medicine-picture-id1015072450?k=20&m=1015072450&s=170667a&w=0&h=erno8OT-uUdPvtVAGPfhzO6oA3pzNQ4ElCcx6o-bKVU=' }}
                                        resizeMode="cover"
                                        style={{
                                            width: 60,
                                            height: 60,
                                            borderRadius: 50,
                                            borderColor: COLORS.primary,
                                            borderWidth: 2
                                        }}
                                    />
                                    <Text style={{ color: COLORS.black, ...FONTS.body5, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center', lineHeight: 18, marginTop: 3 }}>Alopathy</Text>
                                </View>

                            </ScrollView>
                        </View> */}

          </View>
        </ScrollView>
        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          transparent={true}
          visible={this.state.modalVisible}
          onRequestClose={() => {
            this.handleLocationModalClose()
          }}
        >
          <TouchableOpacity
            style={{
              height: '50%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.handleLocationModalClose()}
          >
          </TouchableOpacity>
          <View
            style={{
              height: '50%',
              marginTop: 'auto',
              backgroundColor: COLORS.white,
              paddingHorizontal: 10,
              paddingVertical: 15
            }}>

            <Text
              style={{
                ...FONTS.body3,
                color: COLORS.black,
                fontWeight: 'bold',
                paddingBottom: 10
              }}
            >
              Select Location
            </Text>
            <ScrollView>
              <TouchableOpacity
                style={{
                  borderBottomColor: COLORS.lightGray,
                  borderBottomWidth: 1,
                  marginTop: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingBottom: 10
                }}
                onPress={() => this.getCurrentLocation()}
              >
                <View
                  style={{
                    width: '15%',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <Image
                    source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/my-location-1781168-1518099.png' }}
                    resizeMode="contain"
                    style={{
                      width: 20,
                      height: 20
                    }}
                  />
                </View>

                <View
                  style={{
                    width: '85%'
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.black,
                      ...FONTS.body3,
                    }}
                  >
                    Get Current Location
                  </Text>
                </View>

              </TouchableOpacity>
              {this.state.fetchedAddresses.map((item, index) =>
              (
                <TouchableOpacity
                  style={{
                    borderBottomColor: COLORS.lightGray,
                    borderBottomWidth: 1,
                    marginTop: 10,
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingBottom: 10
                  }}
                  key={index}
                  onPress={() => this.handleAddressChosedFromSavedAddresses(item.name, item.fulladdress, item.pincode, item.lati, item.longi)}
                >
                  <View
                    style={{
                      width: '15%',
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}
                  >
                    <Image
                      source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/address-icon-1746.png' }}
                      resizeMode="contain"
                      style={{
                        width: 20,
                        height: 20,
                        tintColor: COLORS.secondary
                      }}
                    />
                  </View>

                  <View
                    style={{
                      width: '85%'
                    }}
                  >
                    <Text
                      style={{
                        color: COLORS.black,
                        ...FONTS.body3,
                      }}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={{
                        color: COLORS.gray,
                        ...FONTS.body4
                      }}
                    >
                      {item.fulladdress}, {item.pincode}
                    </Text>
                  </View>

                </TouchableOpacity>
              )
              )
              }


            </ScrollView>
            <View
              style={{
                backgroundColor: 'white',
                paddingTop: 5
              }}
            >
              <TouchableOpacity
                onPress={() => this.handleNewLocationAdd()}
              >
                <LinearGradient
                  colors={[COLORS.primary, COLORS.secondary]}
                  style={{
                    height: 50,
                    width: sliderWidth - 40,
                    alignSelf: 'center',
                    backgroundColor: COLORS.primary,
                    paddingHorizontal: 30,
                    alignItems: 'center',
                    borderRadius: 10,
                    flexDirection: 'row',
                    justifyContent: 'center'
                  }}
                >
                  <Image
                    source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/location-arrow-9663a259d0c7a8f4884149be5b7227b8.png' }}
                    resizeMode="contain"
                    style={{
                      width: 25,
                      height: 25,
                      tintColor: COLORS.white
                    }}
                  />
                  <Text
                    style={{
                      color: COLORS.white,
                      ...FONTS.body3,
                      fontWeight: 'bold',
                      marginLeft: 10
                    }}
                  >
                    Add New Location
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
        )}
      </GlobalContext.Consumer>
    )
  }
}

export default Home;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
  sliderDot: {
    position: 'absolute',
    bottom: 0,
    flexDirection: 'row',
    alignSelf: 'center',
    padding: 30
  },
  dotActive: {
    margin: 3,
    color: 'black'
  },
  dotNotActive: {
    margin: 3,
    color: 'white'
  }
})