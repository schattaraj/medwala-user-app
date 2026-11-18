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
  TextInputS,
  ActivityIndicator,
  ColorPropType,
  Platform,
  StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient'
import Header from './Header';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-safe-area-context';

import { dummyData, COLORS, SIZES, FONTS, icons, images } from "../constants"

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


class ProfilePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      modalVisible: false,
    };
  }
  handleLogout = () => {
    AsyncStorage.removeItem('user');
    this.props.handler();
  }
  componentDidMount() {
    if (this.props['user'] == '') {
      this.props.skiploginfuction();
    }
  }
  renderHeader() {
    return (
      <Header title={JSON.parse(this.props['user']).name} navigation={this.props.navigation} />
    )
  }
  menuIcondetails() {
    return (
      <View
        style={{
          width: sliderWidth - 40,
          alignSelf: 'center',
          paddingVertical: 10,
          paddingBottom: 200
        }}
      >

        <TouchableOpacity
          style={styles.menuStyle}
          onPress={() => this.props.navigation.navigate('UserInformation', {
            user: JSON.parse(this.props['user']),
            handler: this.props.handler
          })}
        >
          <Image
            source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/user-verify.png' }} resizeMode='stretch'
            style={{
              width: 40,
              height: 40,
              tintColor: COLORS.secondary
            }}
          />

          <View style={{ flex: 1, marginLeft: 20 }}>
            <Text style={{ ...FONTS.h3, color: COLORS.black }}>User Information</Text>
            <Text style={{ color: COLORS.gray, ...FONTS.body4 }}>Change Your Email, Phone or Name</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuStyle}
          onPress={() => this.props.navigation.navigate('MyAddresses', {
            latitude: this.props.latitude,
            longitude: this.props.longitude,
            phone: JSON.parse(this.props['user']).phone,
          })}
        >
          <Image
            source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/address-icon-1746.png' }} resizeMode='stretch'
            style={{
              width: 40,
              height: 40,
              tintColor: COLORS.secondary
            }}
          />

          <View style={{ flex: 1, marginLeft: 20 }}>
            <Text style={{ ...FONTS.h3, color: COLORS.black }}>My Addresses</Text>
            <Text style={{ color: COLORS.gray, ...FONTS.body4 }}>Add, Remove & Modify Saved Addresses</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuStyle}
          onPress={() => this.props.navigation.navigate('MyOrders', {
            phone: JSON.parse(this.props['user']).phone,
          })}
        >
          <Image
            source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/ordericon.png' }} resizeMode='stretch'
            style={{
              width: 40,
              height: 45,
              tintColor: COLORS.secondary
            }}
          />

          <View style={{ flex: 1, marginLeft: 20 }}>
            <Text style={{ ...FONTS.h3, color: COLORS.black }}>My Orders</Text>
            <Text style={{ color: COLORS.gray, ...FONTS.body4 }}>Check Quote Requests / Active Order Status</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuStyle}
          onPress={() => this.props.navigation.navigate('MyPrescriptions', {
            phone: JSON.parse(this.props['user']).phone,
          })}
        >
          <Image
            source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/prescriptions.png' }} resizeMode='stretch'
            style={{
              width: 40,
              height: 45,
              tintColor: COLORS.secondary
            }}
          />

          <View style={{ flex: 1, marginLeft: 20 }}>
            <Text style={{ ...FONTS.h3, color: COLORS.black }}>My Prescriptions</Text>
            <Text style={{ color: COLORS.gray, ...FONTS.body4 }}>Find All Your Saved Prescriptions</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuStyle}
          onPress={() => this.props.navigation.navigate('Faq')}
        >
          <Image
            source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/faqicon.png' }} resizeMode='stretch'
            style={{
              width: 40,
              height: 38,
              tintColor: COLORS.secondary
            }}
          />

          <View style={{ flex: 1, marginLeft: 20 }}>
            <Text style={{ ...FONTS.h3, color: COLORS.black }}>FAQ & Terms of Use</Text>
            <Text style={{ color: COLORS.gray, ...FONTS.body4 }}>Know Our App Better</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuStyle}
          onPress={() => this.props.navigation.navigate('NeedSupport')}
        >
          <Image
            source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/help-support.png' }} resizeMode='stretch'
            style={{
              width: 40,
              height: 40,
              tintColor: COLORS.secondary
            }}
          />

          <View style={{ flex: 1, marginLeft: 20 }}>
            <Text style={{ ...FONTS.h3, color: COLORS.black }}>Need Support</Text>
            <Text style={{ color: COLORS.gray, ...FONTS.body4 }}>We Are Availble 24/7 To Help You Better</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.menuStyle}
          onPress={() => this.setState({ modalVisible: true })}
        >
          <Image
            source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/logout.png' }} resizeMode='contain'
            style={{
              width: 40,
              height: 35,
              tintColor: COLORS.secondary
            }}
          />

          <View style={{ flex: 1, marginLeft: 20 }}>
            <Text style={{ ...FONTS.h3, color: COLORS.black }}>Log Out</Text>
            <Text style={{ color: COLORS.gray, ...FONTS.body4 }}>Goodbye! Hope to See You Soon</Text>
          </View>
        </TouchableOpacity>

      </View>
    );
  }
  render() {
    return (
      <SafeAreaInsetsContext.Consumer>
        {insets => (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: COLORS.white,
        }}
      >
        <ScrollView>
        {
            this.props.user != '' ?
              <>
                {this.renderHeader()}
                {this.menuIcondetails()}
              </>

              :
              <></>
          }
        </ScrollView>
        <Modal
          animationType="slide"
          style={{
            backgroundColor: 'white',
          }}
          //presentationStyle={'formSheet'}
          transparent={true}
          visible={this.state.modalVisible}
          onRequestClose={() => {
            console.log('closed');
            this.setState({
              modalVisible: false
            });
          }}
        >
          <TouchableOpacity
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.3)'
            }}
            onPress={() => this.setState({ modalVisible: false })}
          >
          </TouchableOpacity>
          <View
            style={{
              minHeight: '20%',
              paddingTop: 20,
              paddingBottom: insets ? insets.bottom : 0,
              backgroundColor: COLORS.white,
              alignItems: 'center'
            }}>
            <Text
              style={{
                color: COLORS.black,
                ...FONTS.body2
              }}
            >Are You Sure Want To Log Out?</Text>
            <View
              style={{
                width: sliderWidth,
                justifyContent: 'space-between',
                paddingHorizontal: 20,
                flexDirection: 'row',
                marginTop: 15
              }}
            >
              <TouchableOpacity
                style={{
                  width: '47%',
                  height: 55,
                  backgroundColor: COLORS.secondary,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onPress={() => this.handleLogout()}
              >
                <Text style={{ ...FONTS.body3, color: COLORS.white }}>Yes, Logout</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  width: '47%',
                  height: 55,
                  backgroundColor: COLORS.white,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: COLORS.secondary
                }}
                onPress={() => this.setState({ modalVisible: false })}
              >
                <Text style={{ ...FONTS.body3, color: COLORS.secondary }}>No, Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
      )}
      </SafeAreaInsetsContext.Consumer>
    )
  }
}

export default ProfilePage;


const styles = StyleSheet.create({
  menuStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 90,
    paddingVertical: SIZES.base,
    borderBottomColor: COLORS.lightGray,
    borderBottomWidth: 1
  },
})
