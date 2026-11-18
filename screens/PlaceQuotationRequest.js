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
  TextInput
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient'
import { COLORS, FONTS, icons, images } from '../constants';
import { SafeAreaView } from 'react-native-safe-area-context';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;

class PlaceQuotationRequest extends Component {
  constructor(props) {
    super(props);
    this.state = {
      latitude: this.props.route.params['latitude'],
      longitude: this.props.route.params['longitude'],
      shopID: this.props.route.params['shopID'],
      phone: this.props.route.params['phone'],
      prescriptions: this.props.route.params['prescriptions'],
      selectedAddress: this.props.route.params['selectedAddress'],
      isLoading: true,
      savePrescriptionModal: false,
      prescriptionName: '',
      loadingSavePrescription: false
    }
  }
  componentDidMount() {
    this.submitQuotationRequest()
  }
  handleSavePrescription() {
    if (this.state.prescriptionName == '') {
      alert('Please Enter A Name For The Prescription Set');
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
          this.props.navigation.pop(3);
        }
        else {
          alert(responseJson);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }
  submitQuotationRequest() {
    //console.log(this.state.selectedAddress)
    console.log("this.state.prescriptions",this.state.prescriptions);
    
    fetch('https://medwala.in/app_medwala/v1/submitQuotationRequest.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'duhyqiumeq7e19mey729e9gdm7q2hex9h2m',
        latitude: this.state.latitude,
        longitude: this.state.longitude,
        shopID: this.state.shopID,
        phone: this.state.phone,
        prescriptions: this.state.prescriptions,
        selectedAddress: this.state.selectedAddress,
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        // console.log("responseJson-->",responseJson);
        if (responseJson == 'Success') {
          setTimeout(function () {
            this.setState({
              isLoading: false,
            })
          }.bind(this), 3000);
        }
        else {
          alert(responseJson);
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }
  render() {
    if (this.state.isLoading == true) {
      return (
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: COLORS.white,
            alignItems: 'center',
          }}
        >
          {/* <Image
                        source={images.logo}
                        resizeMode="contain"
                        style={{
                            alignSelf: 'center',
                            marginTop: 10,
                            height: 60,
                            width: 150,
                            marginBottom: 10
                        }}
                    /> */}
          <Image
            source={icons.deliveryboygif}
            style={{
              width: sliderWidth,
              height: '70%',
              resizeMode: 'contain',
              marginTop: 20
            }}
          />
          <Text
            style={{
              ...FONTS.h2,
              color: COLORS.secondary,
              textAlign: 'center',
              marginBottom: 10,
              marginHorizontal: 10
            }}
          >
            Please Wait! We Are Submitting The Request..
          </Text>
          <ActivityIndicator size={'large'} color={COLORS.secondary} />
        </SafeAreaView>
      );
    }
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.white,
          alignItems: 'center',
        }}
      >
        <Image
          source={images.logo}
          resizeMode="contain"
          style={{
            alignSelf: 'center',
            marginTop: 10,
            height: 80,
            width: sliderWidth-100,
            marginBottom: 10,
          }}
        />
        <Image
          source={icons.ordersuccess_gif}
          style={{
            width: sliderWidth,
            height: 300,
            resizeMode: 'contain',
            marginTop: 20
          }}
        />
        <Text
          style={{
            ...FONTS.h2,
            color: 'green',
            textAlign: 'center',
            fontWeight: 'bold'
          }}
        >
          Request Submitted Successfully!
        </Text>
        <Text
          style={{
            ...FONTS.h3,
            color: COLORS.secondary,
            textAlign: 'center',
            marginTop: 5
          }}
        >
          Shop Will Contact You Shortly.
        </Text>
        <View
          style={{
            height: 100,
            paddingHorizontal: 20,
            marginTop: 20,
          }}
        >
          <ScrollView
            horizontal={true}
            showsHorizontalScrollIndicator={false}
          >
            {
              this.state.prescriptions.map((item, index) =>
              (
                <View
                  style={{
                    overflow: 'hidden',
                    borderWidth: 1,
                    borderColor: COLORS.black,
                    borderRadius: 10,
                    height: 90,
                    marginRight: 10
                  }}
                  key={index}
                >
                  <Image
                    source={{ uri: item.URI }}
                    resizeMode="cover"
                    style={{
                      width: sliderWidth / 5.2,
                      height: 90,
                    }}
                    key={index}
                  />
                </View>

              )
              )
            }

          </ScrollView>
        </View>
        <View
          style={{
            width: sliderWidth - 40,
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginTop: 10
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
            onPress={() => this.setState({
              savePrescriptionModal: true
            })}
          >
            <Image
              source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/save-512.webp' }}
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
                marginLeft: 7,
                fontWeight: 'bold'
              }}
            >
              Save Prescriptions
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
            onPress={() => this.props.navigation.pop(3)}
          >
            <Image
              source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/13964.png' }}
              resizeMode="contain"
              style={{
                width: 25,
                height: 25,
                tintColor: COLORS.secondary,
              }}
            />
            <Text
              style={{
                fontSize: 13,
                color: COLORS.secondary,
                marginLeft: 7,
                fontWeight: 'bold'
              }}
            >
              Return Home
            </Text>
          </TouchableOpacity>
        </View>
        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          transparent={true}
          visible={this.state.savePrescriptionModal}
          onRequestClose={() => {
            this.setState({
              savePrescriptionModal: false
            });
          }}
        >
          <TouchableOpacity
            style={{
              height: '80%',
              marginTop: 'auto',
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.setState({
              savePrescriptionModal: false
            })}
          >
          </TouchableOpacity>
          <View
            style={{
              height: '20%',
              marginTop: 'auto',
              backgroundColor: COLORS.white
            }}>
            <TextInput
              style={{
                height: 50,
                width: sliderWidth - 60,
                alignSelf: 'center',
                marginTop: 25,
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
            {
              this.state.loadingSavePrescription == true ?
                <ActivityIndicator size={'large'} color={COLORS.secondary} style={{ marginTop: 10 }} />
                :
                <TouchableOpacity
                  onPress={() => this.handleSavePrescription()}
                >
                  <LinearGradient
                    colors={[COLORS.primary, COLORS.secondary]}
                    style={{
                      width: sliderWidth - 60,
                      alignSelf: 'center',
                      height: 50,
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: 10,
                      marginTop: 10
                    }}
                  >
                    <Text
                      style={{
                        color: COLORS.white,
                        ...FONTS.h2,
                        fontWeight: 'bold'
                      }}
                    >
                      Save & Exit
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
            }
          </View>

        </Modal>
      </SafeAreaView>
    );
  }
}

export default PlaceQuotationRequest;