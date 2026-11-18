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
  LogBox
} from 'react-native';
import { dummyData, COLORS, SIZES, FONTS, icons, images } from "../constants"
//import { SliderBox } from "react-native-image-slider-box";
import ImageSlider from 'react-native-image-slider';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Alert } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { KeyboardAvoidingView, Platform } from 'react-native';

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class SignInScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      phone: 0,
      allSliders: [
        "https://source.unsplash.com/1024x768/?nature",
        "https://source.unsplash.com/1024x768/?water",
        "https://source.unsplash.com/1024x768/?girl",
        "https://source.unsplash.com/1024x768/?tree",
      ],
      loadingSubmit: false,
      emailOTP: Math.floor(100000 + Math.random() * 900000),
      phoneOTP: Math.floor(100000 + Math.random() * 900000)
    };
  }
  componentDidMount() {
    this.getAllSliders();
  }
  getAllSliders() {
    fetch('https://medwala.in/app_medwala/v1/getHomePageSliders.php?loginpagebanner=1', {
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
        this.setState({
          allSliders: responseJson,
        })
      })
      .catch((error) => {
        console.log(error);
      });
  }
  imageSlider() {
    return (
      <>
        {/* <SliderBox
                images={this.state.allSliders}
                sliderBoxWidth={sliderWidth - 50}
                sliderBoxHeight={sliderHeight * 0.4}
                dotColor="#FFEE58"
                inactiveDotColor="#90A4AE"
                paginationBoxVerticalPadding={0}
                autoplay
                circleLoop
                resizeMethod={'resize'}
                resizeMode={'contain'}
                dotStyle={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    marginHorizontal: 0,
                    padding: 0,
                    margin: 0,
                    backgroundColor: "rgba(128, 128, 128, 0.92)"
                }}
                ImageComponentStyle={{ borderRadius: 15, width: sliderWidth - 40 }}
                imageLoadingColor={COLORS.primary}
            ></SliderBox> */}
        <View
          style={{
            height: 400,
            // backgroundColor: 'red'
          }}
        >
          {/* <ImageSlider autoPlayWithInterval={3000} images={this.state.allSliders} /> */}
          <Carousel
            width={sliderWidth}
            height={400}
            autoPlay
            autoPlayInterval={3000}
            data={this.state.allSliders}
            renderItem={({ item }) => (
              <Image width={'100%'} height={400} source={{ uri: item }} />
            )}
          />
        </View>
      </>
    );
  }
  handleMobileNumber() {
    if ((this.state.phone).length <= 9) {
      alert('Please Enter a Valid Phone Number');
      return false;
    }
    if (this.state.phone == '') {
      alert('Please Enter a Valid Phone Number');
      return false;
    }
    this.setState({
      loadingSubmit: true
    })
    fetch('https://medwala.in/app_medwala/v1/userValidation.php', {
      method: 'post',
      header: {
        'Accept': 'application/json',
        'Content-type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'asnd732dy2nhp9dmd8jd38dadnahd7w8dq7830',
        user: this.state.phone,
        phoneOTP: this.state.phoneOTP
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        console.log("responseJson-129", responseJson);

        if (responseJson[0] == 'otpsent') {
          this.props.navigation.navigate("OTPInput", {
            user: this.state.phone,
            name: responseJson[1],
            email: responseJson[3],
            phoneOTP: this.state.phoneOTP,
            actionType: 'signin'
          });
        }
        else if (responseJson[0] == 'unregistereduser') {
          this.props.navigation.navigate("SignUpScreen", { user: this.state.phone });
        }
        else if (responseJson[0] == 'invalidnumber') {
          alert('Invalid Phone Number')
        }
        else {
          // alert(responseJson);
          Alert.alert(responseJson, "", [
            {
              text: 'OK!',
              onPress: () => {
                console.log("Hello");

                this.props.navigation.navigate("OTPInput", {
                  user: 8637378344,
                  name: "Subrata Chattaraj",
                  email: "schattaraj200.swadesh@gmail.com",
                  phoneOTP: 1234,
                  actionType: 'signin'
                });
              }
            }
          ]);
        }
        this.setState({
          loadingSubmit: false,
        })
      })
      .catch((error) => {
        alert(error);
      });

  }
  render() {
    return (
      <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.white
        }}
      >
        <ScrollView style={{ backgroundColor: COLORS.white }} keyboardShouldPersistTaps={'handled'} >
          <TouchableOpacity
            style={{
              alignSelf: 'flex-end',
              paddingHorizontal: 20,
              paddingVertical: 10
            }}
            onPress={() => this.props.skiploginfuction()}
          >
            <Text
              style={{
                color: COLORS.secondary,
                fontSize: 20,
                fontWeight: '600'
              }}
            >
              Skip
            </Text>
          </TouchableOpacity>
          <Image
            source={images.logo}
            resizeMode="contain"
            style={{
              alignSelf: 'center',
              marginTop: 10,
              height: 60,
              width: 150,
              marginBottom: 10
            }}
          />
          {this.imageSlider()}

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
            keyboardType='phone-pad'
            placeholder='Enter Your 10 Digit Mobile Number Here'
            placeholderTextColor='grey'
            maxLength={10}
            onChangeText={(text) =>
              this.setState({
                phone: text
              })
            }
          />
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
                onPress={() => this.handleMobileNumber()}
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
      </KeyboardAvoidingView>
    )
  }
}

export default SignInScreen;


const styles = StyleSheet.create({
})
