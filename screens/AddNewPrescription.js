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
  Modal,
  TextInput,
  ActivityIndicator,
  BackHandler
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'
import SkeletonContent from 'react-native-skeleton-content-nonexpo';
import ImagePicker from 'react-native-image-crop-picker';
//import { RNCamera } from 'react-native-camera';
import Header from './Header';

import { dummyData, COLORS, SIZES, FONTS, icons, images } from "../constants"
import { SafeAreaView } from 'react-native-safe-area-context';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;

class AddNewPrescription extends Component {
  constructor(props) {
    super(props);
    this.state = {
      phone: this.props.route.params['phone'],
      prescriptionName: '',
      prescriptions: [],
      modalVisible: false,
      cameraon: false,
      fetchedPrescriptopns: [],
      isLoadingPrescriptions: true,
      loadingSavePrescription: false
    }
  }
  handleSavePrescription() {
    if (this.state.prescriptionName == '') {
      alert('Please Enter A Name For The Prescription Set');
      return false;
    }
    if (this.state.prescriptions == '') {
      alert('Please Add Prescription Images');
      return false;
    }
    this.setState({
      loadingSavePrescription: true
    })
    fetch('https://medwala.in/app_medwala/v1/submitQuotationRequest.php?SavePrescriptions=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: '13ruy2inryi23nro3iyro23icrui23ru23r',
        prescriptionName: this.state.prescriptionName,
        phone: this.state.phone,
        prescriptions: this.state.prescriptions,
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        this.setState({
          loadingSavePrescription: false
        })
        if (responseJson == 'Success') {
          this.props.navigation.goBack();
        }
        else {
          alert(responseJson);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }
  componentDidMount() {
    this.backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      this.backAction
    );
  }
  componentWillUnmount() {
    this.backHandler.remove();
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
  backAction = () => {
    if (this.state.cameraon == true) {
      this.setState({
        cameraon: false
      })
      return true;
    }
  };
  removeImage = (uniqid) => {
    //console.log('Remove Image ', uri)
    this.setState({
      prescriptions: this.state.prescriptions.filter((prescriptions) => prescriptions.uniqid != uniqid)
    })
  }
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
  getHeader() {
    return (
      <Header title="Add New Prescription" navigation={this.props.navigation} />
    );
  }
  maincontent() {
    return (
      <ScrollView
        style={{
          width: sliderWidth,
          paddingHorizontal: 20,
          paddingVertical: 20
        }}
      >
        <Text
          style={{
            ...FONTS.body4,
            color: COLORS.black,
          }}
        >
          Enter Prescription Name
        </Text>
        <TextInput
          style={{
            height: 50,
            width: sliderWidth - 40,
            alignSelf: 'center',
            marginTop: 5,
            borderWidth: 1,
            padding: 10,
            backgroundColor: 'white',
            borderRadius: 10,
            ...FONTS.h3,
            color: COLORS.black
          }}
          placeholder='Enter Prescription Name'
          placeholderTextColor='grey'
          maxLength={30}
          onChangeText={(text) =>
            this.setState({
              prescriptionName: text
            })
          }
          autoCorrect={false}
        />
        <Text
          style={{
            ...FONTS.body4,
            color: COLORS.black,
            marginTop: 20,
          }}
        >
          Upload Prescriptions / Hand Witten Notes
        </Text>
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
                    modalVisible: true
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
                    modalVisible: true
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
                          modalVisible: true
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
            </>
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
      </ScrollView>
    )
  }
  render() {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.white
        }}
      >
        {this.getHeader()}

        {this.state.isLoading == true ?
          <SafeAreaView>
            <SkeletonContent
              containerStyle={{ flex: 1, width: '100%' }}
              isLoading={true}
              layout={[
                { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 70, borderRadius: 10, marginBottom: 6, marginTop: 20, marginHorizontal: 20, alignSelf: 'center' },
                { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 70, borderRadius: 10, marginBottom: 6, marginTop: 20, marginHorizontal: 20, alignSelf: 'center' },
                { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 70, borderRadius: 10, marginBottom: 6, marginTop: 20, marginHorizontal: 20, alignSelf: 'center' },
                { key: Math.floor(Math.random() * 1000000) + 1, width: sliderWidth - 40, height: 70, borderRadius: 10, marginBottom: 6, marginTop: 20, marginHorizontal: 20, alignSelf: 'center' },
              ]}
            >
            </SkeletonContent>
          </SafeAreaView>
          :
          this.maincontent()
        }
        {
          this.state.loadingSavePrescription == true ?
            <View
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
                <ActivityIndicator size={'large'} color={COLORS.white} />
              </LinearGradient>
            </View>
            :
            <TouchableOpacity
              onPress={() => this.handleSavePrescription()}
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
                    ...FONTS.h3,
                    fontWeight: 'bold'
                  }}
                >
                  Save Prescription
                </Text>
              </LinearGradient>
            </TouchableOpacity>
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
                  paddingVertical: 20
                }}
              >
                Upload Prescription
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
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }
}

export default AddNewPrescription;