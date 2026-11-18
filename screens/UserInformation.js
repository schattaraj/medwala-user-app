import React, { Component } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  TextInput,
  ColorPropType,
  ActivityIndicator,
  LogBox,
  ScrollView
} from 'react-native';
import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import LinearGradient from 'react-native-linear-gradient'
import OTPTextView from 'react-native-otp-textinput';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from './Header';
import { SafeAreaView } from 'react-native-safe-area-context';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class UserInformation extends Component {
  constructor(props) {
    super(props);
    this.state = {
      phone: this.props.route.params['user'].phone,
      loadingSubmit: false,
      loadingSubmitOTP: false,
      fullName: this.props.route.params['user'].name,
      email: this.props.route.params['user'].email,
      pageName: '',
      phoneOTP: Math.floor(100000 + Math.random() * 900000),
      otpcountphone: 60,
      otpcountphonebtn: false,
      userGivenPhoneOTP: '',
      msg: ''
    };
  }
  handleOTPSubmit() {
    if (this.state.phoneOTP == this.state.userGivenPhoneOTP) {
      fetch('https://medwala.in/app_medwala/v1/userValidation.php?UpdateUserInformation=1', {
        method: 'post',
        header: {
          'Accept': 'application/json',
          'Content-type': 'application/json'
        },
        body: JSON.stringify({
          name: this.state.fullName,
          email: this.state.email,
          phone: this.state.phone,
          oldPhone: this.props.route.params['user'].phone,
          oldEmail: this.props.route.params['user'].email,
          reqId: 'ajasdhn73yrxm389dy289dm3yx2389dyu2398yd239fu9m38dm8d'
        })
      })
        .then((response) => response.json())
        .then((responseJson) => {

          if (responseJson == 'Success') {
            AsyncStorage.setItem('user', JSON.stringify(
              {
                "name": this.state.fullName,
                "phone": this.state.phone,
                "email": this.state.email
              }
            ));
            this.setState({
              msg: 'Information Updated Successfully! Refreshing in 3 Sec..',
              pageName: ''
            })
            setTimeout(function () {
              this.props.route.params.handler();
            }.bind(this), 2000);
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
      alert('Incorrect OTP');
    }
  }
  handleSubmit() {
    if (this.state.fullName == '') {
      alert('Name Cannot Be Empty');
      return false;
    }
    if (this.state.email == '') {
      alert('Email Cannot Be Empty');
      return false;
    }
    if ((this.state.phone).length <= 9) {
      alert('Please Enter a Valid Phone Number');
      return false;
    }
    if (this.state.phone == '') {
      alert('Please Enter a Valid Phone Number');
      return false;
    }
    let reg = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w\w+)+$/;
    if (reg.test(this.state.email) === false) {
      alert("Email is Not Correct");
      this.setState({ email: this.state.email })
      return false;
    }
    else {
      this.setState({
        loadingSubmit: true
      })
      fetch('https://medwala.in/app_medwala/v1/userValidation.php?handlephoneotpresend=1', {
        method: 'post',
        header: {
          'Accept': 'application/json',
          'Content-type': 'application/json'
        },
        body: JSON.stringify({
          user: this.state.phone,
          phoneOTP: this.state.phoneOTP
        })
      })
        .then((response) => response.json())
        .then((responseJson) => {

          this.setState({
            pageName: 'OTP',
            loadingSubmit: false
          })
          this.countdownPhone = setInterval(function () {
            if (this.state.otpcountphone <= 0) {
              this.setState({
                otpcountphonebtn: true
              })
            }
            else {
              this.setState({
                otpcountphone: this.state.otpcountphone - 1
              })
            }
          }.bind(this), 1000);

        })
        .catch((error) => {
          alert(error);
        });
    }
  }
  handleResendOTPPhone() {
    const newPhoneOTP = Math.floor(100000 + Math.random() * 900000);
    this.setState({
      otpcountphone: 60,
      otpcountphonebtn: false,
      phoneOTP: newPhoneOTP
    })
    fetch('https://medwala.in/app_medwala/v1/userValidation.php?handlephoneotpresend=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        user: this.state.phone,
        phoneOTP: newPhoneOTP
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        console.log('OTP Sent Successfully');
      })
      .catch((error) => {
        alert(error);
      });
  }
  componentWillUnmount() {
    clearInterval(this.countdownPhone);
  }
  getHeader() {
    return (
      <Header title="User Information" navigation={this.props.navigation} />
    );
  }
  render() {
    if (this.state.pageName == 'OTP') {
      return (
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: COLORS.white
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
              //justifyContent: 'space-between'
            }}
          >
            <TouchableOpacity
              onPress={() => this.setState({
                pageName: ''
              })}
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
                marginLeft: 10
              }}
            >
              <Text
                style={{
                  color: COLORS.white,
                  ...FONTS.h3,
                  fontWeight: 'bold'
                }}
              >
                OTP Validation
              </Text>
            </View>
          </LinearGradient>
          <ScrollView style={{ backgroundColor: COLORS.white }}>
            <Image
              source={images.logo}
              resizeMode="contain"
              style={{
                alignSelf: 'center',
                marginTop: 10,
                height: 60,
                width: 150
              }}
            />
            <View
              style={{
                width: sliderWidth - 50,
                alignSelf: 'center',
                marginTop: 40
              }}
            >
              <Text
                style={{
                  color: COLORS.gray,
                  ...FONTS.body3
                }}
              >
                We Have Sent A 6 Digit Code To Your Phone Number {this.state.phone}
              </Text>
              <OTPTextView
                ref={(e) => (this.input1 = e)}
                containerStyle={styles.textInputContainer}
                handleTextChange={(text) => this.setState({ userGivenPhoneOTP: text })}
                inputCount={6}
                keyboardType="numeric"
                autoFocus={true}
                textInputStyle={{
                  width: (sliderWidth - 70) / 7
                }}
              />
              <Text
                style={{
                  color: COLORS.gray,
                  ...FONTS.body4,
                  marginTop: 10
                }}
              >
                Resend OTP in {this.state.otpcountphone} Seconds

              </Text>
              {
                this.state.otpcountphonebtn == true ?
                  <TouchableOpacity
                    onPress={() => this.handleResendOTPPhone()}
                  >
                    <Text
                      style={{
                        color: COLORS.primary,
                        marginTop: 15,
                        marginBottom: 20,
                      }}
                    >Didn't Get OTP? Resend OTP Now</Text>
                  </TouchableOpacity>
                  :
                  <></>
              }
            </View>
            {
              this.state.loadingSubmitOTP == true ?
                <View
                  style={{
                    marginTop: 20,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    alignSelf: 'center'
                  }}
                >
                  <ActivityIndicator size="large" color={COLORS.secondary} />
                  <Text style={{ ...FONTS.body3, color: COLORS.secondary, marginLeft: 10 }}>Give Us A Sec Please..</Text>
                </View>
                :
                <TouchableOpacity
                  style={{
                    marginTop: 30,
                    height: 50,
                    width: '100%',
                    backgroundColor: COLORS.secondary,
                    borderRadius: 10,
                    justifyContent: 'center',
                    alignItems: 'center',
                    alignSelf: 'center',
                    width: sliderWidth - 60,
                  }}
                  onPress={() => this.handleOTPSubmit()}
                >
                  <Text
                    style={{
                      color: COLORS.white,
                      ...FONTS.h2
                    }}
                  >
                    Submit
                  </Text>
                </TouchableOpacity>
            }
          </ScrollView>
        </SafeAreaView>
      )
    }
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.white
        }}
      >
        {this.getHeader()}
        <ScrollView style={{ backgroundColor: COLORS.white }}>

          <View
            style={{
              width: sliderWidth - 50,
              alignSelf: 'center',
            }}
          >
            <Text
              style={{
                ...FONTS.body3,
                color: COLORS.black,
                marginTop: 20
              }}
            >
              Full Name
            </Text>
            <TextInput
              style={{
                width: '100%',
                height: 50,
                borderWidth: 0.5,
                borderColor: COLORS.black,
                marginTop: 5,
                borderRadius: 10,
                paddingHorizontal: 10,
                color: COLORS.black
              }}
              autoCorrect={false}
              autoCapitalize='words'
              placeholder='Enter Your Full Name Here'
              onChangeText={(text) =>
                this.setState({
                  fullName: text
                })
              }
              value={this.state.fullName}
            />
            <Text
              style={{
                ...FONTS.body3,
                color: COLORS.black,
                marginTop: 20
              }}
            >
              Email Address
            </Text>
            <TextInput
              style={{
                width: '100%',
                height: 50,
                borderWidth: 0.5,
                borderColor: COLORS.black,
                marginTop: 5,
                borderRadius: 10,
                paddingHorizontal: 10,
                color: COLORS.black
              }}
              placeholder='Enter Your Email Id'
              onChangeText={(text) =>
                this.setState({
                  email: text
                })
              }
              textContentType='emailAddress'
              keyboardType='email-address'
              autoCapitalize='none'
              autoCorrect={false}
              autoCompleteType='email'
              value={this.state.email}
            />
            <Text
              style={{
                ...FONTS.body3,
                color: COLORS.black,
                marginTop: 20
              }}
            >
              Phone Number
            </Text>
            <TextInput
              style={{
                width: '100%',
                height: 50,
                borderWidth: 0.5,
                borderColor: COLORS.black,
                marginTop: 5,
                borderRadius: 10,
                paddingHorizontal: 10,
                color: COLORS.black
              }}
              placeholder='Enter Your 10 Digit Phone Number'
              onChangeText={(text) =>
                this.setState({
                  phone: text
                })
              }
              keyboardType='number-pad'
              autoCapitalize='none'
              autoCorrect={false}
              value={this.state.phone}
              maxLength={10}
            />
          </View>
          {
            this.state.loadingSubmit == true ?
              <View
                style={{
                  marginTop: 20,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  alignSelf: 'center'
                }}
              >
                <ActivityIndicator size="large" color={COLORS.secondary} />
                <Text style={{ ...FONTS.body3, color: COLORS.secondary, marginLeft: 10 }}>Give Us A Sec Please..</Text>
              </View>
              :
              <TouchableOpacity
                style={{
                  marginTop: 30,
                  height: 50,
                  width: '100%',
                  backgroundColor: COLORS.secondary,
                  borderRadius: 10,
                  justifyContent: 'center',
                  alignItems: 'center',
                  alignSelf: 'center',
                  width: sliderWidth - 50,
                }}
                onPress={() => this.handleSubmit()}
              >
                <Text
                  style={{
                    color: COLORS.white,
                    ...FONTS.h2
                  }}
                >
                  Update
                </Text>
              </TouchableOpacity>
          }
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Text
              style={{
                marginHorizontal: 30,
                marginVertical: 20,
                color: 'green',
                fontWeight: 'bold',
                ...FONTS.h3,
                textAlign: 'center'
              }}
            >{this.state.msg}</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    )
  }
}

export default UserInformation;


const styles = StyleSheet.create({
  textInputContainer: {
    marginTop: 15
  },
})
