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

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class SignUpScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      user: this.props.route.params['user'],
      loadingSubmit: false,
      fullName: '',
      email: '',
      phoneOTP: Math.floor(100000 + Math.random() * 900000),
    };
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
    let reg = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w\w+)+$/;
    if (reg.test(this.state.email) === false) {
      alert("Email is Not Correct");
      this.setState({ email: this.state.email })
      return false;
    }
    else {
      this.handleRegisterUser();
    }
  }
  handleRegisterUser() {
    this.setState({
      loadingSubmit: true
    })
    fetch('https://medwala.in/app_medwala/v1/userValidation.php?signup=1', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'cn249t7nty279t40qy7tm0cr2klqa894',
        user: this.state.user,
        name: this.state.fullName,
        email: this.state.email,
        phoneOTP: this.state.phoneOTP,
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        console.log(responseJson);
        this.setState({
          loadingSubmit: false,
        })
        if (responseJson == 'otpsent') {
          this.props.navigation.navigate("OTPInput", {
            user: this.state.user,
            email: this.state.email,
            name: this.state.fullName,
            emailOTP: this.state.emailOTP,
            phoneOTP: this.state.phoneOTP,
            referral: this.state.referral,
            actionType: 'signup'
          });
        }
        else if (responseJson == 'emailexist') {
          alert('This Email Id is Already Registered With Us');
        }
        else {
          alert(responseJson);
        }
        this.setState({
          loadingSubmit: false
        })
      })
      .catch((error) => {
        alert(error);
      });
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
                color: COLORS.black,
                ...FONTS.h3,
                marginBottom: 10
              }}
            >
              We did not find you. Lets get you registered
            </Text>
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
              autoFocus={true}
              autoCapitalize='words'
              placeholder='Enter Your Full Name Here'
              onChangeText={(text) =>
                this.setState({
                  fullName: text
                })
              }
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
                  width: sliderWidth - 60,
                }}
                onPress={() => this.handleSubmit()}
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

export default SignUpScreen;


const styles = StyleSheet.create({
  textInputContainer: {
    marginTop: 15
  },
})
