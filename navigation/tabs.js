import React, { Component } from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  StyleSheet,
  Button,
  LogBox,
  SafeAreaView,
  Dimensions
} from "react-native";
import { createBottomTabNavigator, BottomTabBar } from "@react-navigation/bottom-tabs"
import { CartPage, Home, FavouritsPage, ProfilePage, SearchPage } from "../screens"
import { COLORS, FONTS, icons } from "../constants"

const sliderWidth = Dimensions.get('window').width;

const sliderHeight = Dimensions.get('window').height;


const Tab = createBottomTabNavigator()


class Tabs extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
      latitude: '',
      longitude: '',
      locationDisabled: false,
      phone: '',
      quotationNumber: 0
    };
  }
  getAllQuotationSubmitted() {

    fetch('https://medwala.in/app_medwala/v1/submitQuotationRequest.php?getAllUserQuotationSubmitted=1', {
      method: 'post',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        reqId: 'd7q367qjz63j9q8d3k3dze108k239e8129e2ue9u2e',
        phone: this.state.phone,
      })
    })
      .then((response) => response.json())
      .then((responseJson) => {
        console.log("responseJson--",responseJson);
        if (responseJson['response'] == 'Success') {
          this.setState({
            quotationNumber: responseJson['userQuotations'].length,
          })
        }
        else {
          this.setState({
            quotationNumber: 0,
          })
        }
        //console.log()

      })
      .catch((error) => {
        alert(error);
        console.log("E-tabs.js",error);
      });
  }
  updatelatLong = (lat, long) => {
    console.log(lat, long);
    this.setState({
      latitude: lat,
      longitude: long,
    })
  }
  locationDeniedHandle = () => {
    this.setState({
      locationDisabled: true
    })
  }
  componentDidMount() {

    if (this.props['user'] != '') {
      this.setState({
        phone: JSON.parse(this.props['user']).phone
      })
      setTimeout(function () {
        this.getAllQuotationSubmitted();
        this.props.navigation.addListener('focus', () => {
          this.getAllQuotationSubmitted();
        });
      }.bind(this), 100);
      // setInterval(() => {
        // this.getAllQuotationSubmitted();
      // }, 1000);
    }

    LogBox.ignoreLogs([
      "[react-native-gesture-handler] Seems like you\'re using an old API with gesture components, check out new Gestures system!",
    ]);

  }
  render() {
    if (this.state.locationDisabled == true) {
      return (
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: COLORS.white,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 20
          }}
        >
          <Image
            source={{ uri: 'https://i.pinimg.com/originals/d7/ae/01/d7ae0170d3d5ffcbaa7f02fdda387a3b.gif' }}
            style={{
              height: sliderWidth / 2,
              width: sliderWidth / 2
            }}
          />
          <Text
            style={{
              color: COLORS.secondary,
              fontWeight: 'bold',
              ...FONTS.h2,
              marginTop: 10,
              textAlign: 'center'
            }}
          >
            We Need Your Location Access Permission
          </Text>
          <Text
            style={{
              color: COLORS.gray,
              ...FONTS.body4,
              marginTop: 7,
              textAlign: 'center'
            }}
          >
            You Need To Give Us The Permission To Access Your Current Location For Better Experience. Please Go To Settings - Apps Management - Select Our App - Permission - Enable Location Access
          </Text>
        </SafeAreaView>
      );
    }
    return (
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            shadowOffset: { width: 0, height: 0 },
            shadowColor: 'gray',
            shadowOpacity: 0.5,
            elevation: 5,
            backgroundColor: COLORS.white,
            borderTopColor: "transparent",
            // No fixed height: the tab bar adds the bottom safe-area inset
            // (Android nav bar / gesture area) to its default height itself.
          },
          tabBarShowLabel: false,
          //unmountOnBlur: true
        }}
      >
        <Tab.Screen
          name="Home"
          children={() => <Home navigation={this.props.navigation} user={this.props.user} skiploginfuction={this.props.skiploginfuction} shopDetailPageLoginDetails={this.props.shopDetailPageLoginDetails} updatelatLong={this.updatelatLong} locationDeniedHandle={this.locationDeniedHandle} />}
          options={{
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Image
                  source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/homeiconfinal.png' }}
                  resizeMode="contain"
                  style={{
                    width: 25,
                    height: 25,
                    tintColor: focused ? COLORS.primary : COLORS.black
                  }}
                />
              </View>
            )
          }}
        />
        {/* <Tab.Screen
          name="Profile"
          component={() => <ProfilePage skiploginfuction={this.props.skiploginfuction} navigation={this.props.navigation} handler={this.props.handler} user={this.props.user} latitude={this.state.latitude} longitude={this.state.longitude} />}
          options={{
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Image
                  source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/usericonfinal.png' }}
                  resizeMode="contain"
                  style={{
                    width: 25,
                    height: 25,
                    tintColor: focused ? COLORS.primary : COLORS.black
                  }}
                />
              </View>
            )
          }}
        /> */}
        <Tab.Screen
  name="Profile"
  options={{
    headerShown: false,
    tabBarIcon: ({ focused }) => (
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Image
          source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/usericonfinal.png' }}
          resizeMode="contain"
          style={{
            width: 25,
            height: 25,
            tintColor: focused ? COLORS.primary : COLORS.black
          }}
        />
      </View>
    )
  }}
>
  {(props) => (
    <ProfilePage
      {...props}
      skiploginfuction={this.props.skiploginfuction}
      handler={this.props.handler}
      user={this.props.user}
      latitude={this.state.latitude}
      longitude={this.state.longitude}
    />
  )}
</Tab.Screen>
        <Tab.Screen
          name="Favourites"
          // children={() => <FavouritsPage skiploginfuction={this.props.skiploginfuction} navigation={this.props.navigation} user={this.props.user} latitude={this.state.latitude} longitude={this.state.longitude} />}
          options={{
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Image
                  source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/heartlineicon.png' }}
                  resizeMode="contain"
                  style={{
                    width: 25,
                    height: 25,
                    tintColor: focused ? COLORS.primary : COLORS.black
                  }}
                />
              </View>
            )
          }}
        >
          {(props) => (
            <FavouritsPage {...props} skiploginfuction={this.props.skiploginfuction} navigation={this.props.navigation} user={this.props.user} latitude={this.state.latitude} longitude={this.state.longitude} />
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Search"
          // children={() => <SearchPage latitude={this.state.latitude} longitude={this.state.longitude} navigation={this.props.navigation} user={this.props.user} />}
          options={{
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Image
                  source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/searchiconfinal.png' }}
                  resizeMode="contain"
                  style={{
                    width: 25,
                    height: 25,
                    tintColor: focused ? COLORS.primary : COLORS.black
                  }}
                />
              </View>
            )
          }}
        >
          {(props) => (
            <SearchPage {...props} latitude={this.state.latitude} longitude={this.state.longitude} user={this.props.user} />
          )}
          </Tab.Screen>
        {/* <Tab.Screen
          name="Cart"
          children={() => <CartPage skiploginfuction={this.props.skiploginfuction} navigation={this.props.navigation} user={this.props.user} />}
          options={{
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Image
                  source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/carticonfinal2.png' }}
                  resizeMode="contain"
                  style={{
                    width: 30,
                    height: 28,
                    tintColor: focused ? COLORS.primary : COLORS.black
                  }}
                />
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    left: 4,
                    bottom: 0,
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '600',
                      color: focused ? COLORS.primary : COLORS.black
                    }}
                  >{this.state.quotationNumber}</Text>
                </View>

              </View>
            )
          }}
        /> */}
        <Tab.Screen
  name="Cart"
  options={{
    headerShown: false,
    tabBarIcon: ({ focused }) => (
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Image
          source={{ uri: 'https://medwala.in/app_medwala/v1/appImages/carticonfinal2.png' }}
          resizeMode="contain"
          style={{
            width: 30,
            height: 28,
            tintColor: focused ? COLORS.primary : COLORS.black
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            left: 4,
            bottom: 0,
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: '600',
              color: focused ? COLORS.primary : COLORS.black
            }}
          >
            {this.state.quotationNumber}
          </Text>
        </View>
      </View>
    )
  }}
>
  {(props) => (
    <CartPage
      {...props}
      skiploginfuction={this.props.skiploginfuction}
      user={this.props.user}
      refreshCartCount={() => this.getAllQuotationSubmitted()}
    />
  )}
</Tab.Screen>
      </Tab.Navigator>
    )
  }
}


const styles = StyleSheet.create({
  shadow: {
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,

    elevation: 5
  },
  view: {
    justifyContent: 'flex-end',
    margin: 0,
  },
})

export default Tabs;