import React, { Component } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
  Dimensions,
  ActivityIndicator,
  Modal,
  ColorPropType,
  BackHandler,
  TouchableHighlight,
  Linking,
  Platform
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context';
// import { SliderBox } from "react-native-image-slider-box";
import ImageSlider from 'react-native-image-slider';
import SkeletonContent from 'react-native-skeleton-content-nonexpo';
import * as geolib from 'geolib';
import Stars from 'react-native-stars';
import ImagePicker from 'react-native-image-crop-picker';
//import { RNCamera } from 'react-native-camera';
import Carousel from 'react-native-reanimated-carousel';

import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { CommonActions } from '@react-navigation/native';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class ShopDetail extends Component {
  constructor(props) {
    super(props);
    this.state = {
      images: [],
      modalVisible: false,
      modalTitle:"",
      isLoading: true,
      latitude: this.props.route.params['latitude'],
      longitude: this.props.route.params['longitude'],
      shopID: this.props.route.params['shopid'],
      phone: this.props.route.params['phone'],
      shopDetail: '',
      shopDistance: '',
      prescriptions: [],
      thisShopWishlisted: false,
      dialogBox: false,
      wishlistStatus: true,
      cameraon: false,
      myPrescriptionslModal: false,
      fetchedPrescriptopns: [],
      isLoadingPrescriptions: true,
      loadingImagesFromSelectedPrescription: false
    };
  }
  loginFromShopDetails() {
    this.props.loginAtShopDetailPage(this.state.latitude, this.state.longitude, this.state.shopID, this.state.shopDetail, this.state.prescriptions);
  }
  getPrescriptions() {
    fetch('https://medwala.in/app_medwala/v1/fetchAllUserPrescriptions.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: '8237rx9823r79n83892krxu3u29rasu32nu823brmxy23',
        phone: this.state.phone
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        //console.log(responseJson)
        if (responseJson == 'nodata') {
          this.setState({ fetchedPrescriptopns: [], isLoadingPrescriptions: false });
        }
        else {
          this.setState({ fetchedPrescriptopns: responseJson, isLoadingPrescriptions: false });
        }
      })
      .catch((error) => {
        alert(error);
      });
  }
  getPrescriptionPhotos(quoteid) {
    this.setState({
      myPrescriptionslModal: false,
      loadingImagesFromSelectedPrescription: true
    })
    fetch('https://medwala.in/app_medwala/v1/fetchAllUserPrescriptions.php?getPrescriptionPhotos=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'mc8w489tmc7tm839389mu3mu8ux9348mu3',
        quoteid: quoteid
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {

        responseJson.forEach(element => {

          this.setState({
            prescriptions: [
              ...this.state.prescriptions,
              { "URI": element, "base64": '', "uniqid": Math.floor(100000 + Math.random() * 900000) }
            ],
            loadingImagesFromSelectedPrescription: false
          })

        });

      })
      .catch((error) => {
        alert(error);
      });
  }
  backAction = () => {
    if (this.state.cameraon == true) {
      this.setState({
        cameraon: false
      })
      return true;
    }
  };
  componentDidMount() {
    if (this.props.route.params['prescriptions'] != '') {
      //console.log('ran ran')
      this.setState({
        prescriptions: this.props.route.params['prescriptions']
      })
    }
    if (this.state.phone != '') {
      this.getUserWishList();
      this.getPrescriptions();
    }
    this.fetchShopDetails();
    this.backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      this.backAction
    );
  }
  componentWillUnmount() {
    this.backHandler.remove();
  }
  getUserWishList = () => {
    fetch('https://medwala.in/app_medwala/v1/reqAllWishlist.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: '65967895b68thhgfbthdurvsd5v65876bginmgj',
        phone: this.state.phone
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        //console.log(responseJson)
        if (responseJson == 'nodata') {
          this.setState({ thisShopWishlisted: false })
        }
        else {

          if (responseJson.filter((response) => response.shopid == this.state.shopID) != '') {
            this.setState({ thisShopWishlisted: true })
          }
        }

      })
      .catch((error) => {
        alert(error);
      });
  }
  handleWishlistButtonClick() {
    //console.log('yes')
    if (this.state.thisShopWishlisted == true) {
      this.setState({
        thisShopWishlisted: false,
        dialogBox: true,
        wishlistStatus: false
      })
      setTimeout(
        function () {
          this.setState({
            dialogBox: false
          })
        }
          .bind(this),
        1000
      );
    }
    else {
      this.setState({
        thisShopWishlisted: true,
        dialogBox: true,
        wishlistStatus: true
      })
      setTimeout(
        function () {
          this.setState({
            dialogBox: false
          })
        }
          .bind(this),
        1000
      );
    }
    fetch('https://medwala.in/app_medwala/v1/reqAllWishlist.php?handlewishlist=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'n372aoxyf3890qxiul38zawulfu039fuf348rfcwhf',
        phone: this.state.phone,
        shopid: this.state.shopID
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        if (responseJson != 'Success') {
          alert(responseJson);
        }
      })
      .catch((error) => {
        alert(error);
      });
  }
  fetchShopDetails() {
    fetch('https://medwala.in/app_medwala/v1/fetchShopDetails.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'as7ndyiq37yiqu38dm13dum2390uf0293fu0',
        latitude: this.state.latitude,
        longitude: this.state.longitude,
        shopid: this.state.shopID,
        phone: this.state.phone
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        console.log(responseJson)
        if (responseJson['response'] == 'Success') {
          const getDistance = geolib.getDistance(
            { latitude: this.state.latitude, longitude: this.state.longitude },
            { latitude: responseJson['shopDetail'].lati, longitude: responseJson['shopDetail'].longi }
          );
          this.setState({
            shopDetail: responseJson['shopDetail'],
            images: responseJson['galleryimages'],
            isLoading: false,
            shopDistance: (getDistance / 1000).toFixed(1)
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
  handleImageAddFromGallery() {
    ImagePicker.openPicker({
      multiple: true,
      includeBase64: true,
      compressImageQuality: 0.5
    }).then(images => {
      for (let imageObject of images) {
        this.setState({
          prescriptions: [
            ...this.state.prescriptions,
            { "URI": imageObject.path, "base64": imageObject.data, "uniqid": Math.floor(100000 + Math.random() * 900000) }
          ],
          modalVisible: false
        })
      }
    });
  }
  removeImage = (uniqid) => {
    //console.log('Remove Image ', uri)
    this.setState({
      prescriptions: this.state.prescriptions.filter((prescriptions) => prescriptions.uniqid != uniqid)
    })
  }
  // takePicture = async () => {
  //     if (this.camera) {
  //         const options = { quality: 0.5, base64: true };
  //         const data = await this.camera.takePictureAsync(options);
  //         this.setState({
  //             prescriptions: [
  //                 ...this.state.prescriptions,
  //                 { "URI": data.uri, "base64": data.base64, "uniqid": Math.floor(100000 + Math.random() * 900000) }
  //             ],
  //             modalVisible: false,
  //             cameraon: false
  //         })
  //     }
  // };
  takePicture() {
    ImagePicker.openCamera({
      width: 300,
      height: 400,
      cropping: true,
      includeBase64: true,
      compressImageQuality: 0.5
    }).then(image => {
      this.setState({
        prescriptions: [
          ...this.state.prescriptions,
          { "URI": image.path, "base64": image.data, "uniqid": Math.floor(100000 + Math.random() * 900000) }
        ],
        modalVisible: false
      })
    })
    .catch(error => {
      // USER CANCELLED CAMERA
      if (error.code === 'E_PICKER_CANCELLED') {
        return; // do nothing
      }
    });
  };
  handleBackPress = () => {
    const { navigation } = this.props;

    if (!navigation) return;

    const state = navigation.getState();
    const currentIndex = state?.index ?? 0;

    if (currentIndex > 0) {
      console.log("currentIndex",currentIndex);
      // Go back if possible
      navigation.dispatch(CommonActions.goBack());
    } else {
      // Reset to HomeScreen if no back stack
      // navigation.dispatch(
      //   CommonActions.reset({
      //     index: 0,
      //     routes: [{ name: 'HomeScreen' }],
      //   })
      // );
    }
  };

  render() {
    if (this.state.isLoading == true) {
      return (
        <SafeAreaView>
           {/* <SkeletonContent
            containerStyle={{ flex: 1, width: '100%' }}
            isLoading={true}
            layout={[
              { key: Math.floor(Math.random() * 1000000) + 1, width: '100%', height: 50, borderRadius: 10, marginBottom: 6, marginTop: 5 },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 150, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
              { key: Math.floor(Math.random() * 1000000) + 1, width: 180, height: 30, borderRadius: 10, marginBottom: 6, marginTop: 10, marginLeft: 20 },
              { key: Math.floor(Math.random() * 1000000) + 1, width: 180, height: 30, borderRadius: 10, marginBottom: 6, marginTop: 5, marginLeft: 20 },
              { key: Math.floor(Math.random() * 1000000) + 1, width: 180, height: 30, borderRadius: 10, marginBottom: 6, marginTop: 5, marginLeft: 20 },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 100, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
              { key: Math.floor(Math.random() * 1000000) + 1, width: 180, height: 30, borderRadius: 10, marginBottom: 6, marginTop: 30, marginLeft: 20 },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 150, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
              { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 100, borderRadius: 10, marginBottom: 6, marginTop: 10, marginHorizontal: 20, alignSelf: 'center' },
            ]}
          >
           </SkeletonContent> */}
          <SkeletonPlaceholder>
          <View style={{ flex: 1, width: '100%' }}>
            {/* Top Bar */}
            <View
              style={{
                width: '100%',
                height: 50,
                borderRadius: 10,
                marginBottom: 6,
                marginTop: 5,
              }}
            />
  
            {/* Banner Image */}
            <View
              style={{
                width: sliderWidth - 40,
                height: 150,
                borderRadius: 10,
                marginBottom: 6,
                marginTop: 10,
                alignSelf: 'center',
              }}
            />
  
            {/* Text Lines */}
            <View
              style={{
                width: 180,
                height: 30,
                borderRadius: 10,
                marginBottom: 6,
                marginTop: 10,
                marginLeft: 20,
              }}
            />
            <View
              style={{
                width: 180,
                height: 30,
                borderRadius: 10,
                marginBottom: 6,
                marginTop: 5,
                marginLeft: 20,
              }}
            />
            <View
              style={{
                width: 180,
                height: 30,
                borderRadius: 10,
                marginBottom: 6,
                marginTop: 5,
                marginLeft: 20,
              }}
            />
  
            {/* Section Box */}
            <View
              style={{
                width: sliderWidth - 40,
                height: 100,
                borderRadius: 10,
                marginBottom: 6,
                marginTop: 10,
                alignSelf: 'center',
              }}
            />
  
            {/* Title */}
            <View
              style={{
                width: 180,
                height: 30,
                borderRadius: 10,
                marginBottom: 6,
                marginTop: 30,
                marginLeft: 20,
              }}
            />
  
            {/* Another Section */}
            <View
              style={{
                width: sliderWidth - 40,
                height: 150,
                borderRadius: 10,
                marginBottom: 6,
                marginTop: 10,
                alignSelf: 'center',
              }}
            />
  
            {/* Last Box */}
            <View
              style={{
                width: sliderWidth - 40,
                height: 100,
                borderRadius: 10,
                marginBottom: 6,
                marginTop: 10,
                alignSelf: 'center',
              }}
            />
          </View>
        </SkeletonPlaceholder>
        </SafeAreaView>
      );
    }
    if (this.state.cameraon == true) {
      return (
        <View style={styles.container}>
          {/* <RNCamera
                        ref={ref => {
                            this.camera = ref;
                        }}
                        style={styles.preview}
                        type={RNCamera.Constants.Type.back}
                        flashMode={RNCamera.Constants.FlashMode.off}
                        androidCameraPermissionOptions={{
                            title: 'Permission to use camera',
                            message: 'We need your permission to use your camera',
                            buttonPositive: 'Ok',
                            buttonNegative: 'Cancel',
                        }}
                    /> */}
          {/* <View style={{ flex: 0, flexDirection: 'row', justifyContent: 'center' }}>
                        <TouchableOpacity onPress={() => this.setState({ cameraon: false })} style={styles.capture}>
                            <Text style={{ fontSize: 14 }}> Cancel </Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={this.takePicture.bind(this)} style={styles.capture}>
                            <Text style={{ fontSize: 14 }}> Capture </Text>
                        </TouchableOpacity>
                    </View> */}
        </View>
      )
    }
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.white,
        }}
      >
        <LinearGradient
          colors={[COLORS.headerColor_1, COLORS.headerColor_2]}
          style={{
            width: '100%',
            height: 50,
            flexDirection: 'row',
            paddingHorizontal: 20,
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <TouchableOpacity
            // onPress={() => this.props.navigation.goBack()}
            onPress={this.handleBackPress}
          >
            <Image
              source={icons.back_arrow}
              resizeMode="cover"
              style={{
                width: 20,
                height: 20,
                tintColor: COLORS.gray,
              }}
            />
          </TouchableOpacity>
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={{
                color: COLORS.gray,
                ...FONTS.h3,
                fontWeight: 'bold'
              }}
            >
              {this.state.shopDetail.name.length > 22 ? this.state.shopDetail.name.substring(0, 22) + '..' : this.state.shopDetail.name}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => this.handleWishlistButtonClick()}
          >
            <Image
              source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/wishlist_icon.png' }}
              resizeMode="contain"
              style={{
                width: 25,
                height: 25,
                tintColor: this.state.thisShopWishlisted == true ? COLORS.secondary : COLORS.gray
              }}
            />
          </TouchableOpacity>
        </LinearGradient>
        <ScrollView>
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              paddingBottom: 50
            }}
          >
            {/* <SliderBox
                            images={this.state.images}
                            sliderBoxHeight={160}
                            onCurrentImagePressed={index => console.warn(`image ${index} pressed`)}
                            dotColor="#FFEE58"
                            inactiveDotColor="#90A4AE"
                            ImageComponentStyle={{ borderRadius: 10, width: sliderWidth - 40, marginTop: 20 }}
                        /> */}
            <View
              style={{
                height: 200,
                marginTop: 10,
                backgroundColor: '#444',
                marginHorizontal: 10,
                borderRadius: 10,
                overflow: 'hidden'
              }}
            >
              <Carousel
  width={sliderWidth}
  height={200}
  autoPlay
  autoPlayInterval={3000}
  data={this.state.images}
  renderItem={({item}) => (
  <Image width={'100%'} height={200} source={{uri:item}} />
  )}
 />
            </View>
            <View
              style={{
                marginTop: 10,
                marginHorizontal: 10,
                backgroundColor: '#f0f0f0',
                borderRadius: 15,
                flexDirection: 'row',
                paddingHorizontal: 10,
                paddingVertical: 20
              }}
            >
              <View
                style={{
                  width: '70%',
                  justifyContent: 'center'
                }}
              >
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: '600',
                    color: COLORS.black,
                  }}
                >{this.state.shopDetail.name}</Text>
                <Text
                  style={{
                    ...FONTS.body4,
                    color: COLORS.gray,
                  }}
                >{this.state.shopDetail.address.substring(0, 35)}.. {this.state.shopDetail.area}</Text>
              </View>
              <View
                style={{
                  width: '30%',
                  alignItems: 'flex-end',
                  justifyContent: 'center'
                }}
              >
                {/* RATING AND REVIEWS */}

                <View
                  style={{
                    width: '80%',
                    backgroundColor: COLORS.white,
                    borderColor: COLORS.secondary,
                    borderWidth: 1,
                    borderRadius: 20,
                    overflow: 'hidden',
                    height: 80
                  }}
                >
                  <View
                    style={{
                      backgroundColor: COLORS.secondary,
                      height: 30,
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexDirection: 'row'
                    }}
                  >
                    <Text
                      style={{
                        color: COLORS.white,
                        fontSize: 16,
                        fontWeight: '600'
                      }}
                    >
                      {((this.state.shopDetail.rating) * 1).toFixed(2)}
                    </Text>
                    <Stars
                      display={this.state.shopDetail.rating * 1}
                      spacing={3}
                      count={1}
                      disabled={true}
                      starSize={10}
                      fullStar={{ uri: 'https://medwala.in/app_medwala/v1/appImages/star.png' }}
                      emptyStar={{ uri: 'https://medwala.in/app_medwala/v1/appImages/stargray.png' }}
                    />
                  </View>
                  <View
                    style={{
                      height: 40,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: COLORS.black,
                        fontSize: 16,
                        fontWeight: '600'
                      }}
                    >
                      {this.state.shopDetail.ratingcount}
                    </Text>
                    <Text
                      style={{
                        color: COLORS.black,
                        fontSize: 14,
                        fontWeight: '400'
                      }}
                    >
                      Reviews
                    </Text>
                  </View>

                </View>

              </View>
            </View>
            <View
              style={{
                marginTop: 10,
                marginHorizontal: 10,
                backgroundColor: '#f0f0f0',
                borderRadius: 15,
                flexDirection: 'row',
                paddingHorizontal: 10,
                paddingVertical: 20
              }}
            >
              <View
                style={{
                  width: '49%',
                  alignItems: 'center',
                  flexDirection: 'row'
                }}
              >
                <Image source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/delivery.png' }}
                  style={{
                    height: 30,
                    width: 30
                  }}
                />
                <View
                  style={{
                    marginLeft: 15
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.gray,
                      fontSize: 10,
                      fontWeight: '600'
                    }}
                  >Shop Distance</Text>
                  <Text
                    style={{
                      color: COLORS.black,
                      fontSize: 15,
                      fontWeight: '400'
                    }}
                  >{this.state.shopDistance} Kms Away</Text>
                </View>
              </View>
              <View
                style={{
                  width: '49%',
                  alignItems: 'center',
                  flexDirection: 'row'
                }}
              >
                <Image source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/discount.png' }}
                  style={{
                    height: 30,
                    width: 30
                  }}
                />
                <View
                  style={{
                    marginLeft: 15
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.gray,
                      fontSize: 10,
                      fontWeight: '600'
                    }}
                  >Discount</Text>
                  <Text
                    style={{
                      color: COLORS.black,
                      fontSize: 15,
                      fontWeight: '400'
                    }}
                  >Upto {this.state.shopDetail.discount_percentage}% OFF</Text>
                </View>
              </View>
            </View>



            <View
              style={{
                paddingHorizontal: 10,

              }}
            >
              {
                this.state.shopDistance > this.state.shopDetail.deliverydistance * 1 ?

                  <Text
                    style={{
                      ...FONTS.body3,
                      color: COLORS.secondary,
                      marginTop: 10,
                      fontWeight: 'bold'
                    }}
                  >
                    Sorry ! Currently Not Delivering At Your Location ..
                  </Text>
                  :
                  <>
                    <Text
                      style={{
                        color: COLORS.black,
                        marginTop: 20,
                        fontSize: 15,
                        fontWeight: '600'
                      }}
                    >Want to Place An Order?</Text>
                    {
                      this.state.prescriptions == '' ?
                        <>
                          <View
                            style={{
                              borderRadius: 15,
                              flexDirection: 'row',
                              paddingVertical: 20,
                              justifyContent: 'space-between'
                            }}
                          >
                            <TouchableOpacity
                              onPress={() => this.setState({
                                modalVisible: true,
                                modalTitle:"Upload Your Prescriptions"
                              })}
                              style={{
                                width: '48%',
                              }}
                            >
                              <LinearGradient
                                colors={['#fcc500', '#ffffff']}
                                start={{ x: 0.0, y: 0.25 }} end={{ x: 1.0, y: 0.7 }}
                                style={{
                                  justifyContent: 'center',
                                  borderColor: '#fcc500',
                                  borderWidth: 1,
                                  padding: 20,
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                  borderRadius: 10
                                }}
                              >
                                <View
                                  style={{
                                    width: '70%',
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: COLORS.black,
                                      fontSize: 13,
                                      fontWeight: '600'
                                    }}
                                  >Have a prescription?</Text>
                                  <Text
                                    style={{
                                      color: COLORS.gray,
                                      fontSize: 8,
                                      fontWeight: '600'
                                    }}
                                  >Great! Upload prescription now</Text>
                                  <View
                                    style={{
                                      marginTop: 10,
                                      backgroundColor: COLORS.white,
                                      padding: 5,
                                      borderRadius: 25,
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                  >
                                    <Text style={{ color: COLORS.black, fontSize: 9, fontWeight: '600' }}>Upload Now</Text>
                                  </View>
                                </View>
                                <View
                                  style={{
                                    width: '30%',
                                    alignItems: 'flex-end'
                                  }}
                                >
                                  <Image source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/prescription.png' }}
                                    style={{
                                      height: 35,
                                      width: 35
                                    }}
                                  />
                                </View>
                              </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity
                              onPress={() => this.setState({
                                modalVisible: true,
                                modalTitle:"Upload any handwritten note"
                              })}
                              style={{
                                width: '48%',
                              }}
                            >
                              <LinearGradient
                                colors={['#5ab9e1', '#ffffff']}
                                start={{ x: 0.0, y: 0.25 }} end={{ x: 1.0, y: 0.7 }}
                                style={{
                                  justifyContent: 'center',
                                  borderColor: '#5ab9e1',
                                  borderWidth: 1,
                                  padding: 20,
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                  borderRadius: 10
                                }}
                              >
                                <View
                                  style={{
                                    width: '70%',
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: COLORS.black,
                                      fontSize: 13,
                                      fontWeight: '600'
                                    }}
                                  >Don't have a prescription?</Text>
                                  <Text
                                    style={{
                                      color: COLORS.gray,
                                      fontSize: 8,
                                      fontWeight: '600'
                                    }}
                                  >Upload hand written note & place an order</Text>
                                  <TouchableOpacity
                                    onPress={() => this.setState({
                                      modalVisible: true,
                                      modalTitle:"Upload any handwritten note"
                                    })}
                                    style={{
                                      marginTop: 10,
                                      backgroundColor: COLORS.white,
                                      padding: 5,
                                      borderRadius: 25,
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                  >
                                    <Text style={{ color: COLORS.black, fontSize: 9, fontWeight: '600' }}>Upload Now</Text>
                                  </TouchableOpacity>
                                </View>
                                <View
                                  style={{
                                    width: '30%',
                                    alignItems: 'flex-end'
                                  }}
                                >
                                  <Image source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/note.png' }}
                                    style={{
                                      height: 35,
                                      width: 35
                                    }}
                                  />
                                </View>
                              </LinearGradient>
                            </TouchableOpacity>

                          </View>
                          <View
                            style={{
                              width: '100%',
                              flexDirection: 'row',
                              justifyContent: 'space-between'
                            }}
                          >
                            <TouchableOpacity
                              style={{
                                width: '48%',
                              }}
                              onPress={() =>
                                Linking.openURL(`https://wa.me/+91${this.state.shopDetail.contact_person_phone}`)
                              }
                            >
                              <LinearGradient
                                colors={['#82FD99', '#ffffff']}
                                start={{ x: 0.0, y: 0.25 }} end={{ x: 1.0, y: 0.7 }}
                                style={{
                                  justifyContent: 'center',
                                  borderColor: '#82FD99',
                                  borderWidth: 1,
                                  padding: 20,
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                  borderRadius: 10
                                }}
                              >
                                <View
                                  style={{
                                    width: '70%',
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: COLORS.black,
                                      fontSize: 13,
                                      fontWeight: '600'
                                    }}
                                  >Want to chat?</Text>
                                  <Text
                                    style={{
                                      color: COLORS.gray,
                                      fontSize: 8,
                                      fontWeight: '600'
                                    }}
                                  >Sure! Type in your query now</Text>
                                  <View
                                    style={{
                                      marginTop: 10,
                                      backgroundColor: COLORS.white,
                                      padding: 5,
                                      borderRadius: 25,
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                  >
                                    <Text style={{ color: COLORS.black, fontSize: 9, fontWeight: '600' }}>Chat Now</Text>
                                  </View>
                                </View>
                                <View
                                  style={{
                                    width: '30%',
                                    alignItems: 'flex-end'
                                  }}
                                >
                                  <Image source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/chaticon.png' }}
                                    style={{
                                      height: 35,
                                      width: 35
                                    }}
                                  />
                                </View>
                              </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity
                              onPress={() =>
                                Linking.openURL(`tel:+91${this.state.shopDetail.contact_person_phone}`)
                              }
                              style={{
                                width: '48%',
                              }}
                            >
                              <LinearGradient
                                colors={['#F0C9F9', '#ffffff']}
                                start={{ x: 0.0, y: 0.25 }} end={{ x: 1.0, y: 0.7 }}
                                style={{
                                  justifyContent: 'center',
                                  borderColor: '#F0C9F9',
                                  borderWidth: 1,
                                  padding: 20,
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                  borderRadius: 10
                                }}
                              >
                                <View
                                  style={{
                                    width: '70%',
                                  }}
                                >
                                  <Text
                                    style={{
                                      color: COLORS.black,
                                      fontSize: 13,
                                      fontWeight: '600'
                                    }}
                                  >Want to talk?</Text>
                                  <Text
                                    style={{
                                      color: COLORS.gray,
                                      fontSize: 8,
                                      fontWeight: '600'
                                    }}
                                  >Ofcourse! Click here to call now</Text>
                                  <TouchableOpacity
                                    onPress={() =>
                                      Linking.openURL(`tel:+91${this.state.shopDetail.contact_person_phone}`)
                                    }
                                    style={{
                                      marginTop: 10,
                                      backgroundColor: COLORS.white,
                                      padding: 5,
                                      borderRadius: 25,
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                  >
                                    <Text style={{ color: COLORS.black, fontSize: 9, fontWeight: '600' }}>Call Now</Text>
                                  </TouchableOpacity>
                                </View>
                                <View
                                  style={{
                                    width: '30%',
                                    alignItems: 'flex-end'
                                  }}
                                >
                                  <Image source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/dialer.png' }}
                                    style={{
                                      height: 35,
                                      width: 35
                                    }}
                                  />
                                </View>
                              </LinearGradient>
                            </TouchableOpacity>
                          </View>
                        </>
                        :
                        <View
                          style={{
                            marginTop: 5,
                            flexDirection: 'row',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            marginBottom: 15,
                          }}
                        >
                          {
                            this.state.prescriptions.map((item, index) =>
                            (
                              <TouchableOpacity
                                style={{
                                  borderRadius: 10,
                                  width: sliderWidth / 5.2,
                                  height: 110,
                                  marginRight: 10,
                                  marginBottom: 10,
                                  overflow: 'hidden',
                                  borderWidth: 1,
                                  borderColor: COLORS.black
                                }}
                                key={index}
                                onPress={() => this.props.navigation.navigate('DisplayPrescription', {
                                  imageurl: item.URI,
                                  uniqid: item.uniqid,
                                  removeImage: this.removeImage
                                })}
                              >
                                <Image
                                  source={{ uri: item.URI }}
                                  resizeMode="cover"
                                  style={{
                                    width: sliderWidth / 5.2,
                                    height: 90,
                                  }}
                                />
                                <TouchableOpacity
                                  style={{
                                    height: 20,
                                    width: '100%',
                                    backgroundColor: 'black',
                                    opacity: 0.5,
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                  onPress={() => this.removeImage(item.uniqid)}
                                >
                                  <Text
                                    style={{
                                      color: COLORS.white,
                                      fontSize: 10
                                    }}
                                  >Remove</Text>
                                </TouchableOpacity>
                              </TouchableOpacity>
                            )
                            )
                          }
                          <TouchableOpacity
                            style={{
                              height: 80,
                              width: sliderWidth / 5,
                              borderRadius: 10,
                              backgroundColor: COLORS.lightGray1,
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            onPress={() => this.setState({
                              modalVisible: true
                            })}
                          >
                            {
                              this.state.loadingImagesFromSelectedPrescription == true ?
                                <ActivityIndicator size={'large'} color={COLORS.secondary} />
                                :
                                <Image
                                  source={icons.medwala_plus_icon}
                                  resizeMode="contain"
                                  style={{
                                    width: 40,
                                    height: 40,
                                  }}
                                />
                            }
                          </TouchableOpacity>
                        </View>
                    }
                  </>

              }
              {/* {
                                this.state.phone != '' ?
                                    
                                    :
                                    <></>
                            } */}

            </View>
          </View>

        </ScrollView>
        {
          this.state.dialogBox == true ?
            <View
              style={{
                height: 120,
                width: sliderWidth,
                position: 'absolute',
                bottom: 0,
                left: 0,
              }}
            >
              <View
                style={{
                  height: 40,
                  backgroundColor: COLORS.primary,
                  width: sliderWidth - 70,
                  alignSelf: 'center',
                  borderRadius: 6,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: COLORS.white
                }}
              >
                {
                  this.state.wishlistStatus == true ?
                    <Text
                      style={{
                        ...FONTS.body3,
                        fontWeight: 'bold',
                        color: COLORS.white
                      }}
                    >
                      Added To Favourites
                    </Text>
                    :
                    <Text
                      style={{
                        ...FONTS.body3,
                        fontWeight: 'bold',
                        color: COLORS.white
                      }}
                    >
                      Removed From Favourites
                    </Text>
                }
              </View>
            </View>
            :
            <View></View>
        }
        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          transparent={true}
          visible={this.state.modalVisible}
          onRequestClose={() => {
            this.setState({
              modalVisible: false
            });
          }}
        >
          <TouchableOpacity
            style={{
              height: '75%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.setState({
              modalVisible: false
            })}
          >
          </TouchableOpacity>
          <View
            style={{
              height: '35%',
              marginTop: 'auto',
              backgroundColor: COLORS.lightGray1,
              borderTopLeftRadius: 20, // Add this line for top-left corner
              borderTopRightRadius: 20, // Add this line for top-right corner
              overflow: 'hidden'
            }}>
            <View
              style={{
                paddingHorizontal: 17,
                backgroundColor: COLORS.white,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <Text
                style={{
                  color: COLORS.gray,
                  ...FONTS.h3,
                  fontWeight: 'bold',
                  paddingVertical: 20,
                  textTransform:'capitalize'
                }}
              >
                {this.state.modalTitle ?? "Upload Prescription"}
              </Text>
              <TouchableOpacity
                onPress={() => this.setState({
                  modalVisible: false
                })}
              >
                <Text
                  style={{
                    color: COLORS.gray,
                    ...FONTS.h3,
                    fontWeight: 'bold',
                    paddingVertical: 20
                  }}
                >
                  x
                </Text>
              </TouchableOpacity>

            </View>
            <View
              style={{
                width: '100%',
                flexDirection: 'row',
                marginTop: 15,
                justifyContent: 'space-between',
                paddingHorizontal: 17,
                flexWrap: 'wrap',
              }}
            >
              <TouchableOpacity
                style={{
                  width: (sliderWidth - 40) / 2.1,
                  flexDirection: 'row',
                  borderColor: COLORS.white,
                  borderWidth: 1,
                  borderRadius: 10,
                  height: 60,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 10,
                  backgroundColor: COLORS.white,
                  ...Platform.select({
                    ios: {
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.3,
                      shadowRadius: 2,
                    },
                    android: {
                      elevation: 5,
                    },
                  }),
                }}
                // onPress={() => this.setState({
                //     modalVisible: false,
                //     cameraon: true
                // })}
                onPress={() => this.takePicture()}
              >
                <Image
                  source={icons.cameraicon}
                  resizeMode="contain"
                  style={{
                    width: 25,
                    height: 25,
                  }}
                />
                <Text
                  style={{
                    fontSize: 13,
                    color: COLORS.gray,
                    marginLeft: 7,
                    fontWeight: 'bold'
                  }}
                >
                  Camera
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  width: (sliderWidth - 40) / 2.1,
                  flexDirection: 'row',
                  borderColor: COLORS.white,
                  borderWidth: 1,
                  borderRadius: 10,
                  height: 60,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: COLORS.white,
                  paddingHorizontal: 10,
                  ...Platform.select({
                    ios: {
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.3,
                      shadowRadius: 2,
                    },
                    android: {
                      elevation: 5,
                    },
                  }),
                }}
                onPress={() => this.handleImageAddFromGallery()}
              >
                <Image
                  source={icons.galleryicon}
                  resizeMode="contain"
                  style={{
                    width: 25,
                    height: 25,
                  }}
                />
                <Text
                  style={{
                    fontSize: 13,
                    color: COLORS.gray,
                    marginLeft: 7,
                    fontWeight: 'bold'
                  }}
                >
                  Gallery
                </Text>
              </TouchableOpacity>
              {
                this.state.phone != '' ?
                  <TouchableOpacity
                    style={{
                      width: '100%',
                      flexDirection: 'row',
                      borderColor: COLORS.white,
                      borderWidth: 1,
                      borderRadius: 10,
                      height: 60,
                      marginTop: 15,
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingHorizontal: 10,
                      backgroundColor: COLORS.white,
                      ...Platform.select({
                        ios: {
                          shadowColor: '#000',
                          shadowOffset: { width: 0, height: 1 },
                          shadowOpacity: 0.3,
                          shadowRadius: 2,
                        },
                        android: {
                          elevation: 5,
                        },
                      }),
                    }}
                    onPress={() => this.setState({
                      modalVisible: false,
                      myPrescriptionslModal: true
                    })}
                  >
                    <Image
                      source={icons.prescriptionicon}
                      resizeMode="contain"
                      style={{
                        width: 25,
                        height: 25,
                      }}
                    />
                    <Text
                      style={{
                        fontSize: 13,
                        color: COLORS.gray,
                        marginLeft: 7,
                        fontWeight: 'bold'
                      }}
                    >
                      Select From Saved Prescriptions
                    </Text>
                  </TouchableOpacity>
                  :
                  <></>
              }
            </View>
          </View>
        </Modal>
        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          transparent={true}
          visible={this.state.myPrescriptionslModal}
          onRequestClose={() => {
            this.setState({
              myPrescriptionslModal: false
            });
          }}
        >
          <TouchableOpacity
            style={{
              height: '50%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.setState({
              myPrescriptionslModal: false
            })}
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
            <View
              style={{
                width: '100%',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 10
              }}
            >
              <Text
                style={{
                  fontWeight: 'bold',
                  color: COLORS.secondary,
                  fontSize: 18,
                  paddingHorizontal: 10
                }}
              >Choose Prescription</Text>
            </View>
            <ScrollView
              style={{
                width: sliderWidth,
                paddingHorizontal: 20,
                paddingVertical: 20
              }}
            >
              {
                this.state.isLoadingPrescriptions == true ?
                  <View
                    style={{
                      flex: 1,
                      alignItems: 'center',
                      marginTop: 15
                    }}
                  >
                    <ActivityIndicator size={'large'} color={COLORS.secondary} />
                  </View>
                  : this.state.fetchedPrescriptopns == '' ?
                    <View
                      style={{
                        flex: 1,
                        alignItems: 'center',
                        marginTop: 15
                      }}
                    >
                      <Text>You Have No Prescriptions</Text>
                    </View>
                    :
                    this.state.fetchedPrescriptopns.map((item, index) =>
                    (
                      <TouchableOpacity
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingBottom: 15,
                          borderBottomColor: COLORS.gray,
                          borderBottomWidth: 1,
                          justifyContent: 'space-between',
                          marginBottom: 15
                        }}
                        key={index}
                        onPress={() => this.getPrescriptionPhotos(item.quoteid)}
                      >
                        <Text
                          style={{
                            fontWeight: 'bold',
                            color: COLORS.black,
                            ...FONTS.body3
                          }}
                        >{item.name}</Text>
                        <Image
                          style={{
                            height: 20,
                            width: 20,
                            tintColor: COLORS.black
                          }}
                          source={icons.right_arrow}
                        />
                      </TouchableOpacity>
                    )
                    )
              }
            </ScrollView>
          </View>
        </Modal>
        {
          this.state.prescriptions != '' ?

            this.state.phone == '' ?
              <TouchableOpacity
                onPress={() => this.loginFromShopDetails()}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: '100%',
                  height: 60,
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <LinearGradient
                  colors={[COLORS.primary, COLORS.secondary]}
                  style={{
                    width: '100%',
                    height: 70,
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.white,
                      ...FONTS.h2,
                      fontWeight: 'bold'
                    }}
                  >
                    Login With Phone Number
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
              :
              <TouchableOpacity
                onPress={() => this.props.navigation.navigate('SelectAddress', {
                  prescriptions: this.state.prescriptions,
                  latitude: this.state.latitude,
                  longitude: this.state.longitude,
                  shopID: this.state.shopID,
                  phone: this.state.phone,
                  shopDetail: this.state.shopDetail
                })}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: '100%',
                  height: 60,
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <View
                  style={{
                    width: '100%',
                    height: 70,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: COLORS.yellow
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.black,
                      ...FONTS.h2,
                      fontWeight: 'bold'
                    }}
                  >
                    Continue
                  </Text>
                </View>
              </TouchableOpacity>
            :
            <></>
        }
      </SafeAreaView >
    )
  }
}


const styles = StyleSheet.create({
  input: {
    margin: 15,
    height: 45,
    width: sliderWidth - 40,
    borderColor: COLORS.gray,
    borderWidth: 2,
    borderRadius: 10,
    padding: 10,
  },
  container: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: 'black',
  },
  preview: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  capture: {
    flex: 0,
    backgroundColor: '#fff',
    borderRadius: 5,
    padding: 15,
    paddingHorizontal: 20,
    alignSelf: 'center',
    margin: 20,
  },
})


export default ShopDetail;

