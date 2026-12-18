import React, { useState,useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { View, ImageBackground, Image, Text,
    StyleSheet,
    ScrollView,
    FlatList,
    TouchableOpacity,
    LogBox,
    Dimensions,
    Modal,
    ColorPropType,
    PermissionsAndroid,
    ActivityIndicator,
    Alert,
    Platform,
    StatusBar
} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { COLORS, SIZES, FONTS, icons, images } from "../constants"// Adjust import paths as needed
// import Geolocation from '@react-native-community/geolocation';
import Geolocation from 'react-native-geolocation-service';
import messaging from '@react-native-firebase/messaging';
import GlobalContext from '../GlobalState';
import Icon from 'react-native-vector-icons/FontAwesome';
import ImageSlider from 'react-native-image-slider';
import * as geolib from 'geolib';
import Stars from 'react-native-stars';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Carousel from 'react-native-reanimated-carousel';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient'

const sliderWidth = Dimensions.get('window').width;

const Home = ({ navigation, route, user, handler, shopDetailPageLoginDetails, skiploginfuction ,updatelatLong}) => {
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [deliverToName, setDeliverToName] = useState('');
  const [deliverTo, setDeliverTo] = useState('');
  const [showLocationPage, setShowLocationPage] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [shops, setShops] = useState([]);
  const [error, setError] = useState(null);
  const [shopsFetched, setShopsFetched] = useState([]);
  const [shopsFetchedByRating, setShopsFetchedByRating] = useState([]);
  const [phone, setPhone] = useState('');
  const [fetchedAddresses, setFetchedAddresses] = useState([]);
  const [focusedFirstTime, setFocusedFirstTime] = useState(true);
  const [recentVisitShops, setRecentVisitShops] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [sliderImages, setImages] = useState([]);

  const loadingShops = useRef(false);
  const coordsRef = useRef(null); // last coords used to fetch shops (for silent refresh)
  const isMounted = useRef(true);

  useEffect(() => {
    console.log("Home Mounted",user);
    isMounted.current = true;

    const unsubscribeMessages = registerForNotifications();
    subscribeToNotificationTopic('allDevices');

    if (user !== '') {
      const u = JSON.parse(user);
      setPhone(u.phone);
      getShopsVisitedRecently(u.phone);
      getUserWishList(u.phone);
    }

    if (shopDetailPageLoginDetails !== '') {
      const d = shopDetailPageLoginDetails;
      getBack(d.lati, d.longi);
    } else {
      getCurrentLocation();
    }

    getAllSliders();

    LogBox.ignoreLogs([
      "[react-native-gesture-handler] Seems like you're using an old API ..."
    ]);

    if (phone !== '') {
      const unsubscribe = navigation.addListener('focus', () => {
        getUserAddresses();
        if (deliverToName === '' && !focusedFirstTime) {
          setModalVisible(true);
        }
      });
      return unsubscribe;
    }

    const timer = setTimeout(() => setFocusedFirstTime(false), 1000);

    return () => {
      unsubscribeMessages && unsubscribeMessages();
      clearTimeout(timer);
      isMounted.current = false;
    };

  }, []);

  // Shop status may change while the app is in background (push shown in tray only):
  // refresh when the app returns to foreground and when this tab regains focus.
  useEffect(() => {
    const sub = AppState.addEventListener('change', st => {
      if (st === 'active') refreshShopsRef.current();
    });
    const unsubFocus = navigation.addListener('focus', () => refreshShopsRef.current());
    return () => { sub.remove(); unsubFocus(); };
  }, []);

  const getUserWishList = (phone) => {
    fetch('https://medwala.in/app_medwala/v1/reqAllWishlist.php?favouritspage=1', {
      method: 'post',
      header: { 'Accept': 'application/json', 'Content-type': 'application/json' },
      body: JSON.stringify({ reqId: '65967895b68thhgfbthdurvsd5v65876bginmgj', phone })
    })
      .then(res => res.json())
      .then(json => {
        if (json === 'nodata') setWishlist([]);
        else if (typeof json !== 'string') setWishlist(json);
      })
      .catch(e => alert(e));
  };

  const getUserAddresses = () => {
    const URL =
      latitude !== ''
        ? 'https://medwala.in/app_medwala/v1/fetchUserAddesses.php'
        : 'https://medwala.in/app_medwala/v1/fetchUserAddesses.php?withoutLatlng=1';

    const body =
      latitude !== ''
        ? { reqId: 'dduwenrx38ryc83rf823r8f9ur9w3ur32ru32r', phone, latitude, longitude }
        : { reqId: 'dduwenrx38ryc83rf823r8f9ur9w3ur32ru32r', phone };

    fetch(URL, {
      method: 'post',
      header: { 'Accept': 'application/json', 'Content-type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(r => r.json())
      .then((json) => {
        console.log("Fetched Addresses:",json);
        json.response === 'Success' ? setFetchedAddresses(json.addresses) : alert(json)})
      .catch(e => alert(e));
  };

  const getAllSliders = () => {
    fetch('https://medwala.in/app_medwala/v1/getHomePageSliders.php', {
      method: 'post',
      body: JSON.stringify({ reqId: 'ina7q7r37ifa379n3f023f8839280894cn24hgnrwrc9r23y238' })
    })
      .then(r => r.json())
      .then(json => {
        setImages(json)
    })
      .catch(e => console.log(e));
  };

  const getShopsForThisLocation = (latitude,longitude) => {
    console.log("loadingShops",latitude,
    longitude,
    phone);
    if (loadingShops.current) return;
    loadingShops.current = true;
    coordsRef.current = { latitude, longitude };

    fetch('https://medwala.in/app_medwala/v1/getShopsForLocation.php', {
      method: 'post',
      headers: { 'Accept': 'application/json', 'Content-type': 'application/json' },
      body: JSON.stringify({
        reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
        latitude,
        longitude,
        phone
      })
    })
      .then(r => r.json())
      .then(json => {
        loadingShops.current = false;
        if (json.response === 'Success') {
        
          setShopsFetched(json.shops_fetched);
          setShopsFetchedByRating(json.shops_fetched_rating);
          setIsLoading(false);
          loadingShops.current = false;
          if (shopDetailPageLoginDetails !== '') {
            navigation.navigate('ShopDetail', {
              latitude,
              longitude,
              shopid: shopDetailPageLoginDetails.shopid,
              prescriptions: shopDetailPageLoginDetails.prescriptions,
              phone
            });
          }
        }
      })
      .catch(e => { loadingShops.current = false; console.log("error", e); });
  };

  // Silently re-fetch the shop list (open/closed status) for the last used location
  const refreshShops = () => {
    const c = coordsRef.current;
    if (c) getShopsForThisLocation(c.latitude, c.longitude);
  };
  const refreshShopsRef = useRef(refreshShops);
  refreshShopsRef.current = refreshShops;

  const getShopsVisitedRecently = (phone) => {
    fetch('https://medwala.in/app_medwala/v1/getShopsForLocation.php?recent=1', {
      method: 'post',
      body: JSON.stringify({ reqId: 'sdasagfdbttyjbukyujytj', phone })
    })
      .then(r => r.json())
      .then(json => json.response === 'Success'
        ? setRecentVisitShops(json.allshops)
        : alert(json))
      .catch(e => console.log(e));
  };

  // ---------------------- PERMISSIONS ----------------------

  const requestLocationPermission = async () => {
    if (Platform.OS !== 'android') return true;
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (e) {
      return false;
    }
  };

  const fetchLocationDetails = async (lat, lng) => {
    console.log("Fetching location details for:", lat, lng);
    try {
      const resp = await fetch('https://medwala.in/app_medwala/v1/reqLocationFromLatLong.php', {
        method: 'POST',
        body: JSON.stringify({
          reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
          latitude: lat,
          longitude: lng
        })
      });

      const data = await resp.json();
      if (!isMounted.current) return;

      if (data.response === 'Success') {
        console.log("Location details fetched:", data);
        setDeliverToName(data.location_name);
        setDeliverTo(data.location_address);
        getShopsForThisLocation(lat,lng);
        if(phone != ''){
          getUserAddresses();
        }
      }

    } catch (err) {
      console.log(err);
    }
  };

  const handleLocationReceived = (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
    fetchLocationDetails(lat, lng);
    setShowLocationPage(true);
    setTimeout(function () {
        setShowLocationPage(false);
      }.bind(this), 5000);
  };

  const getCurrentLocation = async () => {
    const perm = await requestLocationPermission();
    if (!perm) {
      Alert.alert("Permission Denied", "Cannot access location");
      return;
    }
    setIsLoading(true);
    Geolocation.getCurrentPosition(
      pos => {
        if (!isMounted.current) return;
        let { latitude: lat, longitude: lng } = pos.coords;
        handleLocationReceived(lat, lng);
        updatelatLong(lat, lng);
      },
      err => {
        console.log("Error",err);
        if (!isMounted.current) return;
        if (err.code === 1) collectLocationPermission();
        else {
          setModalVisible(true);
          setIsLoading(false);
          getUserAddresses();
        }
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 30000 }
    );
  };

  const collectLocationPermission = () => {
    if (Platform.OS === 'android') {
      AskPermission(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
    } else if (Platform.OS === 'ios') {
      Geolocation.requestAuthorization('whenInUse');
      getCurrentLocation();
    }
  };

  const AskPermission = async (permission) => {
    try {
      const granted = await PermissionsAndroid.request(permission);
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        getCurrentLocation();
      } else {
        alert("Location Permission Denied");
        locationDeniedHandle();
      }
    } catch (err) {
      console.warn(err);
    }
  };

  const getBack = (lat, lng) => {
    setLatitude(lat);
    setLongitude(lng);
    setIsLoading(true);
    updatelatLong(lat, lng);

    fetch('https://medwala.in/app_medwala/v1/reqLocationFromLatLong.php', {
      method: 'post',
      body: JSON.stringify({ reqId: 'duhyqi...', latitude: lat, longitude: lng })
    })
      .then(r => r.json())
      .then(json => {
        if (json.response === 'Success') {
          setDeliverToName(json.location_name);
          setDeliverTo(json.location_address);
          getShopsForThisLocation(lat, lng);
        }
      })
      .catch(e => console.log(e));
  };

  const handleNewLocationAdd = () => {
    setModalVisible(false);
    navigation.push("SearchLocations", {
      phone,
      getback: getBack
    });
  };

  const getDistanceofShop = (lat, lng, type) => {
    if (latitude == null || longitude == null || lat == null || lng == null) {
        return <Text style={{ ...FONTS.body4, color: COLORS.gray }}>N/A</Text>;
    }
    const d = geolib.getDistance(
      { latitude, longitude },
      { latitude: lat, longitude: lng }
    ) / 1000;

    return (
      <Text style={{ ...FONTS.body4, color: COLORS.gray }}>
        {d.toFixed(1)} {type === 'top' ? 'Kms' : 'Kms Away'}
      </Text>
    );
  };

  const handleLocationModalClose = ()=>{
    setModalVisible(false);
  }
  const handleAddressChosedFromSavedAddresses = (name, address, pincode, lat, lng)=> {
    setLatitude(lat);
    setLongitude(lng);
    setDeliverToName(name);
    setDeliverTo(address);
    setModalVisible(false);
    setIsLoading(true);
    updatelatLong(lat, lng);
    setTimeout(function () {
      getShopsForThisLocation(lat, lng);
    }, 1000);
    // this.setState({
    //   latitude: lat,
    //   longitude: lng,
    //   deliverToName: name,
    //   deliverTo: address, pincode,
    //   modalVisible: false,
    //   isLoading: true
    // })
    // this.props.updatelatLong(lat, lng);
    // setTimeout(function () {
    //   this.getShopsForThisLocation();
    // }.bind(this), 1000);
  }
  // ------------- NOTIFS ----------------

  const registerForNotifications = () => {
    return messaging().onMessage(async remoteMessage => {
      const { type } = remoteMessage.data || {};
      console.log("Notification received:", remoteMessage);
      // Shop went live/closed -> refresh the list so the badge updates
      refreshShopsRef.current();
      if (type) callRequiredApi(type);
    });
  };

  const subscribeToNotificationTopic = (topic) => {
    messaging().subscribeToTopic(topic);
  };

  const callRequiredApi = (type) => {
    switch (type) {
      case "reqLocationFromLatLong":
        // getShopsForThisLocation();
        break;
      case "getShopsVisitedRecently":
        getShopsVisitedRecently(phone);
        break;
      default:
        console.log("Invalid type", type);
    }
  };
  if(isLoading){
    return(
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
   ) 
    }
if(showLocationPage){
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
          >{deliverToName}</Text>
          <Text
            style={{
              color: COLORS.gray,
              marginTop: 10,
              ...FONTS.body3,
              fontWeight: 'bold'
            }}
          >{deliverTo}</Text>
        </View>
      </ImageBackground>
    )
}
  return (
    <>
    <SafeAreaInsetsContext.Consumer>
        {insets => (
        <GlobalContext.Consumer>
 {(context) => (
        <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: 'white',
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
                  >{deliverToName == '' ? 'Select Location' : deliverToName}</Text>
                </View>
                <TouchableOpacity
                  style={{
                    flexDirection: 'row',
                  }}
                  onPress={() => setModalVisible(true)}
                >
                  <Text
                    style={{
                      color: COLORS.gray,
                      ...FONTS.body5
                    }}
                  >{deliverTo == '' ? 'Click Here To Select Address' : deliverTo}</Text>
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
                onPress={() => phone != '' ? navigation.navigate('Notifications', { phone: JSON.parse(user).phone }) : skiploginfuction()}
              >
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
              onPress={() => navigation.navigate('SearchPageHome', {
                latitude: latitude,
                longitude: longitude,
                user: user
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
            <View
              style={{
                height: 200,
                backgroundColor: '#444',
                marginTop: 15
              }}
            >
<Carousel
  width={sliderWidth}
  height={200}
  autoPlay
  autoPlayInterval={3000}
  data={sliderImages}
  renderItem={({item}) => (
  <Image width={'100%'} height={200} source={{uri:item}} />
  )}
 />
            </View>
            {
                recentVisitShops.length > 0 && (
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
                          recentVisitShops.map((item, index) =>
                          (
    
                            <TouchableOpacity
                              style={{
                                width: 100,
                                marginRight: 12,
                                opacity:item.live == "true" ? 1 : 0.6
                              }}
                              onPress={() => {
                                item.live == "true" ?
                                navigation.navigate('ShopDetail', {
                                latitude: latitude,
                                longitude: longitude,
                                shopid: item.id,
                                phone: phone,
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
                              <Text style={{ color: COLORS.gray, ...FONTS.body5, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center' }}>{getDistanceofShop(item.lati, item.longi, 'top')}</Text>
                            </TouchableOpacity>
                          )
                          )
                        }
    
                      </ScrollView>
                    </View>
                  </>  
                )
            }
            {
                wishlist.length > 0 && (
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
                          wishlist?.map((item, index) =>
                          (
    
                            <TouchableOpacity
                              style={{
                                width: 100,
                                marginRight: 12
                              }}
                              onPress={() => navigation.navigate('ShopDetail', {
                                latitude: latitude,
                                longitude: longitude,
                                shopid: item.id,
                                phone: phone,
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
                              <Text style={{ color: COLORS.gray, ...FONTS.body5, fontWeight: 'bold', alignSelf: 'center', textAlign: 'center' }}>{getDistanceofShop(item.lati, item.longi, 'top')}</Text>
                            </TouchableOpacity>
                          )
                          )
                        }
    
                      </ScrollView>
                    </View>
                  </>   
                )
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
                >{shopsFetched.length} Nearby</Text>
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
                shopsFetched.map((item, index) =>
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
                      navigation.navigate('ShopDetail', {
                      latitude: latitude,
                      longitude: longitude,
                      shopid: item.id,
                      phone: phone,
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
                      {getDistanceofShop(item.lati, item.longi, 'normal')}
                    </View>
                  </TouchableOpacity>
                )
                )
              }
            </View>
            </View>
            <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => {
            handleLocationModalClose()
          }}
        >
          <TouchableOpacity
            style={{
              height: '50%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => handleLocationModalClose()}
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
                onPress={() => getCurrentLocation()}
              >
                <View
                  style={{
                    width: '15%',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <Image
                    source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/my-location-1781168-1518099.webp' }}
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
              {fetchedAddresses.map((item, index) =>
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
                  onPress={() => handleAddressChosedFromSavedAddresses(item.name, item.fulladdress, item.pincode, item.lati, item.longi)}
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
                onPress={() => handleNewLocationAdd()}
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
        </ScrollView>
        </SafeAreaView>
 )}
        </GlobalContext.Consumer>
        )}
  </SafeAreaInsetsContext.Consumer>
</>
  );
};

export default Home;