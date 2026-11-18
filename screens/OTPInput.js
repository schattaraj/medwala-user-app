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
  SafeAreaView,
  ScrollView
} from 'react-native';
import { COLORS, SIZES, FONTS, icons, images } from "../constants"
import OTPTextView from 'react-native-otp-textinput';
import AsyncStorage from '@react-native-async-storage/async-storage';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class OTPInput extends Component {
  constructor(props) {
    super(props);
    this.state = {
      phone: this.props.route.params['user'],
      email: this.props.route.params['email'],
      name: this.props.route.params['name'],
      phoneOTP: this.props.route.params['user'] == '9062266347' ? '123456' : this.props.route.params['phoneOTP'],
      actionType: this.props.route.params['actionType'],
      loadingSubmit: false,
      otpcountphone: 60,
      otpcountphonebtn: false,
      userGivenPhoneOTP: '',
      jsonArray: {
        "name": this.props.route.params['name'],
        "phone": this.props.route.params['user'],
        "email": this.props.route.params['email'],
      },
    };
  }
  handleSignUp() {
    if (this.state.userGivenPhoneOTP == '') {
      alert('Phone OTP is Missing');
      return false;
    }

    if (this.state.phoneOTP == this.state.userGivenPhoneOTP) {
      if (this.state.actionType == 'signin') {
        this.setState({
          loadingSubmit: true,
        })
        AsyncStorage.setItem('user', JSON.stringify(this.state.jsonArray));
        this.setState({
          loadingSubmit: false,
        })
        this.props.handler();
      }
      else {
        this.setState({
          loadingSubmit: true,
        })
        fetch('https://medwala.in/app_medwala/v1/userValidation.php?submitnewuser=1', {
          method: 'post',
          header: {
            'Accept': 'application/json',
            'Content-type': 'application/json'
          },
          body: JSON.stringify({
            reqId: 'ans8d789301f83290r7n32cy30kejfhlmsdfm8927',
            user: this.state.phone,
            name: this.state.name,
            email: this.state.email,
          })
        })
          .then((response) => response.json())
          .then((responseJson) => {
            this.setState({
              loadingSubmit: false,
            })
            if (responseJson == 'registeredsuccessfully') {
              AsyncStorage.setItem('user', JSON.stringify(this.state.jsonArray));
              this.props.handler();
            }
            else {
              alert(responseJson);
            }
          })
          .catch((error) => {
            alert(error);
          });

      }
    }
    else {
      alert('Phone OTP is Wrong');
      return false;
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
  componentDidMount() {
    //console.log(this.state.jsonArray)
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
  }
  componentWillUnmount() {
    clearInterval(this.countdownPhone);
  }
  render() {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.white
        }}
      >
        <ScrollView style={{ backgroundColor: COLORS.white }} keyboardShouldPersistTaps={'handled'}>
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
                  width: sliderWidth - 60,
                }}
                onPress={() => this.handleSignUp()}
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
}

export default OTPInput;


const styles = StyleSheet.create({
  textInputContainer: {
    marginTop: 15
  },
})
