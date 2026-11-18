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
  TouchableHighlight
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

import { COLORS, SIZES, FONTS, icons, images } from "../constants"

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class ShopDetail extends Component {
  constructor(props) {
    super(props);
    this.state = {
      images: [],
      modalVisible: false,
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
        shopid: this.state.shopID
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        //console.log(responseJson)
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
      //console.log(image);
      this.setState({
        prescriptions: [
          ...this.state.prescriptions,
          { "URI": image.path, "base64": image.data, "uniqid": Math.floor(100000 + Math.random() * 900000) }
        ],
        modalVisible: false
      })
    })
  };
  render() {
    if (this.state.isLoading == true) {
      return (
        <SafeAreaView>
          <SkeletonContent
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
          </SkeletonContent>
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
          colors={[COLORS.primary, COLORS.secondary]}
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
            onPress={() => this.props.navigation.goBack()}
          >
            <Image
              source={icons.back_arrow}
              resizeMode="cover"
              style={{
                width: 20,
                height: 20,
                tintColor: COLORS.white,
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
                color: COLORS.white,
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
                tintColor: this.state.thisShopWishlisted == true ? '#FFD700' : COLORS.white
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
                backgroundColor: 'red',
              }}
            >
              <ImageSlider autoPlayWithInterval={3000} images={this.state.images} />
            </View>
            <View
              style={{
                paddingHorizontal: 20,
                paddingVertical: 20,
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: '600'
                }}
              >{this.state.shopDetail.name}</Text>
              <Text
                style={{
                  ...FONTS.body3,
                  color: 'red'
                }}
              >{this.state.shopDetail.categories_name}</Text>
              <Text
                style={{
                  ...FONTS.body4,
                  color: COLORS.gray,
                  marginBottom: 10
                }}
              >{this.state.shopDetail.address.substring(1, 35)}.. {this.state.shopDetail.area}</Text>
              <Text
                style={{
                  ...FONTS.body4,
                  color: COLORS.gray,
                  marginBottom: 10
                }}
              >{this.state.shopDistance} Kms Away</Text>
              <View
                style={{
                  borderTopColor: COLORS.lightGray,
                  borderTopWidth: 1,
                  paddingTop: 10,
                  paddingBottom: 10,
                  flexDirection: 'row',
                  borderBottomWidth: 1,
                  borderBottomColor: COLORS.lightGray
                }}
              >
                <View
                  style={{
                    width: (sliderWidth - 40) / 3,
                  }}
                >
                  <Text
                    style={{
                      ...FONTS.body4,
                      color: COLORS.black,
                      marginBottom: 10
                    }}
                  >Ratings</Text>
                  <View
                    style={{
                      alignItems: 'flex-start',
                      flexDirection: 'row'
                    }}
                  >
                    <Stars
                      display={this.state.shopDetail.rating * 1}
                      spacing={3}
                      count={1}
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
                      {((this.state.shopDetail.rating) * 1).toFixed(2)}
                    </Text>
                  </View>
                  <Text
                    style={{
                      ...FONTS.body5,
                      color: COLORS.gray,
                      marginBottom: 10
                    }}
                  >{this.state.shopDetail.ratingcount} Ratings</Text>
                </View>
                <View
                  style={{
                    width: (sliderWidth - 40) / 3,
                    alignItems: 'center'
                  }}
                >
                  <Text
                    style={{
                      ...FONTS.body4,
                      color: COLORS.black,
                      marginBottom: 10
                    }}
                  >Delivery Time</Text>
                  <Text
                    style={{
                      ...FONTS.body5,
                      color: COLORS.gray,
                      marginBottom: 10
                    }}
                  >{this.state.shopDistance} Kms Away</Text>
                </View>
                <View
                  style={{
                    width: (sliderWidth - 40) / 3,
                    alignItems: 'flex-end'
                  }}
                >
                  <Text
                    style={{
                      ...FONTS.body4,
                      color: COLORS.black,
                      marginBottom: 10
                    }}
                  >Discount</Text>
                  <View
                    style={{
                      height: 60,
                      width: 60,
                      backgroundColor: 'red',
                      borderRadius: 50,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        ...FONTS.body5,
                        color: COLORS.white,
                        textAlign: 'center',
                        lineHeight: 15,
                        fontWeight: 'bold'
                      }}
                    >Upto{"\n"}<Text style={{ fontSize: 13, fontWeight: '900', lineHeight: 17 }}>{this.state.shopDetail.discount_percentage}%</Text>{"\n"}OFF</Text>
                  </View>
                </View>
              </View>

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
                        ...FONTS.body4,
                        color: COLORS.black,
                        marginTop: 10,
                      }}
                    >
                      Upload Prescriptions / Hand Witten Notes
                    </Text>
                    {
                      this.state.prescriptions == '' ?
                        <TouchableOpacity
                          style={{
                            height: 130,
                            marginTop: 5,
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
                                source={{ uri: 'https://serveque.in/RandomImagesForProjects/file-upload-image-icon-115632290507ftgixivqp-removebg-preview.png' }}
                                resizeMode="contain"
                                style={{
                                  width: 40,
                                  height: 40,
                                  tintColor: COLORS.gray
                                }}
                              />
                          }
                        </TouchableOpacity>
                        :
                        <View
                          style={{
                            marginTop: 5,
                            flexDirection: 'row',
                            flexWrap: 'wrap',
                            alignItems: 'center',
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
                                  source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/112-1121065_plus-sign-in-circular-outline-icons-free-transparent.png' }}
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
              {
                this.state.phone != '' ?
                  <View
                    style={{
                      width: '100%',
                      flexDirection: 'row',
                      marginTop: 15,
                      justifyContent: 'space-between'
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        width: (sliderWidth - 40) / 2.1,
                        flexDirection: 'row',
                        borderColor: COLORS.secondary,
                        borderWidth: 1,
                        borderRadius: 10,
                        height: 60,
                        alignItems: 'center',
                        justifyContent: 'center',
                        paddingHorizontal: 10
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          color: COLORS.secondary,
                          //marginLeft: 7,
                          textAlign: 'center'
                        }}
                      >
                        Chat With Shop Keeper
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{
                        width: (sliderWidth - 40) / 2.1,
                        flexDirection: 'row',
                        borderColor: COLORS.secondary,
                        borderWidth: 1,
                        borderRadius: 10,
                        height: 60,
                        alignItems: 'center',
                        justifyContent: 'center',
                        paddingHorizontal: 10
                      }}
                    >
                      {/* <Image
                                                source={{ uri: 'https://serveque.in/RandomImagesForProjects/supporticon.png' }}
                                                resizeMode="contain"
                                                style={{
                                                    width: 25,
                                                    height: 25,
                                                    tintColor: COLORS.secondary
                                                }}
                                            /> */}
                      <Text
                        style={{
                          fontSize: 13,
                          color: COLORS.secondary,
                          //marginLeft: 7,
                          textAlign: 'center'
                        }}
                      >
                        Request Call Back From Shop Keeper
                      </Text>
                    </TouchableOpacity>
                  </View>
                  :
                  <></>
              }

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
                      Added To Favourites Successfully!
                    </Text>
                    :
                    <Text
                      style={{
                        ...FONTS.body3,
                        fontWeight: 'bold',
                        color: COLORS.white
                      }}
                    >
                      Removed From Favourites Successfully!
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
              height: '25%',
              marginTop: 'auto',
              backgroundColor: COLORS.white
            }}>

            <View
              style={{
                width: '100%',
                flexDirection: 'row',
                marginTop: 15,
                justifyContent: 'space-between',
                paddingHorizontal: 17,
                flexWrap: 'wrap'
              }}
            >
              <TouchableOpacity
                style={{
                  width: (sliderWidth - 40) / 2.1,
                  flexDirection: 'row',
                  borderColor: COLORS.secondary,
                  borderWidth: 1,
                  borderRadius: 10,
                  height: 60,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 10
                }}
                // onPress={() => this.setState({
                //     modalVisible: false,
                //     cameraon: true
                // })}
                onPress={() => this.takePicture()}
              >
                <Image
                  source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/584abf102912007028bd9332.png' }}
                  resizeMode="contain"
                  style={{
                    width: 25,
                    height: 25,
                    tintColor: COLORS.secondary
                  }}
                />
                <Text
                  style={{
                    fontSize: 13,
                    color: COLORS.secondary,
                    marginLeft: 7
                  }}
                >
                  Camera
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  width: (sliderWidth - 40) / 2.1,
                  flexDirection: 'row',
                  borderColor: COLORS.secondary,
                  borderWidth: 1,
                  borderRadius: 10,
                  height: 60,
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 10
                }}
                onPress={() => this.handleImageAddFromGallery()}
              >
                <Image
                  source={{ uri: 'https://serveque.in/RandomImagesForProjects/photogallery.png' }}
                  resizeMode="contain"
                  style={{
                    width: 25,
                    height: 25,
                    tintColor: COLORS.secondary
                  }}
                />
                <Text
                  style={{
                    fontSize: 13,
                    color: COLORS.secondary,
                    marginLeft: 7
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
                      borderColor: COLORS.secondary,
                      borderWidth: 1,
                      borderRadius: 10,
                      height: 60,
                      marginTop: 15,
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingHorizontal: 10,
                      backgroundColor: COLORS.white,
                    }}
                    onPress={() => this.setState({
                      modalVisible: false,
                      myPrescriptionslModal: true
                    })}
                  >
                    <Image
                      source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/prescriptions.png' }}
                      resizeMode="contain"
                      style={{
                        width: 25,
                        height: 25,
                        tintColor: COLORS.secondary
                      }}
                    />
                    <Text
                      style={{
                        fontSize: 13,
                        color: COLORS.secondary,
                        marginLeft: 7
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
                    Continue
                  </Text>
                </LinearGradient>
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

